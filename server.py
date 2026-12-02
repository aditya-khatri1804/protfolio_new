"""Static portfolio server with a Gmail SMTP /api/contact endpoint and CORS."""

from email.message import EmailMessage
import html
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import smtplib
import ssl

BASE_DIR = Path(__file__).resolve().parent
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_BODY_BYTES = 16 * 1024


def load_dotenv(env_path: Path) -> None:
    """Populate os.environ from a local .env file without overriding set vars."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def sanitize_header(value: str) -> str:
    """Strip CR/LF characters to prevent SMTP header injection."""
    return re.sub(r"[\r\n]+", " ", value).strip()


def build_html_email(
    heading: str,
    intro: str,
    rows: list[tuple[str, str]],
    message_body: str,
    footer_lines: list[str],
) -> str:
    """Render a clean, table-aligned HTML email body safe for Gmail and Outlook."""
    row_html = "".join(
        f"""
        <tr>
          <td style="padding:10px 14px;width:105px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#64748b;border-bottom:1px solid #e2e8f0;vertical-align:top;">{html.escape(label)}</td>
          <td style="padding:10px 14px;font-size:14px;color:#0f172a;border-bottom:1px solid #e2e8f0;vertical-align:top;">{html.escape(value)}</td>
        </tr>
        """
        for label, value in rows
    )
    escaped_msg = html.escape(message_body.strip()).replace("\n", "<br />")
    footer_html = "<br />".join(html.escape(line) for line in footer_lines)

    return f"""<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:18px 24px;background-color:#0f172a;color:#ffffff;">
        <div style="font-size:16px;font-weight:700;margin:0;">{html.escape(heading)}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 24px;">
        <p style="margin:0 0 16px 0;font-size:14px;line-height:1.55;color:#334155;">{html.escape(intro)}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;margin-bottom:18px;">
          {row_html}
        </table>
        <div style="font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#64748b;margin-bottom:8px;">Message</div>
        <div style="padding:14px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:14px;line-height:1.6;color:#0f172a;">
          {escaped_msg}
        </div>
        <p style="margin:20px 0 0 0;padding-top:14px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.6;color:#64748b;">
          {footer_html}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>"""


def send_contact_email(name: str, sender_email: str, subject: str, message: str) -> None:
    """Send formatted inquiry to owner and confirmation copy to sender."""
    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.environ.get("SMTP_PORT", "465"))
    smtp_user = os.environ.get("SMTP_USER", "")
    smtp_pass = os.environ.get("SMTP_PASS", "").replace(" ", "")
    recipient = os.environ.get("CONTACT_TO", smtp_user)

    if not smtp_user or not smtp_pass:
        raise RuntimeError("SMTP credentials are not configured on the server.")

    safe_name = sanitize_header(name)
    safe_email = sanitize_header(sender_email)
    safe_subject = sanitize_header(subject) or "Engineering Inquiry"
    clean_message = message.strip()

    owner_msg = EmailMessage()
    owner_msg["From"] = f"Aditya Khatri <{smtp_user}>"
    owner_msg["To"] = recipient
    owner_msg["Reply-To"] = f"{safe_name} <{safe_email}>"
    owner_msg["Subject"] = f"{safe_subject} — {safe_name}"
    owner_msg.set_content(
        "\n".join(
            [
                "New inquiry details:",
                "",
                f"Name    : {safe_name}",
                f"Email   : {safe_email}",
                f"Subject : {safe_subject}",
                "",
                "Message:",
                clean_message,
            ]
        )
    )
    owner_msg.add_alternative(
        build_html_email(
            heading=safe_subject,
            intro="You have received a new inquiry with the details below:",
            rows=[("Name", safe_name), ("Email", safe_email), ("Subject", safe_subject)],
            message_body=clean_message,
            footer_lines=[f"Reply directly to respond to {safe_name} ({safe_email})."],
        ),
        subtype="html",
    )

    user_msg = EmailMessage()
    user_msg["From"] = f"Aditya Khatri <{smtp_user}>"
    user_msg["To"] = safe_email
    user_msg["Reply-To"] = recipient
    user_msg["Subject"] = f"Inquiry Received — {safe_subject}"
    user_msg.set_content(
        "\n".join(
            [
                f"Hi {safe_name},",
                "",
                "Thank you for reaching out. I have received your inquiry and will get back to you shortly.",
                "",
                f"Subject : {safe_subject}",
                "",
                "Message:",
                clean_message,
                "",
                "Best regards,",
                "Aditya Khatri",
                "Backend Developer | Next.js | Core PHP | Laravel REST APIs | MySQL",
                "WhatsApp: +91-9328538214",
                f"Email: {recipient}",
            ]
        )
    )
    user_msg.add_alternative(
        build_html_email(
            heading="Inquiry Confirmation",
            intro=f"Hi {safe_name}, thank you for reaching out. I have received your inquiry and will reply shortly.",
            rows=[("Subject", safe_subject), ("Recipient", "Aditya Khatri")],
            message_body=clean_message,
            footer_lines=[
                "Best regards, Aditya Khatri",
                "Backend Developer | Next.js | Core PHP | Laravel REST APIs | MySQL",
                f"Email: {recipient}  |  WhatsApp: +91-9328538214",
            ],
        ),
        subtype="html",
    )

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=20) as server:
        server.login(smtp_user, smtp_pass)
        server.send_message(owner_msg)
        if safe_email.lower() != recipient.lower():
            try:
                server.send_message(user_msg)
            except smtplib.SMTPException:
                # Primary delivery to portfolio owner already succeeded
                pass


class PortfolioHandler(SimpleHTTPRequestHandler):
    """Serve static portfolio files and handle CORS-enabled POST /api/contact."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self) -> None:
        req_path = self.path.split("?", 1)[0].lstrip("/")
        if req_path in {".env", ".gitignore", "server.py"} or req_path.startswith("."):
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path.split("?", 1)[0] != "/api/contact":
            self.send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Endpoint not found."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Invalid Content-Length."})
            return

        if length <= 0 or length > MAX_BODY_BYTES:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Request body size invalid."})
            return

        try:
            data = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Invalid JSON payload."})
            return

        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip()
        subject = str(data.get("subject", "")).strip()
        message = str(data.get("message", "")).strip()

        if len(name) < 2 or len(name) > 120:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Please enter your name (2-120 characters)."})
            return
        if not EMAIL_RE.match(email) or len(email) > 160:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Please enter a valid email address."})
            return
        if len(message) < 5 or len(message) > 4000:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Please enter a message (5-4000 characters)."})
            return

        try:
            send_contact_email(name, email, subject, message)
        except smtplib.SMTPAuthenticationError:
            self.send_json(
                HTTPStatus.BAD_GATEWAY,
                {"ok": False, "error": "SMTP authentication failed. Verify Gmail App Password."},
            )
            return
        except Exception as exc:
            self.send_json(
                HTTPStatus.INTERNAL_SERVER_ERROR,
                {"ok": False, "error": f"Unable to send email: {type(exc).__name__}"},
            )
            return

        self.send_json(
            HTTPStatus.OK,
            {"ok": True, "message": "Inquiry sent! A confirmation email has been delivered."},
        )


def main() -> None:
    load_dotenv(BASE_DIR / ".env")
    port = int(os.environ.get("PORT", "4173"))
    server = ThreadingHTTPServer(("127.0.0.1", port), PortfolioHandler)
    print(f"Portfolio server running at http://localhost:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
