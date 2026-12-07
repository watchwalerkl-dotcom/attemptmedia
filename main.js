/* ==========================================================================
   ATTEMPT MEDIA — MAIN INTERACTIONS, SCROLL ANIMATIONS & WHATSAPP FLOWS
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const AM = global.AttemptMedia;
    const gsap = global.gsap;
    const ScrollTrigger = global.ScrollTrigger;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Current year in footer
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // ------------------------------------------------------------------
    // 1. LENIS SMOOTH SCROLL + SCROLLTRIGGER SYNC
    // ------------------------------------------------------------------
    const lenisRef = { current: null };

    if (!reducedMotion && typeof global.Lenis === "function") {
      const lenis = new global.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5
      });
      lenisRef.current = lenis;

      if (ScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
      }
      if (gsap) {
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
      // Pause during intro
      if (document.body.classList.contains("intro-locked")) {
        lenis.stop();
      }
    }

    // Smooth anchor navigation helper
    function scrollToTarget(selector) {
      if (!selector || !selector.startsWith("#")) return;
      const target = document.querySelector(selector);
      if (!target) return;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -70, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
    }

    // ------------------------------------------------------------------
    // 2. PORTFOLIO / OUR WORK RENDERING & FILTERING
    // ------------------------------------------------------------------
    const workGrid = document.getElementById("workGrid");
    const workFilterBtns = document.querySelectorAll("[data-work-filter]");

    function renderWorkItems() {
      if (!workGrid || !AM) return;
      workGrid.innerHTML = "";

      AM.WORK_ITEMS.forEach((item) => {
        const card = document.createElement("article");
        card.className = "work-card glass-card reveal-card";
        card.setAttribute("data-category", item.category);

        card.innerHTML = [
          '<div class="work-media">',
          '  <img src="' + item.image + '" alt="' + item.alt + '" width="1200" height="900" loading="lazy" />',
          '  <span class="work-sample-badge">SAMPLE WORK</span>',
          "</div>",
          '<div class="work-body">',
          '  <span class="work-category">' + item.category + "</span>",
          '  <h3 class="work-title">' + item.title + "</h3>",
          '  <p class="work-desc">' + item.description + "</p>",
          "</div>"
        ].join("\n");

        workGrid.appendChild(card);
      });
    }

    renderWorkItems();

    workFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-work-filter");
        workFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });

        const cards = workGrid ? workGrid.querySelectorAll(".work-card") : [];
        cards.forEach((card) => {
          const match = cat === "all" || card.getAttribute("data-category") === cat;
          card.classList.toggle("is-hidden", !match);
        });

        if (ScrollTrigger) ScrollTrigger.refresh();
      });
    });

    // ------------------------------------------------------------------
    // 3. NAVBAR SCROLL STATE & MOBILE MENU
    // ------------------------------------------------------------------
    const navbar = document.getElementById("navbar");
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const mobileMenu = document.getElementById("mobileMenu");

    function updateNavbarScroll() {
      if (!navbar) return;
      navbar.classList.toggle("is-scrolled", window.scrollY > 28);
    }
    window.addEventListener("scroll", updateNavbarScroll, { passive: true });
    updateNavbarScroll();

    function toggleMobileMenu(forceOpen) {
      if (!hamburgerBtn || !mobileMenu) return;
      const open = typeof forceOpen === "boolean"
        ? forceOpen
        : !mobileMenu.classList.contains("is-open");

      hamburgerBtn.classList.toggle("is-open", open);
      hamburgerBtn.setAttribute("aria-expanded", open ? "true" : "false");
      hamburgerBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("menu-open", open);

      if (lenisRef.current) {
        if (open) lenisRef.current.stop();
        else lenisRef.current.start();
      }
    }

    if (hamburgerBtn) {
      hamburgerBtn.addEventListener("click", () => toggleMobileMenu());
    }

    document.querySelectorAll('a[href^="#"], [data-scroll-to]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href") || link.getAttribute("data-scroll-to");
        if (!href || !href.startsWith("#")) return;
        e.preventDefault();
        if (mobileMenu && mobileMenu.classList.contains("is-open")) {
          toggleMobileMenu(false);
        }
        scrollToTarget(href);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu && mobileMenu.classList.contains("is-open")) {
        toggleMobileMenu(false);
      }
    });

    // ------------------------------------------------------------------
    // 4. HERO ENTRANCE + SCROLL ANIMATIONS (Started AFTER intro ends)
    // ------------------------------------------------------------------
    function prepareSplitHeadings() {
      document.querySelectorAll(".split-reveal").forEach((el) => {
        if (el.dataset.splitReady === "1") return;
        el.dataset.splitReady = "1";
        const html = el.innerHTML;
        el.innerHTML = '<span class="split-line"><span class="split-line-inner">' + html + "</span></span>";
      });
    }
    prepareSplitHeadings();

    function playHeroEntrance() {
      if (!gsap || reducedMotion) return;
      const heroWords = document.querySelectorAll(".hero-word");
      const heroItems = document.querySelectorAll(".hero-reveal-item");

      gsap.fromTo(heroWords, {
        yPercent: 110,
        opacity: 0
      }, {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.11,
        ease: "power3.out"
      });

      gsap.fromTo(heroItems, {
        y: 24,
        opacity: 0
      }, {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.12,
        delay: 0.25,
        ease: "power3.out"
      });
    }

    function initScrollAnimations() {
      if (!gsap || !ScrollTrigger || reducedMotion) return;

      // Subtle hero orb parallax
      gsap.to(".hero-orb-1", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
      gsap.to(".hero-orb-2", {
        yPercent: -15,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });

      // Masked heading reveals
      document.querySelectorAll(".split-reveal .split-line-inner").forEach((inner) => {
        gsap.fromTo(inner, {
          yPercent: 105,
          opacity: 0
        }, {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: inner.closest(".section-header") || inner,
            start: "top 85%",
            once: true
          }
        });
      });

      // Generic reveal-up elements
      document.querySelectorAll(".reveal-up").forEach((el) => {
        gsap.fromTo(el, {
          y: 28,
          opacity: 0
        }, {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        });
      });

      // Staggered cards per grid container
      const cardContainers = [".services-grid", ".plans-grid", ".why-grid", ".work-grid", ".timeline"];
      cardContainers.forEach((selector) => {
        const container = document.querySelector(selector);
        if (!container) return;
        const cards = container.querySelectorAll(".reveal-card");
        if (!cards.length) return;

        gsap.fromTo(cards, {
          y: 34,
          opacity: 0
        }, {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: container,
            start: "top 84%",
            once: true
          }
        });
      });

      // Connected timeline line drawing on scroll
      const timelineProgress = document.getElementById("timelineProgress");
      const processTimeline = document.getElementById("processTimeline");
      if (timelineProgress && processTimeline) {
        gsap.fromTo(timelineProgress, {
          scaleY: 0
        }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: processTimeline,
            start: "top 72%",
            end: "bottom 72%",
            scrub: 0.6
          }
        });
      }
    }

    // Initialize Intro and unlock hero after completion
    if (global.AttemptIntro) {
      global.AttemptIntro.initIntro(() => {
        if (lenisRef.current) lenisRef.current.start();
        playHeroEntrance();
        initScrollAnimations();
        if (ScrollTrigger) ScrollTrigger.refresh();
      });
    } else {
      document.body.classList.remove("intro-locked");
      if (lenisRef.current) lenisRef.current.start();
      playHeroEntrance();
      initScrollAnimations();
    }

    // ------------------------------------------------------------------
    // 5. BUTTON INTERACTIONS: MAGNETIC DESKTOP HOVER & MOBILE TAP RIPPLE
    // ------------------------------------------------------------------
    if (isDesktopPointer && !reducedMotion) {
      document.querySelectorAll(".magnetic-btn").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + (dy - 2).toFixed(1) + "px, 0)";
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      });
    }

    // Subtle cursor follower (desktop only)
    const cursorFollower = document.getElementById("cursorFollower");
    if (cursorFollower && isDesktopPointer && !reducedMotion) {
      const dot = cursorFollower.querySelector(".cursor-dot");
      const ring = cursorFollower.querySelector(".cursor-ring");
      let mx = -100, my = -100;
      let rx = -100, ry = -100;
      let visible = false;

      window.addEventListener("mousemove", (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!visible) {
          visible = true;
          cursorFollower.classList.add("is-visible");
        }
        if (dot) dot.style.transform = "translate3d(" + mx + "px, " + my + "px, 0)";
      }, { passive: true });

      document.addEventListener("mouseleave", () => {
        visible = false;
        cursorFollower.classList.remove("is-visible");
      });

      const hoverTargets = "a, button, .glass-card, input, select, textarea";
      document.addEventListener("mouseover", (e) => {
        if (e.target && e.target.closest(hoverTargets)) {
          cursorFollower.classList.add("is-hovering");
        }
      });
      document.addEventListener("mouseout", (e) => {
        if (e.target && e.target.closest(hoverTargets)) {
          cursorFollower.classList.remove("is-hovering");
        }
      });

      const followLoop = () => {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        if (ring) ring.style.transform = "translate3d(" + rx.toFixed(1) + "px, " + ry.toFixed(1) + "px, 0)";
        requestAnimationFrame(followLoop);
      };
      requestAnimationFrame(followLoop);
    }

    // Mobile & pointer tap ripple on all .btn
    document.addEventListener("pointerdown", (e) => {
      if (reducedMotion) return;
      const btn = e.target && e.target.closest(".btn");
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "tap-ripple";
      ripple.style.width = size + "px";
      ripple.style.height = size + "px";
      ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
      ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });

    // ------------------------------------------------------------------
    // 6. DIRECT WHATSAPP "BOOK NOW" (Section 7B) + CUSTOM & CONTACT BUTTONS
    // ------------------------------------------------------------------
    document.querySelectorAll("[data-book-now]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!AM || btn.classList.contains("is-loading")) return;
        const planKey = btn.getAttribute("data-plan");
        const labelEl = btn.querySelector(".btn-label");
        const originalText = labelEl ? labelEl.textContent : "BOOK NOW";
        const fallbackSlot = document.querySelector('[data-fallback-for="' + planKey + '"]');

        btn.classList.add("is-loading");
        btn.setAttribute("aria-busy", "true");
        if (labelEl) labelEl.textContent = "OPENING WHATSAPP...";

        setTimeout(() => {
          const msg = AM.buildBookNowMessage(planKey);
          AM.openWhatsApp(msg, fallbackSlot);
          btn.classList.remove("is-loading");
          btn.removeAttribute("aria-busy");
          if (labelEl) labelEl.textContent = originalText;
        }, 600);
      });
    });

    const talkToUsBtn = document.getElementById("talkToUsBtn");
    if (talkToUsBtn && AM) {
      talkToUsBtn.addEventListener("click", () => {
        const slot = document.getElementById("talkToUsFallback");
        AM.openWhatsApp(AM.WHATSAPP_CONFIG.customPlanMessage, slot);
      });
    }

    const contactWhatsappBtn = document.getElementById("contactWhatsappBtn");
    if (contactWhatsappBtn && AM) {
      contactWhatsappBtn.addEventListener("click", () => {
        const slot = document.getElementById("contactBtnFallback");
        AM.openWhatsApp(AM.WHATSAPP_CONFIG.defaultMessage, slot);
      });
    }

    // ------------------------------------------------------------------
    // 7. CONTACT ENQUIRY FORM -> VALIDATION + WHATSAPP
    // ------------------------------------------------------------------
    const enquiryForm = document.getElementById("enquiryForm");
    if (enquiryForm && AM) {
      const eqFields = {
        name: document.getElementById("eqName"),
        business: document.getElementById("eqBusiness"),
        phone: document.getElementById("eqPhone"),
        email: document.getElementById("eqEmail"),
        plan: document.getElementById("eqPlan"),
        message: document.getElementById("eqMessage")
      };
      const eqErrors = {
        name: document.getElementById("eqNameError"),
        business: document.getElementById("eqBusinessError"),
        phone: document.getElementById("eqPhoneError"),
        email: document.getElementById("eqEmailError"),
        plan: document.getElementById("eqPlanError"),
        message: document.getElementById("eqMessageError")
      };

      function setEqError(key, msg) {
        const el = eqFields[key];
        const err = eqErrors[key];
        const group = el ? el.closest(".field-group") : null;
        if (group) group.classList.toggle("has-error", Boolean(msg));
        if (err) {
          err.textContent = msg || "";
          err.classList.toggle("is-visible", Boolean(msg));
        }
      }

      Object.keys(eqFields).forEach((k) => {
        const el = eqFields[k];
        if (!el) return;
        const evt = el.tagName === "SELECT" ? "change" : "input";
        el.addEventListener(evt, () => {
          if (eqErrors[k] && eqErrors[k].classList.contains("is-visible")) {
            setEqError(k, "");
          }
        });
      });

      enquiryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const vals = {
          name: eqFields.name.value.trim(),
          business: eqFields.business.value.trim(),
          phone: eqFields.phone.value.trim(),
          email: eqFields.email.value.trim(),
          plan: eqFields.plan.value.trim(),
          message: eqFields.message.value.trim()
        };

        let ok = true;
        let firstBad = null;
        const fail = (k, msg) => {
          setEqError(k, msg);
          ok = false;
          if (!firstBad) firstBad = eqFields[k];
        };

        if (vals.name.length < 2) fail("name", "Please enter your full name.");
        else setEqError("name", "");

        if (vals.business.length < 2) fail("business", "Please enter your business name.");
        else setEqError("business", "");

        const phoneDigits = vals.phone.replace(/\D/g, "");
        if (phoneDigits.length < 10 || phoneDigits.length > 15) fail("phone", "Enter a valid 10+ digit phone number.");
        else setEqError("phone", "");

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vals.email)) fail("email", "Please enter a valid email address.");
        else setEqError("email", "");

        if (!vals.plan) fail("plan", "Please select a plan or enquiry type.");
        else setEqError("plan", "");

        if (vals.message.length < 3) fail("message", "Please enter a brief message.");
        else setEqError("message", "");

        if (!ok) {
          if (firstBad) firstBad.focus();
          return;
        }

        const waMsg = [
          "Hello ATTEMPT MEDIA!",
          "",
          "I would like to make an enquiry.",
          "",
          "Name: " + vals.name,
          "Business Name: " + vals.business,
          "Phone: " + vals.phone,
          "Email: " + vals.email,
          "Selected Plan: " + vals.plan,
          "",
          "Message:",
          vals.message
        ].join("\n");

        const slot = document.getElementById("eqFormFallback");
        AM.openWhatsApp(waMsg, slot);
      });
    }

    // ------------------------------------------------------------------
    // 8. TERMS & CONDITIONS ACCESSIBLE ACCORDION
    // ------------------------------------------------------------------
    const termsTrigger = document.getElementById("termsTrigger");
    const termsPanel = document.getElementById("termsPanel");
    if (termsTrigger && termsPanel) {
      const item = termsTrigger.closest(".accordion-item");
      termsPanel.removeAttribute("hidden");
      termsPanel.setAttribute("aria-hidden", "true");
      termsPanel.inert = true;

      termsTrigger.addEventListener("click", () => {
        const expanded = termsTrigger.getAttribute("aria-expanded") === "true";
        const next = !expanded;
        termsTrigger.setAttribute("aria-expanded", next ? "true" : "false");
        if (item) item.classList.toggle("is-open", next);
        termsPanel.setAttribute("aria-hidden", next ? "false" : "true");
        termsPanel.inert = !next;
      });
    }

    // ------------------------------------------------------------------
    // 9. INITIALIZE MULTI-STEP CHECKOUT
    // ------------------------------------------------------------------
    if (global.AttemptCheckout) {
      global.AttemptCheckout.initCheckout(lenisRef);
    }
  });
})(window);
