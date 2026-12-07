/* =========================================================
   Pahadi Momo — Smooth Scroll Engine & Slow Pop-Ups
   ========================================================= */
(() => {
  document.documentElement.classList.add("has-js");

  const FRANCHISE_WHATSAPP = "916372223526";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  const yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* Create thin golden scroll-progress line inside sticky header */
  let scrollLine = document.getElementById("scroll-progress-bar");
  if (!scrollLine && header) {
    scrollLine = document.createElement("div");
    scrollLine.id = "scroll-progress-bar";
    scrollLine.className = "scroll-progress-bar";
    scrollLine.setAttribute("aria-hidden", "true");
    header.prepend(scrollLine);
  }

  /* 1. Mobile Nav Drawer Fallback */
  const closeMobileNav = () => {
    if (!navToggle || !mainNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
  };

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !mainNav.classList.contains("is-open");
      navToggle.setAttribute("aria-expanded", String(willOpen));
      mainNav.classList.toggle("is-open", willOpen);
    });

    mainNav.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", (e) => {
      if (
        mainNav.classList.contains("is-open") &&
        !mainNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMobileNav();
      }
    });
  }

  /* 2. Slow, Staggered Scroll Pop-Up Reveals */
  document
    .querySelectorAll(
      ".section-header, .menu-box, .menu-row, .franchise-box, .footer-brand, .footer-col"
    )
    .forEach((el) => el.classList.add("pop-card"));

  const popCards = document.querySelectorAll(".pop-card");

  const revealVisibleInView = () => {
    popCards.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 30) {
        el.classList.add("is-visible");
      }
    });
  };

  if ("IntersectionObserver" in window && popCards.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -45px 0px" }
    );

    popCards.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 115, 345)}ms`;
      observer.observe(el);
    });

    window.addEventListener("scroll", revealVisibleInView, { passive: true });
    revealVisibleInView();
  } else {
    popCards.forEach((el) => el.classList.add("is-visible"));
  }

  /* 3. Continuous Smooth Scroll Engine (Header Line, Hero Morph, Timeline) */
  let smoothY = window.scrollY;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const heroEl = document.getElementById("home");
  const heroFrame = document.querySelector(".hero-showcase-frame");
  const heroImg = document.querySelector(".showcase-img");
  const heroContent = document.querySelector(".hero-content");
  const timeline = document.getElementById("story-timeline");
  const timelineProgress = document.getElementById("timeline-progress");

  const scrollLoop = () => {
    const targetY = window.scrollY;
    smoothY += (targetY - smoothY) * 0.12;

    const vh = window.innerHeight;
    const maxDoc = Math.max(1, document.documentElement.scrollHeight - vh);

    if (scrollLine) {
      scrollLine.style.transform = `scaleX(${clamp(smoothY / maxDoc, 0, 1).toFixed(4)})`;
    }

    if (header) {
      if (targetY > 24) {
        header.classList.add("scrolled");
      } else if (!document.body.classList.contains("franchise-only")) {
        header.classList.remove("scrolled");
      }
    }

    if (!reducedMotion && heroEl && window.innerWidth > 860) {
      const heroH = heroEl.offsetHeight || 650;
      const hp = clamp(smoothY / (heroH * 0.95), 0, 1);

      if (heroFrame) {
        heroFrame.style.transform = `scale(${(1 - hp * 0.045).toFixed(4)}) translate3d(0, ${(hp * 18).toFixed(1)}px, 0)`;
      }
      if (heroImg) {
        heroImg.style.transform = `scale(${(1.07 - hp * 0.07).toFixed(4)})`;
      }
      if (heroContent) {
        heroContent.style.transform = `translate3d(0, ${(-hp * 14).toFixed(1)}px, 0)`;
      }
    } else if (heroFrame || heroImg || heroContent) {
      if (heroFrame) heroFrame.style.transform = "";
      if (heroImg) heroImg.style.transform = "";
      if (heroContent) heroContent.style.transform = "";
    }

    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewportMid = vh * 0.68;
      const total = rect.height;
      const travelled = Math.max(0, Math.min(total, viewportMid - rect.top));
      const pct = total > 0 ? (travelled / total) * 100 : 0;
      timelineProgress.style.height = `${pct.toFixed(1)}%`;
    }

    requestAnimationFrame(scrollLoop);
  };
  requestAnimationFrame(scrollLoop);

  /* 4. Live IST Stall Status (Tue–Sun 5:00 PM – 8:30 PM, Mon Closed) */
  const statusPill = document.getElementById("live-status-pill");
  const statusText = document.getElementById("live-status-text");
  const hoursBadge = document.getElementById("hours-live-badge");

  const updateStallHoursStatus = () => {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utcMs + 5.5 * 3600000);
    const day = ist.getDay();
    const mins = ist.getHours() * 60 + ist.getMinutes();

    const todayRow = document.querySelector(`.hours-table tr[data-day="${day}"]`);
    if (todayRow) todayRow.classList.add("is-today");

    const openMins = 17 * 60;
    const closeMins = 20 * 60 + 30;

    if (day === 1) {
      if (statusPill) statusPill.classList.add("is-closed");
      if (statusText) statusText.textContent = "Closed Today (Mondays Off) • Opens Tue 5:00 PM";
      if (hoursBadge) hoursBadge.textContent = "Closed Mondays";
    } else if (mins >= openMins && mins <= closeMins) {
      if (statusText) statusText.textContent = "Open Now • Steaming Until 8:30 PM";
      if (hoursBadge) hoursBadge.textContent = "Open Now";
    } else if (mins < openMins) {
      if (statusText) statusText.textContent = "Opens Today at 5:00 PM – 8:30 PM";
      if (hoursBadge) hoursBadge.textContent = "Opens 5:00 PM";
    } else {
      const nextDay = day === 0 ? "Tue" : "Tomorrow";
      if (statusPill) statusPill.classList.add("is-closed");
      if (statusText) statusText.textContent = `Closed for Tonight • Opens ${nextDay} 5:00 PM`;
      if (hoursBadge) hoursBadge.textContent = "5:00 PM – 8:30 PM";
    }
  };
  updateStallHoursStatus();

  /* 5. Franchise Enquiry Modal Controls */
  const modal = document.getElementById("franchise-modal");
  const openModalBtns = document.querySelectorAll("[data-open-franchise-modal]");
  const closeModalBtn = document.getElementById("close-franchise-modal");

  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const firstInput = modal.querySelector("input");
    if (firstInput) firstInput.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  openModalBtns.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* 6. Franchise Enquiry Form Submission (WhatsApp) */
  document.querySelectorAll("[data-franchise-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const fullName = (data.get("fullName") || "").toString().trim();
      const phone = (data.get("phone") || "").toString().trim();
      const city = (data.get("preferredCity") || "").toString().trim();
      const space = (data.get("spaceAvailability") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();

      const feedback = form.querySelector(".form-feedback");

      const whatsappBody = [
        "Hello Pahadi Momo Team! Franchise Enquiry:",
        `• Full Name: ${fullName}`,
        `• Phone Number: ${phone}`,
        `• Preferred City: ${city}`,
        `• Space Availability: ${space}`,
        `• Message: ${message || "Looking forward to discussing franchise details."}`
      ].join("\n");

      const waUrl = `https://wa.me/${FRANCHISE_WHATSAPP}?text=${encodeURIComponent(whatsappBody)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      if (feedback) {
        feedback.textContent = `Thank you, ${fullName}! Opening WhatsApp to send your enquiry for ${city}.`;
      }
      form.reset();
    });
  });
})();