/* ==========================================================================
   ATTEMPT MEDIA — MULTI-STEP WHATSAPP CHECKOUT FLOW
   SELECT PLAN -> ENTER DETAILS -> REVIEW ORDER -> WHATSAPP -> PAYMENT NOTES
   ========================================================================== */

(function (global) {
  "use strict";

  function initCheckout(lenisRef) {
    const AM = global.AttemptMedia;
    if (!AM) return;

    const modal = document.getElementById("checkoutModal");
    if (!modal) return;

    const backdrop = document.getElementById("checkoutBackdrop");
    const closeBtn = document.getElementById("checkoutCloseBtn");
    const bodyEl = document.getElementById("checkoutBody");
    const progressBar = document.getElementById("checkoutProgressBar");
    const stepPills = modal.querySelectorAll("[data-step-indicator]");
    const stepSections = modal.querySelectorAll(".checkout-step");

    // Step 1 elements
    const switchBtns = modal.querySelectorAll("[data-checkout-switch]");
    const cpsTier = document.getElementById("cpsTier");
    const cpsName = document.getElementById("cpsName");
    const cpsTagline = document.getElementById("cpsTagline");
    const cpsPrice = document.getElementById("cpsPrice");
    const cpsFeatures = document.getElementById("cpsFeatures");
    const cpsAmount = document.getElementById("cpsAmount");
    const backToSiteBtn = document.getElementById("checkoutBackToSite");
    const step1ContinueBtn = document.getElementById("step1ContinueBtn");

    // Step 2 form elements
    const detailsForm = document.getElementById("checkoutDetailsForm");
    const step2BackBtn = document.getElementById("step2BackBtn");
    const fields = {
      fullName: document.getElementById("coFullName"),
      email: document.getElementById("coEmail"),
      mobile: document.getElementById("coPhone"),
      businessName: document.getElementById("coBusinessName"),
      address: document.getElementById("coAddress"),
      city: document.getElementById("coCity"),
      state: document.getElementById("coState"),
      pin: document.getElementById("coPin"),
      requirements: document.getElementById("coRequirements")
    };
    const errors = {
      fullName: document.getElementById("coFullNameError"),
      email: document.getElementById("coEmailError"),
      mobile: document.getElementById("coPhoneError"),
      businessName: document.getElementById("coBusinessNameError"),
      address: document.getElementById("coAddressError"),
      city: document.getElementById("coCityError"),
      state: document.getElementById("coStateError"),
      pin: document.getElementById("coPinError")
    };

    // Step 3 review elements
    const reviewCustomerDetails = document.getElementById("reviewCustomerDetails");
    const reviewPlanName = document.getElementById("reviewPlanName");
    const reviewPlanPrice = document.getElementById("reviewPlanPrice");
    const reviewPlanFeatures = document.getElementById("reviewPlanFeatures");
    const reviewRequirements = document.getElementById("reviewRequirements");
    const reviewMonthlyAmount = document.getElementById("reviewMonthlyAmount");
    const step3BackBtn = document.getElementById("step3BackBtn");
    const step3ConfirmBtn = document.getElementById("step3ConfirmBtn");

    // Step 4 success elements
    const redirectStatusText = document.getElementById("redirectStatusText");
    const manualOpenWhatsappBtn = document.getElementById("manualOpenWhatsappBtn");
    const fallbackBookWhatsappBtn = document.getElementById("fallbackBookWhatsappBtn");
    const step4EditBtn = document.getElementById("step4EditBtn");

    const state = {
      planKey: "ignite",
      step: 1,
      redirectTimer: null,
      lastFocusedTrigger: null,
      customer: {
        fullName: "",
        email: "",
        mobile: "",
        businessName: "",
        address: "",
        city: "",
        state: "",
        pin: "",
        requirements: ""
      }
    };

    function createCheckItem(text) {
      const li = document.createElement("li");
      const icon = document.createElement("span");
      icon.className = "check-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5L20 7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const span = document.createElement("span");
      span.textContent = text;
      li.appendChild(icon);
      li.appendChild(span);
      return li;
    }

    function renderPlanSummary() {
      const plan = AM.PLANS[state.planKey] || AM.PLANS.ignite;
      cpsTier.textContent = plan.tierLabel;
      cpsName.textContent = plan.name;
      cpsTagline.textContent = plan.tagline;
      cpsPrice.textContent = plan.formattedPrice;
      cpsAmount.textContent = plan.label;

      cpsFeatures.innerHTML = "";
      plan.features.forEach((feat) => cpsFeatures.appendChild(createCheckItem(feat)));

      switchBtns.forEach((btn) => {
        const active = btn.getAttribute("data-checkout-switch") === plan.id;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function goToStep(stepNum) {
      state.step = stepNum;
      if (progressBar) {
        progressBar.style.width = (stepNum * 25) + "%";
      }

      stepPills.forEach((pill) => {
        const idx = Number(pill.getAttribute("data-step-indicator"));
        pill.classList.toggle("is-active", idx === stepNum);
        pill.classList.toggle("is-done", idx < stepNum);
      });

      stepSections.forEach((section) => {
        const sNum = Number(section.getAttribute("data-step"));
        const isCurrent = sNum === stepNum;
        section.hidden = !isCurrent;
        section.classList.toggle("is-active", isCurrent);
      });

      if (bodyEl) bodyEl.scrollTop = 0;
    }

    function openModal(planKey, triggerEl) {
      if (AM.PLANS[planKey]) {
        state.planKey = planKey;
      }
      state.lastFocusedTrigger = triggerEl || document.activeElement;

      renderPlanSummary();
      goToStep(1);

      modal.hidden = false;
      document.body.classList.add("modal-open");
      if (lenisRef && lenisRef.current) lenisRef.current.stop();

      requestAnimationFrame(() => {
        modal.classList.add("is-open");
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    }

    function closeModal() {
      if (state.redirectTimer) {
        clearTimeout(state.redirectTimer);
        state.redirectTimer = null;
      }
      modal.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      if (lenisRef && lenisRef.current) lenisRef.current.start();

      setTimeout(() => {
        modal.hidden = true;
        if (state.lastFocusedTrigger && typeof state.lastFocusedTrigger.focus === "function") {
          state.lastFocusedTrigger.focus();
        }
      }, 320);
    }

    // Validation helpers
    function setFieldError(key, message) {
      const inputEl = fields[key];
      const errEl = errors[key];
      const group = inputEl ? inputEl.closest(".field-group") : null;
      if (group) group.classList.toggle("has-error", Boolean(message));
      if (errEl) {
        errEl.textContent = message || "";
        errEl.classList.toggle("is-visible", Boolean(message));
      }
    }

    function saveFormValues() {
      Object.keys(fields).forEach((k) => {
        if (fields[k]) state.customer[k] = fields[k].value.trim();
      });
    }

    function validateDetailsForm() {
      saveFormValues();
      const c = state.customer;
      let valid = true;
      let firstInvalid = null;

      function fail(key, msg) {
        setFieldError(key, msg);
        valid = false;
        if (!firstInvalid && fields[key]) firstInvalid = fields[key];
      }

      if (c.fullName.length < 2) fail("fullName", "Please enter your full name.");
      else setFieldError("fullName", "");

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email);
      if (!emailOk) fail("email", "Please enter a valid email address.");
      else setFieldError("email", "");

      const digits = c.mobile.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) fail("mobile", "Enter a valid 10+ digit mobile number.");
      else setFieldError("mobile", "");

      if (c.businessName.length < 2) fail("businessName", "Please enter your business name.");
      else setFieldError("businessName", "");

      if (c.address.length < 5) fail("address", "Please enter your complete business address.");
      else setFieldError("address", "");

      if (c.city.length < 2) fail("city", "Please enter your city.");
      else setFieldError("city", "");

      if (c.state.length < 2) fail("state", "Please enter your state.");
      else setFieldError("state", "");

      if (!/^[A-Za-z0-9\-\s]{4,10}$/.test(c.pin)) fail("pin", "Enter a valid PIN / postal code.");
      else setFieldError("pin", "");

      if (firstInvalid) firstInvalid.focus();
      return valid;
    }

    function populateReviewStep() {
      const plan = AM.PLANS[state.planKey] || AM.PLANS.ignite;
      const c = state.customer;

      const rows = [
        ["Name", c.fullName],
        ["Email", c.email],
        ["Mobile", c.mobile],
        ["Business Name", c.businessName],
        ["Business Address", c.address],
        ["City / State / PIN", c.city + ", " + c.state + " — " + c.pin]
      ];

      reviewCustomerDetails.innerHTML = "";
      rows.forEach(([label, val]) => {
        const div = document.createElement("div");
        div.className = "review-dl-row";
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = val;
        div.appendChild(dt);
        div.appendChild(dd);
        reviewCustomerDetails.appendChild(div);
      });

      reviewPlanName.textContent = plan.name;
      reviewPlanPrice.textContent = plan.label;
      reviewMonthlyAmount.textContent = plan.label;
      reviewRequirements.textContent = c.requirements ? c.requirements : "None specified.";

      reviewPlanFeatures.innerHTML = "";
      plan.features.forEach((feat) => reviewPlanFeatures.appendChild(createCheckItem(feat)));
    }

    function buildCheckoutWhatsAppMessage() {
      const plan = AM.PLANS[state.planKey] || AM.PLANS.ignite;
      const c = state.customer;
      const reqText = c.requirements ? c.requirements : "None";

      return [
        "Hello ATTEMPT MEDIA!",
        "",
        "I would like to start a monthly plan with your digital growth services.",
        "",
        "CUSTOMER DETAILS:",
        "Name: " + c.fullName,
        "Email: " + c.email,
        "Mobile: " + c.mobile,
        "Business Name: " + c.businessName,
        "Business Address: " + c.address,
        "City: " + c.city,
        "State: " + c.state,
        "PIN Code: " + c.pin,
        "",
        "PLAN DETAILS:",
        "Selected Plan: " + plan.name,
        "Plan Price: " + plan.label,
        "",
        "Additional Requirements:",
        reqText,
        "",
        "I would like to proceed with the payment process.",
        "",
        "Please share the payment instructions.",
        "",
        "Thank you!",
        "- " + c.fullName
      ].join("\n");
    }

    function handleConfirmOrder() {
      const message = buildCheckoutWhatsAppMessage();
      const waUrl = AM.buildWhatsAppUrl(message);
      const bookFallbackUrl = AM.buildWhatsAppUrl(AM.buildBookNowMessage(state.planKey));

      if (manualOpenWhatsappBtn) manualOpenWhatsappBtn.href = waUrl;
      if (fallbackBookWhatsappBtn) fallbackBookWhatsappBtn.href = bookFallbackUrl;
      if (redirectStatusText) {
        redirectStatusText.textContent = "Redirecting you to ATTEMPT MEDIA on WhatsApp...";
      }

      goToStep(4);

      if (state.redirectTimer) clearTimeout(state.redirectTimer);
      state.redirectTimer = setTimeout(() => {
        const result = AM.openWhatsApp(message, null);
        if (!result.opened && redirectStatusText) {
          redirectStatusText.textContent = "If WhatsApp did not open automatically, tap OPEN WHATSAPP below.";
        }
      }, 950);
    }

    // Event bindings
    document.querySelectorAll("[data-select-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-select-plan");
        openModal(key, btn);
      });
    });

    switchBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.planKey = btn.getAttribute("data-checkout-switch");
        renderPlanSummary();
      });
    });

    if (step1ContinueBtn) {
      step1ContinueBtn.addEventListener("click", () => {
        goToStep(2);
        if (fields.fullName) fields.fullName.focus();
      });
    }

    if (backToSiteBtn) backToSiteBtn.addEventListener("click", closeModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) backdrop.addEventListener("click", closeModal);

    if (step2BackBtn) {
      step2BackBtn.addEventListener("click", () => {
        saveFormValues();
        goToStep(1);
      });
    }

    Object.keys(fields).forEach((key) => {
      const el = fields[key];
      if (!el || !errors[key]) return;
      el.addEventListener("input", () => {
        if (errors[key].classList.contains("is-visible")) {
          setFieldError(key, "");
        }
      });
    });

    if (detailsForm) {
      detailsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (validateDetailsForm()) {
          populateReviewStep();
          goToStep(3);
        }
      });
    }

    if (step3BackBtn) {
      step3BackBtn.addEventListener("click", () => {
        goToStep(2);
      });
    }

    if (step3ConfirmBtn) {
      step3ConfirmBtn.addEventListener("click", handleConfirmOrder);
    }

    if (step4EditBtn) {
      step4EditBtn.addEventListener("click", () => {
        if (state.redirectTimer) clearTimeout(state.redirectTimer);
        goToStep(2);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  global.AttemptCheckout = { initCheckout };
})(window);
