/* ==========================================================================
   ATTEMPT MEDIA — CENTRALIZED DATA & WHATSAPP HELPERS
   Edit plans, portfolio items, or optional intro video settings here.
   ========================================================================== */

(function (global) {
  "use strict";

  const WHATSAPP_CONFIG = {
    displayNumber: "+91 63727 06976",
    baseUrl: "https://wa.me/916372706976",
    defaultMessage: "Hello ATTEMPT MEDIA, I need help or would like to share feedback.",
    customPlanMessage: "Hello ATTEMPT MEDIA, I would like to discuss a custom plan."
  };

  const PLANS = {
    ignite: {
      id: "ignite",
      tierLabel: "01 · ENTRY PLAN",
      name: "IGNITE",
      price: 8000,
      formattedPrice: "₹8,000",
      label: "₹8,000 / month",
      tagline: "Build your brand presence.",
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
      price: 11000,
      formattedPrice: "₹11,000",
      label: "₹11,000 / month",
      tagline: "Take your content to the next level.",
      features: [
        "12 Professional Reels",
        "5 Static Posts / Creatives",
        "Professional Video Editing",
        "Advanced Content Strategy",
        "Content Calendar",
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
      price: 18000,
      formattedPrice: "₹18,000",
      label: "₹18,000 / month",
      tagline: "Complete brand content & marketing support.",
      featured: true,
      features: [
        "20–25 Professional Reels",
        "5–10 Static Posts / Creatives",
        "Professional Model Included",
        "Professional Model Shoots",
        "Premium Video Editing",
        "Advanced Content Strategy",
        "Monthly Content Calendar",
        "Caption Writing & SEO",
        "Story Designs",
        "Meta Ads Management",
        "Ad Creative & Video Selection",
        "Campaign Planning & Optimization",
        "Monthly Performance Report"
      ]
    }
  };

  /* Portfolio / Our Work — replace images or entries easily here */
  const WORK_ITEMS = [
    {
      id: "work-web-01",
      category: "Website Designs",
      title: "Responsive Editorial Business Website",
      description: "High-contrast monochrome layout engineered for mobile speed, clear positioning, and direct WhatsApp enquiries.",
      image: "assets/images/work/work-web.webp",
      alt: "SAMPLE WORK — Responsive Editorial Business Website concept by ATTEMPT MEDIA"
    },
    {
      id: "work-social-01",
      category: "Social Media Creatives",
      title: "Cohesive Instagram Grid & Story System",
      description: "Structured carousel layouts, typographic promotional posts, and brand-consistent story templates.",
      image: "assets/images/work/work-social.webp",
      alt: "SAMPLE WORK — Social Media Creatives grid system by ATTEMPT MEDIA"
    },
    {
      id: "work-reels-01",
      category: "Promotional Reels",
      title: "High-Retention Vertical Reel Production",
      description: "Rhythm-cut promotional reels designed with crisp pacing, kinetic captions, and visual hooks.",
      image: "assets/images/work/work-reels.webp",
      alt: "SAMPLE WORK — Promotional Reels timeline and vertical frames by ATTEMPT MEDIA"
    },
    {
      id: "work-branding-01",
      category: "Branding & Graphics",
      title: "Brand Identity & Digital Visiting Card",
      description: "Minimalist visual systems spanning monogram direction, typography hierarchy, and digital business stationery.",
      image: "assets/images/work/work-branding.webp",
      alt: "SAMPLE WORK — Brand Identity and Digital Visiting Card concept by ATTEMPT MEDIA"
    }
  ];

  /* Optional Video Intro:
     To use a custom video instead of the code/GSAP intro:
     1. Place /assets/video/intro.mp4, /assets/video/intro.webm, /assets/video/intro-mobile.mp4, and /assets/video/intro-poster.jpg.
     2. Set enabled: true below. */
  const INTRO_VIDEO_CONFIG = {
    enabled: false,
    desktopMp4: "assets/video/intro.mp4",
    desktopWebm: "assets/video/intro.webm",
    mobileMp4: "assets/video/intro-mobile.mp4",
    poster: "assets/video/intro-poster.jpg"
  };

  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.matchMedia("(max-width: 767px)").matches;
  }

  function buildWhatsAppUrl(message) {
    const cleanText = String(message || WHATSAPP_CONFIG.defaultMessage);
    return WHATSAPP_CONFIG.baseUrl + "?text=" + encodeURIComponent(cleanText);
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
    WORK_ITEMS,
    INTRO_VIDEO_CONFIG,
    isMobileDevice,
    buildWhatsAppUrl,
    buildBookNowMessage,
    showWhatsAppFallback,
    openWhatsApp
  };
})(window);
