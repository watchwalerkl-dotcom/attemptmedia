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
        touchMultiplier: 1.5,
        prevent: (node) => Boolean(node && node.closest && node.closest("[data-lenis-prevent]"))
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

    function toPlayableMediaUrl(src) {
      if (!src || !src.startsWith("data:")) return src;
      try {
        const parts = src.split(",");
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : "video/mp4";
        const bin = atob(parts[1]);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return URL.createObjectURL(new Blob([arr], { type: mime }));
      } catch (_) {
        return src;
      }
    }

    function renderWorkItems() {
      if (!workGrid || !AM) return;
      workGrid.innerHTML = "";

      AM.WORK_ITEMS.forEach((item) => {
        const card = document.createElement("article");
        const isVideo = item.type === "video";
        card.className = "work-card glass-card reveal-card " + (isVideo ? "work-card-video" : "work-card-website");
        card.setAttribute("data-category", item.category);

        const badgeText = item.badge || "WORK";
        if (isVideo) {
          const videoSrc = toPlayableMediaUrl(item.video);
          card.innerHTML = [
            '<div class="work-media work-media-video">',
            '  <video src="' + videoSrc + '" autoplay muted loop playsinline controls preload="metadata" disablePictureInPicture aria-label="' + item.title + '"></video>',
            '  <span class="work-sample-badge">' + badgeText + "</span>",
            "</div>",
            '<div class="work-body">',
            '  <span class="work-category">' + item.category + "</span>",
            '  <h3 class="work-title">' + item.title + "</h3>",
            '  <p class="work-desc">' + item.description + "</p>",
            "</div>"
          ].join("\n");
        } else {
          const mediaClass = item.mediaClass ? " " + item.mediaClass : "";
          card.innerHTML = [
            '<div class="work-media' + mediaClass + '">',
            '  <img src="' + item.image + '" alt="' + item.alt + '" width="1024" height="523" />',
            '  <span class="work-sample-badge">' + badgeText + "</span>",
            "</div>",
            '<div class="work-body">',
            '  <span class="work-category">' + item.category + "</span>",
            '  <h3 class="work-title">' + item.title + "</h3>",
            '  <p class="work-desc">' + item.description + "</p>",
            "</div>"
          ].join("\n");
        }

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

      // Count-up animation for Experience Grid numbers
      document.querySelectorAll(".exp-number[data-count]").forEach((el) => {
        const target = Number(el.getAttribute("data-count")) || 0;
        const suffix = el.getAttribute("data-suffix") || "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.35,
          delay: 0.4,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = Math.round(obj.val) + suffix;
          }
        });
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

    // ------------------------------------------------------------------
    // 6B. CUSTOM PLAN OPTIONS INTERACTIVE BUILDER
    // ------------------------------------------------------------------
    const customChipsWrap = document.getElementById("customServiceChips");
    const customCadenceWrap = document.getElementById("customCadenceGroup");
    const customNoteInput = document.getElementById("customPlanNote");
    const customSummaryEl = document.getElementById("customSelectionSummary");
    const customEmailBtn = document.getElementById("customEmailBtn");

    const customState = {
      services: ["Social Media Marketing & Management"],
      cadence: "Monthly Growth Retainer"
    };

    function buildCustomPlanText() {
      const selectedList = customState.services.length
        ? customState.services.join(", ")
        : "Social Media Marketing & Management";
      const note = customNoteInput ? customNoteInput.value.trim() : "";
      const lines = [
        "Hello ATTEMPT MEDIA, I would like to discuss a custom plan.",
        "",
        "SELECTED OPTIONS:",
        "- Services: " + selectedList,
        "- Cadence / Volume: " + customState.cadence
      ];
      if (note) lines.push("- Specific Goals: " + note);
      lines.push("", "Please share a custom quote and next steps.");
      return lines.join("\n");
    }

    function updateCustomSummary() {
      const list = customState.services.length
        ? customState.services.join(", ")
        : "None selected yet";
      if (customSummaryEl) {
        customSummaryEl.innerHTML = "Selected: <strong>" + list + "</strong> &middot; " + customState.cadence;
      }
      if (customEmailBtn && AM) {
        customEmailBtn.href = AM.buildMailtoUrl(
          "Custom Plan Enquiry — ATTEMPT MEDIA",
          buildCustomPlanText()
        );
      }
    }

    if (customChipsWrap && customCadenceWrap && AM && AM.CUSTOM_PLAN_OPTIONS) {
      AM.CUSTOM_PLAN_OPTIONS.services.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const active = customState.services.includes(opt.label);
        btn.className = "custom-chip" + (active ? " is-selected" : "");
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        btn.innerHTML = '<span>' + opt.label + '</span><span class="custom-chip-tag">' + opt.tag + "</span>";
        btn.addEventListener("click", () => {
          const idx = customState.services.indexOf(opt.label);
          if (idx >= 0) {
            if (customState.services.length > 1) customState.services.splice(idx, 1);
          } else {
            customState.services.push(opt.label);
          }
          const nowActive = customState.services.includes(opt.label);
          btn.classList.toggle("is-selected", nowActive);
          btn.setAttribute("aria-pressed", nowActive ? "true" : "false");
          updateCustomSummary();
        });
        customChipsWrap.appendChild(btn);
      });

      AM.CUSTOM_PLAN_OPTIONS.cadences.forEach((cadence) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const active = customState.cadence === cadence;
        btn.className = "custom-cadence-btn" + (active ? " is-selected" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", active ? "true" : "false");
        btn.textContent = cadence;
        btn.addEventListener("click", () => {
          customState.cadence = cadence;
          customCadenceWrap.querySelectorAll(".custom-cadence-btn").forEach((b) => {
            const isSel = b === btn;
            b.classList.toggle("is-selected", isSel);
            b.setAttribute("aria-checked", isSel ? "true" : "false");
          });
          updateCustomSummary();
        });
        customCadenceWrap.appendChild(btn);
      });

      if (customNoteInput) {
        customNoteInput.addEventListener("input", updateCustomSummary);
      }
      updateCustomSummary();
    }

    const talkToUsBtn = document.getElementById("talkToUsBtn");
    if (talkToUsBtn && AM) {
      talkToUsBtn.addEventListener("click", () => {
        const slot = document.getElementById("talkToUsFallback");
        AM.openWhatsApp(buildCustomPlanText(), slot);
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

      function collectAndValidateEnquiry() {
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
          return null;
        }

        return [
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
      }

      enquiryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const waMsg = collectAndValidateEnquiry();
        if (!waMsg) return;
        const slot = document.getElementById("eqFormFallback");
        AM.openWhatsApp(waMsg, slot);
      });

      const eqEmailSubmitBtn = document.getElementById("eqEmailSubmitBtn");
      if (eqEmailSubmitBtn) {
        eqEmailSubmitBtn.addEventListener("click", () => {
          const msg = collectAndValidateEnquiry();
          if (!msg) return;
          window.location.href = AM.buildMailtoUrl("New Website Enquiry — ATTEMPT MEDIA", msg);
        });
      }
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

    // ------------------------------------------------------------------
    // 10. BOOK APPOINTMENT MODAL FLOW
    // ------------------------------------------------------------------
    const apModal = document.getElementById("appointmentModal");
    if (apModal && AM) {
      const apBackdrop = document.getElementById("appointmentBackdrop");
      const apCloseBtn = document.getElementById("appointmentCloseBtn");
      const apBody = document.getElementById("appointmentBody");
      const apForm = document.getElementById("appointmentForm");
      const apEmailBtn = document.getElementById("apEmailBtn");
      const apFallbackSlot = document.getElementById("apFallbackSlot");

      const apFields = {
        name: document.getElementById("apName"),
        phone: document.getElementById("apPhone"),
        business: document.getElementById("apBusiness"),
        topic: document.getElementById("apTopic"),
        date: document.getElementById("apDate"),
        slot: document.getElementById("apSlot"),
        notes: document.getElementById("apNotes")
      };
      const apErrors = {
        name: document.getElementById("apNameError"),
        phone: document.getElementById("apPhoneError"),
        business: document.getElementById("apBusinessError"),
        date: document.getElementById("apDateError")
      };

      if (apFields.date) {
        const today = new Date().toISOString().split("T")[0];
        apFields.date.min = today;
        if (!apFields.date.value) apFields.date.value = today;
      }

      let lastApTrigger = null;

      function setApError(key, msg) {
        const inputEl = apFields[key];
        const errEl = apErrors[key];
        const group = inputEl ? inputEl.closest(".field-group") : null;
        if (group) group.classList.toggle("has-error", Boolean(msg));
        if (errEl) {
          errEl.textContent = msg || "";
          errEl.classList.toggle("is-visible", Boolean(msg));
        }
      }

      function openAppointmentModal(triggerEl) {
        if (mobileMenu && mobileMenu.classList.contains("is-open")) {
          toggleMobileMenu(false);
        }
        lastApTrigger = triggerEl || document.activeElement;
        apModal.hidden = false;
        document.body.classList.add("modal-open");
        if (lenisRef.current) lenisRef.current.stop();
        if (apBody) apBody.scrollTop = 0;

        requestAnimationFrame(() => {
          apModal.classList.add("is-open");
          if (apCloseBtn) apCloseBtn.focus({ preventScroll: true });
        });
      }

      function closeAppointmentModal() {
        apModal.classList.remove("is-open");
        document.body.classList.remove("modal-open");
        if (lenisRef.current) lenisRef.current.start();
        setTimeout(() => {
          apModal.hidden = true;
          if (lastApTrigger && typeof lastApTrigger.focus === "function") {
            lastApTrigger.focus();
          }
        }, 320);
      }

      function buildAppointmentText() {
        const name = apFields.name.value.trim();
        const phone = apFields.phone.value.trim();
        const business = apFields.business.value.trim();
        const topic = apFields.topic.value;
        const date = apFields.date.value;
        const slot = apFields.slot.value;
        const notes = apFields.notes.value.trim();

        let ok = true;
        let firstBad = null;
        const fail = (k, msg) => {
          setApError(k, msg);
          ok = false;
          if (!firstBad && apFields[k]) firstBad = apFields[k];
        };

        if (name.length < 2) fail("name", "Please enter your full name.");
        else setApError("name", "");

        const phoneDigits = phone.replace(/\D/g, "");
        if (phoneDigits.length < 10 || phoneDigits.length > 15) fail("phone", "Enter a valid 10+ digit phone number.");
        else setApError("phone", "");

        if (business.length < 2) fail("business", "Please enter your business name.");
        else setApError("business", "");

        if (!date) fail("date", "Please choose a preferred date.");
        else setApError("date", "");

        if (!ok) {
          if (firstBad) firstBad.focus();
          return null;
        }

        const lines = [
          "Hello ATTEMPT MEDIA!",
          "",
          "I would like to book a strategy appointment.",
          "",
          "APPOINTMENT DETAILS:",
          "Name: " + name,
          "Phone / WhatsApp: " + phone,
          "Business Name: " + business,
          "Focus Area: " + topic,
          "Preferred Date: " + date,
          "Preferred Time Slot: " + slot
        ];
        if (notes) lines.push("Notes: " + notes);
        lines.push("", "Please confirm the appointment time.", "", "Thank you!");
        return lines.join("\n");
      }

      document.querySelectorAll("[data-open-appointment]").forEach((btn) => {
        btn.addEventListener("click", () => openAppointmentModal(btn));
      });

      if (apCloseBtn) apCloseBtn.addEventListener("click", closeAppointmentModal);
      if (apBackdrop) apBackdrop.addEventListener("click", closeAppointmentModal);

      Object.keys(apErrors).forEach((k) => {
        const el = apFields[k];
        if (!el) return;
        el.addEventListener("input", () => setApError(k, ""));
      });

      if (apForm) {
        apForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const msg = buildAppointmentText();
          if (!msg) return;
          AM.openWhatsApp(msg, apFallbackSlot);
        });
      }

      if (apEmailBtn) {
        apEmailBtn.addEventListener("click", () => {
          const msg = buildAppointmentText();
          if (!msg) return;
          window.location.href = AM.buildMailtoUrl("Appointment Request — ATTEMPT MEDIA", msg);
        });
      }

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !apModal.hidden) {
          closeAppointmentModal();
        }
      });
    }
  });
})(window);
