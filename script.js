(() => {
  "use strict";

  const PROJECT_DETAILS = {
    erp: {
      badges: ["Jun 2026 – Dec 2026", "Enterprise ERP"],
      title: "ERP – Mavenbird Technologies",
      summary:
        "Comprehensive enterprise resource planning backend and API integration platform engineered for multi-tenant company and package-based access control.",
      deliverables: [
        "Integrated and consumed Laravel-based REST APIs for backend functionality across the application.",
        "Implemented Login/Signup and Role & Permission management with package-wise and company-wise login flows for Super Admin, Admin, and Employee roles.",
        "Built Super Admin modules (Company, Billing, Support Ticket) and Admin modules (PMS, Project, Task, Contract, Timesheet) backends, plus a fully customized Task Log system.",
        "Developed the complete Recruitment module — Dashboard, Jobs, Job Applications, Interview Scheduling, Offer Letters, Skills, Candidate Database, Reports, and configurations.",
        "Built backend logic for Customer and Lead management, Client Project/Invoice/Proposal tracking, and Employee Attendance & Leave Tracking."
      ],
      tags: ["Laravel REST APIs", "JWT Authentication", "RBAC", "MySQL", "Postman", "Git/GitHub"]
    },
    esign: {
      badges: ["HRMS Integration", "Digital Document Signing"],
      title: "E-Signature Module – Digital Document Signing System",
      summary:
        "Standalone digital document signing module integrated with HRMS using a dedicated Next.js frontend and Laravel REST APIs for end-to-end document and signer orchestration.",
      deliverables: [
        "Built a standalone E-Signature module integrated with HRMS using a dedicated Next.js frontend and Laravel REST APIs for document and signer management.",
        "Implemented configurable multi-signer workflows (up to 6 signers) with secure token-based external signing links, audit tracking, and sender actions (Remind, Resend, Void).",
        "Automated digital signature capture, signed PDF generation, completion certificates, and email notifications for invitations, progress, and completion."
      ],
      tags: ["Next.js", "Laravel REST APIs", "Token Auth", "Multi-Signer Workflow", "Automated PDF", "Audit Trail"]
    },
    muaban: {
      badges: ["Mar 2026 – Jun 2026", "Production Marketplace"],
      title: "Muaban247 – Classifieds Platform (OsClass)",
      summary:
        "Production multi-vendor classifieds marketplace independently designed and built from scratch as the sole full-stack developer, deployed and running in production.",
      deliverables: [
        "Worked as the sole full-stack developer, independently designing and building a complete classifieds website from scratch, successfully deployed and running in production.",
        "Built the complete Login and Signup module for a multi-vendor marketplace where customers can create shops and list products for sale.",
        "Implemented OTP-based Signup and Login flows using Twilio Verify for secure user authentication.",
        "Developed AI-powered auto-fill functionality for listing creation, using user-entered titles and descriptions to generate the remaining listing details.",
        "Developed listing promotion features, including Featured Ads and Premium Ads, along with a subscription module and ongoing backend enhancements."
      ],
      tags: ["Laravel", "Core PHP", "OsClass", "Twilio Verify", "AI-Assisted Auto-Fill", "MySQL"]
    },
    portal: {
      badges: ["Dec 2025 – Mar 2026", "Internal Portal"],
      title: "Mavenbird Portal System",
      summary:
        "Modular internal portal system supporting Sales, Leads, and Recruitment teams with module-level Role & Permission access governance.",
      deliverables: [
        "Developed the Mavenbird Portal System using HTML, CSS, and JavaScript.",
        "Built the Sales, Leads, and Recruitment modules with their respective operational workflows and functionalities.",
        "Implemented Role and Permission management across the platform to control module-level access."
      ],
      tags: ["HTML5", "CSS3", "JavaScript", "RBAC", "Sales & Leads", "Recruitment"]
    }
  };

  /* --------------------------------------------------------------------------
     1. Navbar Sliding Glassy Pill & Scroll Spy
     -------------------------------------------------------------------------- */
  const navbarPill = document.querySelector(".navbar-pill");
  const navLinksWrap = document.getElementById("navLinksWrap");
  const navActivePill = document.getElementById("navActivePill");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));
  const sections = Array.from(document.querySelectorAll(".section-spy"));

  let currentSection = "home";

  function movePillToElement(pillEl, targetEl) {
    if (!pillEl || !targetEl || targetEl.offsetWidth === 0) return;

    pillEl.style.width = `${targetEl.offsetWidth}px`;
    pillEl.style.transform = `translateX(${targetEl.offsetLeft}px)`;
    pillEl.classList.add("is-ready");
  }

  function setActiveNav(sectionId) {
    currentSection = sectionId;
    let activeDesktopLink = null;

    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("active", isMatch);
      if (isMatch) activeDesktopLink = link;
    });

    mobileLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === sectionId);
    });

    if (activeDesktopLink) {
      movePillToElement(navActivePill, activeDesktopLink);
    }
  }

  // Hover preview for navbar sliding glassy pill
  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      movePillToElement(navActivePill, link);
    });
    link.addEventListener("click", () => {
      if (link.dataset.section) {
        setActiveNav(link.dataset.section);
      }
    });
  });

  if (navLinksWrap) {
    navLinksWrap.addEventListener("mouseleave", () => {
      const active = navLinks.find((l) => l.dataset.section === currentSection);
      if (active) movePillToElement(navActivePill, active);
    });
  }

  const scrollProgress = document.getElementById("scrollProgress");
  const heroPortraitWrap = document.querySelector(".hero-portrait-wrap");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function updateScrollState() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (scrollProgress) {
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgress.style.setProperty("--scroll-pct", pct.toFixed(4));
    }

    if (heroPortraitWrap && !prefersReducedMotion) {
      const parallax = Math.min(34, Math.max(0, scrollY * 0.08));
      heroPortraitWrap.style.setProperty("--portrait-parallax", `${parallax.toFixed(1)}px`);
    }

    if (navbarPill) {
      navbarPill.classList.toggle("is-scrolled", scrollY > 24);
    }

    // Determine active section cleanly (handles bottom-of-page Contact section)
    const viewportBottom = scrollY + window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    if (viewportBottom >= docHeight - 60) {
      setActiveNav("contact");
      return;
    }

    const triggerLine = scrollY + 180;
    let matchedId = sections[0]?.id || "home";

    for (const sec of sections) {
      if (sec.offsetTop <= triggerLine) {
        matchedId = sec.id;
      }
    }

    if (matchedId !== currentSection) {
      setActiveNav(matchedId);
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  /* --------------------------------------------------------------------------
     2. Mobile Drawer Toggle
     -------------------------------------------------------------------------- */
  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setMobileDrawer(open) {
    if (!mobileMenuToggle || !mobileDrawer) return;
    mobileMenuToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
      setMobileDrawer(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMobileDrawer(false));
  });

  document.addEventListener("click", (e) => {
    if (
      mobileDrawer &&
      mobileDrawer.classList.contains("is-open") &&
      !mobileDrawer.contains(e.target) &&
      !mobileMenuToggle.contains(e.target)
    ) {
      setMobileDrawer(false);
    }
  });

  /* --------------------------------------------------------------------------
     3. Scroll Reveal Observer
     -------------------------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el, index) => {
      if (index < 5) {
        el.style.transitionDelay = `${index * 65}ms`;
      } else if (
        el.classList.contains("project-card") ||
        el.classList.contains("stack-card") ||
        el.classList.contains("edu-card")
      ) {
        el.style.transitionDelay = `${(index % 3) * 75}ms`;
      }
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* --------------------------------------------------------------------------
     4. Systems Filter Bar (Sliding Glassy Pill + Smooth Transitions)
     -------------------------------------------------------------------------- */
  const filterGroup = document.querySelector(".filter-bar");
  const filterActivePill = document.getElementById("filterActivePill");
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  function updateFilterPill(activeBtn) {
    if (!filterActivePill || !activeBtn || activeBtn.offsetWidth === 0) return;
    filterActivePill.style.width = `${activeBtn.offsetWidth}px`;
    filterActivePill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      updateFilterPill(btn);

      projectCards.forEach((card) => {
        const cats = (card.dataset.categories || "").split(" ");
        const matches = filter === "all" || cats.includes(filter);

        if (matches) {
          card.classList.remove("is-hidden");
          card.classList.add("is-visible");
          window.requestAnimationFrame(() => {
            card.classList.remove("is-hiding");
          });
        } else {
          card.classList.add("is-hiding");
          window.setTimeout(() => {
            if (card.classList.contains("is-hiding")) {
              card.classList.add("is-hidden");
            }
          }, 260);
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     5. Glassy Architecture Modal
     -------------------------------------------------------------------------- */
  const modal = document.getElementById("projectModal");
  const modalBadges = document.getElementById("modalBadges");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalList = document.getElementById("modalList");
  const modalTags = document.getElementById("modalTags");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const detailButtons = Array.from(document.querySelectorAll("[data-open-modal]"));

  function openProjectModal(key) {
    const data = PROJECT_DETAILS[key];
    if (!data || !modal) return;

    modalBadges.innerHTML = data.badges
      .map(
        (badge, i) =>
          `<span class="glass-pill ${i === 0 ? "glass-pill--accent" : "glass-pill--mini"} mono">${badge}</span>`
      )
      .join("");

    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalList.innerHTML = data.deliverables.map((item) => `<li>${item}</li>`).join("");
    modalTags.innerHTML = data.tags
      .map((tag) => `<span class="glass-pill glass-pill--mini mono">${tag}</span>`)
      .join("");

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  const contactModal = document.getElementById("contactModal");
  const contactModalPanel = document.getElementById("contactModalPanel");
  const openContactModalBtn = document.getElementById("openContactModalBtn");
  const navInquiryBtn = document.getElementById("navInquiryBtn");
  const mobileInquiryBtn = document.getElementById("mobileInquiryBtn");
  const contactModalCloseBtn = document.getElementById("contactModalCloseBtn");
  const contactForm = document.getElementById("contactForm");
  const contactFormStatus = document.getElementById("contactFormStatus");
  const contactSubmitBtn = document.getElementById("contactSubmitBtn");
  const inquirySuccessView = document.getElementById("inquirySuccessView");
  const rocketLaunchStage = document.getElementById("rocketLaunchStage");
  const inquiryResetBtn = document.getElementById("inquiryResetBtn");
  const inquiryDoneBtn = document.getElementById("inquiryDoneBtn");

  function resetInquiryState() {
    if (contactForm) {
      contactForm.hidden = false;
    }
    if (rocketLaunchStage) {
      rocketLaunchStage.hidden = true;
      rocketLaunchStage.classList.remove("is-blasting");
    }
    if (inquirySuccessView) {
      inquirySuccessView.hidden = true;
    }
    if (contactFormStatus) {
      contactFormStatus.className = "contact-form-status";
      contactFormStatus.textContent = "";
    }
    if (contactSubmitBtn) {
      contactSubmitBtn.disabled = false;
    }
    contactModalPanel?.classList.remove("is-launching", "is-sent");
  }

  function openContactModal() {
    if (!contactModal) return;
    setMobileDrawer(false);
    contactModal.classList.add("is-open");
    contactModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => {
      document.getElementById("contactName")?.focus();
    }, 120);
  }

  function closeContactModal() {
    if (!contactModal || !contactModal.classList.contains("is-open")) return;
    contactModal.classList.remove("is-open");
    contactModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    window.setTimeout(resetInquiryState, 280);
  }

  openContactModalBtn?.addEventListener("click", openContactModal);
  navInquiryBtn?.addEventListener("click", openContactModal);
  mobileInquiryBtn?.addEventListener("click", openContactModal);
  contactModalCloseBtn?.addEventListener("click", closeContactModal);
  inquiryDoneBtn?.addEventListener("click", closeContactModal);
  inquiryResetBtn?.addEventListener("click", () => {
    contactForm?.reset();
    resetInquiryState();
    document.getElementById("contactName")?.focus();
  });
  contactModal?.addEventListener("click", (e) => {
    if (e.target === contactModal) closeContactModal();
  });

  const CONTACT_API_URL =
    window.location.protocol === "file:"
      ? "http://localhost:4173/api/contact"
      : "/api/contact";

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName")?.value.trim() || "";
      const email = document.getElementById("contactEmail")?.value.trim() || "";
      const subject = document.getElementById("contactSubject")?.value.trim() || "";
      const message = document.getElementById("contactMessage")?.value.trim() || "";

      if (contactFormStatus) {
        contactFormStatus.className = "contact-form-status";
        contactFormStatus.textContent = "";
      }

      if (name.length < 2) {
        if (contactFormStatus) {
          contactFormStatus.classList.add("is-error");
          contactFormStatus.textContent = "Please enter your name.";
        }
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (contactFormStatus) {
          contactFormStatus.classList.add("is-error");
          contactFormStatus.textContent = "Please enter a valid email address.";
        }
        return;
      }
      if (message.length < 5) {
        if (contactFormStatus) {
          contactFormStatus.classList.add("is-error");
          contactFormStatus.textContent = "Please enter a short message.";
        }
        return;
      }

      // 1. Show bottom-center rocket igniting & rumbling while SMTP sends
      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = true;
      }
      if (contactForm) {
        contactForm.hidden = true;
      }
      contactModalPanel?.classList.add("is-launching");
      if (rocketLaunchStage) {
        rocketLaunchStage.classList.remove("is-blasting");
        rocketLaunchStage.hidden = false;
      }

      const minIgnition = new Promise((resolve) => window.setTimeout(resolve, 650));

      try {
        const [res] = await Promise.all([
          fetch(CONTACT_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, subject, message })
          }),
          minIgnition
        ]);
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok) {
          // 2. Email sent! Blast rocket straight upward, then immediately show confirmation
          rocketLaunchStage?.classList.add("is-blasting");
          await new Promise((resolve) => window.setTimeout(resolve, 720));

          contactForm.reset();
          if (rocketLaunchStage) {
            rocketLaunchStage.hidden = true;
            rocketLaunchStage.classList.remove("is-blasting");
          }
          contactModalPanel?.classList.remove("is-launching");
          contactModalPanel?.classList.add("is-sent");
          if (inquirySuccessView) inquirySuccessView.hidden = false;
          showToast("Inquiry sent to Aditya & your email!");
        } else {
          resetInquiryState();
          if (contactFormStatus) {
            contactFormStatus.classList.add("is-error");
            contactFormStatus.textContent = data.error || "Unable to send inquiry. Please email or WhatsApp directly.";
          }
        }
      } catch {
        resetInquiryState();
        if (contactFormStatus) {
          contactFormStatus.classList.add("is-error");
          contactFormStatus.textContent = "Mail service is offline right now. Please use Email or WhatsApp above.";
        }
      }
    });
  }

  detailButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.openModal);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProjectModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      closeContactModal();
      setMobileDrawer(false);
    }
  });

  /* --------------------------------------------------------------------------
     7. Copy to Clipboard & Toast Feedback Pill
     -------------------------------------------------------------------------- */
  const toastPill = document.getElementById("toastPill");
  const copyTriggers = Array.from(document.querySelectorAll(".copy-trigger"));
  let toastTimer = null;

  function showToast(message) {
    if (!toastPill) return;
    toastPill.textContent = message;
    toastPill.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastPill.classList.remove("is-visible");
    }, 2200);
  }

  copyTriggers.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const label = btn.querySelector(".copy-label");
      const originalText = label ? label.textContent : "";

      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value}`);
        if (label) {
          label.textContent = "Copied!";
          window.setTimeout(() => {
            label.textContent = originalText;
          }, 1800);
        }
      } catch {
        showToast(value);
      }
    });
  });

  /* --------------------------------------------------------------------------
     8. Motion Graphics: Card Spotlight, Magnetic CTA & Stat Counters
     -------------------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    const surfaceCards = Array.from(document.querySelectorAll(".surface-card"));
    surfaceCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
      });
    });

    const magneticEls = Array.from(document.querySelectorAll(".magnetic"));
    magneticEls.forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  const statNumbers = Array.from(document.querySelectorAll(".stat-num[data-target]"));
  if (statNumbers.length && "IntersectionObserver" in window && !prefersReducedMotion) {
    const statsContainer = document.querySelector(".about-stats");
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.target || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";
      const duration = 900;
      const start = performance.now();

      const step = (now) => {
        const elapsed = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        const current = target * eased;
        el.textContent = `${current.toFixed(decimals)}${suffix}`;
        if (elapsed < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target.toFixed(decimals)}${suffix}`;
        }
      };

      window.requestAnimationFrame(step);
    };

    if (statsContainer) {
      const statsObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              statNumbers.forEach(animateCounter);
              statsObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      statsObserver.observe(statsContainer);
    }
  }

  /* --------------------------------------------------------------------------
     9. Initialization & Resize Sync
     -------------------------------------------------------------------------- */
  function syncPillPositions() {
    const activeNav = navLinks.find((l) => l.dataset.section === currentSection);
    if (activeNav) movePillToElement(navActivePill, activeNav);

    const activeFilter = filterButtons.find((b) => b.classList.contains("active"));
    if (activeFilter) updateFilterPill(activeFilter);
  }

  window.addEventListener("resize", syncPillPositions);
  window.addEventListener("load", () => {
    updateScrollState();
    syncPillPositions();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncPillPositions);
  }

  // Initial immediate sync
  updateScrollState();
  syncPillPositions();
})();
