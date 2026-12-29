/* ==========================================================================
   ATTEMPT MEDIA — CENTRALIZED DATA, CUSTOM PLAN OPTIONS & CONTACT HELPERS
   Edit plans, custom options, portfolio items, or optional video settings here.
   ========================================================================== */

(function (global) {
  "use strict";

  const WHATSAPP_CONFIG = {
    displayNumber: "+91 63727 06976",
    baseUrl: "https://wa.me/916372706976",
    email: "attemptmediaa@gmail.com",
    instagramUrl: "https://www.instagram.com/attempt.media/",
    instagramHandle: "@attempt.media",
    defaultMessage: "Hello ATTEMPT MEDIA, I need help or would like to share feedback.",
    customPlanMessage: "Hello ATTEMPT MEDIA, I would like to discuss a custom plan."
  };

  const PLANS = {
    ignite: {
      id: "ignite",
      tierLabel: "01 · ENTRY PLAN",
      name: "IGNITE",
      price: 7999,
      formattedPrice: "₹7,999",
      label: "₹7,999 / month",
      tagline: "Build your social media presence.",
      features: [
        "10 Professional Reels",
        "5 Static Posts / Creatives",
        "Professional Video Editing",
        "Content Planning",
        "Caption Writing",
        "Hashtag & SEO Research",
        "Instagram Profile Optimization",
        "No Model Included"
      ]
    },
    elevate: {
      id: "elevate",
      tierLabel: "02 · MID-TIER PLAN",
      name: "ELEVATE",
      price: 10999,
      formattedPrice: "₹10,999",
      label: "₹10,999 / month",
      tagline: "Scale your social reach and paid ads.",
      features: [
        "12 Professional Reels",
        "5 Static Posts / Creatives",
        "Professional Video Editing",
        "Advanced Content Strategy",
        "Caption Writing & SEO",
        "8 Story Designs",
        "Meta Ads Management",
        "Ad Creative & Video Suggestions",
        "Ad Campaign Strategy",
        "Monthly Performance Report",
        "No Model Included"
      ]
    },
    dominate: {
      id: "dominate",
      tierLabel: "03 · FULL-SERVICE PLAN",
      name: "DOMINATE",
      price: 17999,
      formattedPrice: "₹17,999",
      label: "₹17,999 / month",
      tagline: "Complete social content & marketing support.",
      featured: true,
      features: [
        "20–25 Professional Reels",
        "5–10 Static Posts / Creatives",
        "Professional Model Included",
        "Professional Model Shoots",
        "Premium Video Editing",
        "Advanced Content Strategy",
        "Caption Writing & SEO",
        "Story Designs",
        "Meta Ads Management",
        "Ad Creative & Video Selection",
        "Campaign Planning & Optimization",
        "Monthly Performance Report"
      ]
    }
  };

  const CUSTOM_PLAN_OPTIONS = {
    services: [
      { id: "opt-smm", label: "Social Media Marketing & Management", tag: "Core" },
      { id: "opt-reels", label: "Reels & Short-Form Video Production", tag: "Growth" },
      { id: "opt-ads", label: "Meta Ads & Lead Generation", tag: "Paid" },
      { id: "opt-model", label: "Professional Model Shoots", tag: "Shoot" },
      { id: "opt-branding", label: "Branding & Creative Graphics", tag: "Identity" },
      { id: "opt-gbp", label: "Google Business Profile Setup", tag: "Local" },
      { id: "opt-web", label: "Supporting Business Website", tag: "Add-On" }
    ],
    cadences: [
      "Monthly Growth Retainer",
      "12–15 Reels / Month",
      "20+ Reels / Month",
      "One-Time Campaign / Add-On"
    ]
  };

  /* Portfolio / Our Work — Only Websites + 3 Client Videos */
  const WORK_ITEMS = [
    {
      id: "work-video-01",
      type: "video",
      category: "Videos & Reels",
      badge: "REEL 01",
      title: "Promotional Reel — Production 01",
      description: "Vertical short-form reel crafted for scroll-stopping social media attention and brand visibility.",
      video: "assets/video/work/work-video-1.mp4"
    },
    {
      id: "work-video-02",
      type: "video",
      category: "Videos & Reels",
      badge: "REEL 02",
      title: "Promotional Reel — Production 02",
      description: "Dynamic pacing, clean visual storytelling, and platform-native 9:16 framing for Instagram & Reels.",
      video: "assets/video/work/work-video-2.mp4"
    },
    {
      id: "work-video-03",
      type: "video",
      category: "Videos & Reels",
      badge: "REEL 03",
      title: "Promotional Reel — Production 03",
      description: "High-retention promotional video edit engineered to drive organic reach and engagement.",
      video: "assets/video/work/work-video-3.mp4"
    },
    {
      id: "work-web-01",
      type: "image",
      category: "Websites",
      badge: "WEBSITE",
      title: "Watch Wale — Storefront & WhatsApp Catalog Website",
      description: "Supporting e-commerce catalog website featuring category filters, search, and direct WhatsApp product ordering.",
      image: "assets/images/work/work-web.webp",
      alt: "Watch Wale storefront website designed by ATTEMPT MEDIA",
      mediaClass: "work-media-website"
    }
  ];

  const INTRO_VIDEO_CONFIG = {
    enabled: true,
    desktopMp4: "assets/video/intro.mp4",
    mobileMp4: "assets/video/intro-mobile.mp4"
  };

  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.matchMedia("(max-width: 767px)").matches;
  }

  function buildWhatsAppUrl(message) {
    const cleanText = String(message || WHATSAPP_CONFIG.defaultMessage);
    return WHATSAPP_CONFIG.baseUrl + "?text=" + encodeURIComponent(cleanText);
  }

  function buildMailtoUrl(subject, body) {
    return "mailto:" + WHATSAPP_CONFIG.email +
      "?subject=" + encodeURIComponent(subject || "Enquiry — ATTEMPT MEDIA") +
      "&body=" + encodeURIComponent(body || "");
  }

  function buildBookNowMessage(planKey) {
    const plan = PLANS[planKey];
    if (!plan) return WHATSAPP_CONFIG.defaultMessage;
    return [
      "Hello ATTEMPT MEDIA!",
      "",
      "I would like to book the " + plan.name + " plan (" + plan.label + ").",
      "",
      "Please share the next steps and payment instructions.",
      "",
      "Thank you!"
    ].join("\n");
  }

  function showWhatsAppFallback(slotEl, url) {
    if (!slotEl) return;
    slotEl.innerHTML = "";
    const msg = document.createElement("span");
    msg.textContent = "Pop-up blocked? ";
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "book-fallback-link";
    link.textContent = "Open WhatsApp";
    slotEl.appendChild(msg);
    slotEl.appendChild(link);
  }

  function openWhatsApp(message, fallbackSlotEl) {
    const url = buildWhatsAppUrl(message);
    if (isMobileDevice()) {
      window.location.href = url;
      return { url, opened: true };
    }
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win || win.closed || typeof win.closed === "undefined") {
      showWhatsAppFallback(fallbackSlotEl, url);
      return { url, opened: false };
    }
    return { url, opened: true };
  }

  global.AttemptMedia = {
    WHATSAPP_CONFIG,
    PLANS,
    CUSTOM_PLAN_OPTIONS,
    WORK_ITEMS,
    INTRO_VIDEO_CONFIG,
    isMobileDevice,
    buildWhatsAppUrl,
    buildMailtoUrl,
    buildBookNowMessage,
    showWhatsAppFallback,
    openWhatsApp
  };
})(window);
