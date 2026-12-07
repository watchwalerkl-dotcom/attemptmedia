/* ==========================================================================
   ATTEMPT MEDIA — CINEMATIC LOGO INTRO (GSAP + Canvas + Optional Video)
   Duration <= 5s | Plays once per session | Zero layout shift
   ========================================================================== */

(function (global) {
  "use strict";

  const SESSION_KEY = "attempt_media_intro_seen";

  function initIntro(onComplete) {
    const overlay = document.getElementById("introOverlay");
    if (!overlay) {
      document.body.classList.remove("intro-locked");
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const skipBtn = document.getElementById("introSkip");
    const canvas = document.getElementById("introParticles");
    const glow = document.getElementById("introGlow");
    const lineLeft = document.getElementById("introLineLeft");
    const lineRight = document.getElementById("introLineRight");
    const logoBox = document.getElementById("introLogoBox");
    const wordmark = document.getElementById("introLogoWordmark");
    const shine = document.getElementById("introShine");
    const tagline = document.getElementById("introTagline");
    const wipe = document.getElementById("introWipe");
    const videoEl = document.getElementById("introVideo");
    const symbolImg = logoBox ? logoBox.querySelector("img") : null;

    let finished = false;
    let rafId = null;
    let masterTl = null;
    let maxGuardTimer = null;
    let assetGuardTimer = null;

    function cleanupAndFinish(instant) {
      if (finished) return;
      finished = true;

      if (rafId) cancelAnimationFrame(rafId);
      if (maxGuardTimer) clearTimeout(maxGuardTimer);
      if (assetGuardTimer) clearTimeout(assetGuardTimer);
      if (masterTl) masterTl.kill();

      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch (_) {
        /* ignore storage restrictions */
      }

      document.body.classList.remove("intro-locked");

      const finishNow = () => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (typeof onComplete === "function") onComplete();
      };

      if (instant || !global.gsap) {
        finishNow();
        return;
      }

      global.gsap.to(overlay, {
        opacity: 0,
        scale: 1.04,
        duration: 0.48,
        ease: "power3.out",
        onComplete: finishNow
      });
    }

    // 1. Skip immediately on repeat visits within same session
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        cleanupAndFinish(true);
        return;
      }
    } catch (_) {
      /* continue if sessionStorage unavailable */
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", () => cleanupAndFinish(false));
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);

    // 2. Reduced motion or Save-Data: simple 1-second logo fade
    if (reducedMotion || saveData) {
      if (logoBox) {
        logoBox.style.opacity = "1";
        logoBox.style.transform = "scale(1)";
      }
      if (wordmark) wordmark.style.clipPath = "inset(61% 0% 0 0)";
      if (tagline) {
        tagline.style.opacity = "1";
        tagline.style.transform = "translateY(0)";
      }
      setTimeout(() => cleanupAndFinish(false), 1000);
      return;
    }

    // 3. Optional supplied video intro (if enabled in js/data.js)
    const videoCfg = global.AttemptMedia && global.AttemptMedia.INTRO_VIDEO_CONFIG;
    if (videoCfg && videoCfg.enabled && videoEl) {
      const isMobile = global.AttemptMedia.isMobileDevice();
      const mp4Src = isMobile ? videoCfg.mobileMp4 : videoCfg.desktopMp4;
      if (videoCfg.poster) videoEl.poster = videoCfg.poster;

      if (!isMobile && videoCfg.desktopWebm) {
        const webmSource = document.createElement("source");
        webmSource.src = videoCfg.desktopWebm;
        webmSource.type = "video/webm";
        videoEl.appendChild(webmSource);
      }
      const mp4Source = document.createElement("source");
      mp4Source.src = mp4Src;
      mp4Source.type = "video/mp4";
      videoEl.appendChild(mp4Source);
      videoEl.hidden = false;

      const showFallbackLogoFade = () => {
        videoEl.hidden = true;
        if (logoBox) {
          logoBox.style.opacity = "1";
          logoBox.style.transform = "scale(1)";
        }
        if (wordmark) wordmark.style.clipPath = "inset(61% 0% 0 0)";
        setTimeout(() => cleanupAndFinish(false), 1000);
      };

      assetGuardTimer = setTimeout(showFallbackLogoFade, 1500);
      maxGuardTimer = setTimeout(() => cleanupAndFinish(false), 5000);

      videoEl.addEventListener("canplay", () => {
        clearTimeout(assetGuardTimer);
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(showFallbackLogoFade);
        }
      }, { once: true });

      videoEl.addEventListener("error", showFallbackLogoFade, { once: true });
      videoEl.addEventListener("ended", () => cleanupAndFinish(false), { once: true });
      return;
    }

    // 4. Wait up to 1.5s for the logo image asset before skipping straight to homepage
    function waitForLogoAsset() {
      return new Promise((resolve) => {
        if (!symbolImg || (symbolImg.complete && symbolImg.naturalWidth > 0)) {
          resolve(true);
          return;
        }
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(assetGuardTimer);
          resolve(ok);
        };
        assetGuardTimer = setTimeout(() => done(false), 1500);
        symbolImg.addEventListener("load", () => done(true), { once: true });
        symbolImg.addEventListener("error", () => done(false), { once: true });
      });
    }

    // 5. Lightweight Canvas Particle Convergence
    function startParticles() {
      if (!canvas) return { setMode: () => {} };
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) return { setMode: () => {} };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let width = window.innerWidth;
      let height = window.innerHeight;

      function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();

      const count = width < 768 ? 42 : 76;
      const cx = () => width * 0.5;
      const cy = () => height * 0.48;

      const particles = Array.from({ length: count }, (_, i) => {
        const edge = i % 4;
        let x = 0;
        let y = 0;
        if (edge === 0) { x = Math.random() * width; y = -20; }
        else if (edge === 1) { x = width + 20; y = Math.random() * height; }
        else if (edge === 2) { x = Math.random() * width; y = height + 20; }
        else { x = -20; y = Math.random() * height; }

        return {
          x,
          y,
          size: 1 + Math.random() * 1.8,
          alpha: 0.25 + Math.random() * 0.55,
          speed: 0.025 + Math.random() * 0.025,
          offsetAngle: Math.random() * Math.PI * 2
        };
      });

      let converge = false;
      let fadeOut = false;
      let globalAlpha = 1;

      function tick() {
        if (finished) return;
        ctx.clearRect(0, 0, width, height);
        if (fadeOut) globalAlpha = Math.max(0, globalAlpha - 0.045);

        const targetX = cx();
        const targetY = cy();

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (converge) {
            p.x += (targetX - p.x) * p.speed;
            p.y += (targetY - p.y) * p.speed;
          } else {
            p.x += (targetX - p.x) * 0.007 + Math.cos(p.offsetAngle) * 0.35;
            p.y += (targetY - p.y) * 0.007 + Math.sin(p.offsetAngle) * 0.35;
          }
          ctx.fillStyle = "rgba(244, 242, 237, " + (p.alpha * globalAlpha).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);

      return {
        convergeNow: () => { converge = true; },
        fadeOutNow: () => { fadeOut = true; }
      };
    }

    // 6. Run 8-step Cinematic GSAP Sequence (Total ~4.35s, hard cap 5.0s)
    waitForLogoAsset().then((ready) => {
      if (!ready || !global.gsap) {
        cleanupAndFinish(true);
        return;
      }

      const gsap = global.gsap;
      const particleCtrl = startParticles();

      // Hard 5-second safety ceiling
      maxGuardTimer = setTimeout(() => cleanupAndFinish(false), 5000);

      masterTl = gsap.timeline({
        onComplete: () => cleanupAndFinish(false)
      });

      // Step 1 & 2: Thin white center light line draws across, then splits & fades
      masterTl
        .to([lineLeft, lineRight], {
          opacity: 1,
          scaleX: 1,
          duration: 0.6,
          ease: "power3.inOut"
        }, 0.15)
        .to(lineLeft, {
          x: -140,
          opacity: 0,
          duration: 0.65,
          ease: "expo.out"
        }, 0.78)
        .to(lineRight, {
          x: 140,
          opacity: 0,
          duration: 0.65,
          ease: "expo.out"
        }, 0.78)

        // Step 3: Particles converge towards center
        .add(() => particleCtrl.convergeNow(), 0.7)

        // Step 4: Real logo fades & scales (0.9 -> 1) with soft white glow pulse
        .to(glow, {
          opacity: 1,
          scale: 1.08,
          duration: 0.95,
          ease: "power3.out"
        }, 1.05)
        .to(logoBox, {
          opacity: 1,
          scale: 1,
          duration: 0.95,
          ease: "power3.out"
        }, 1.15)
        .add(() => particleCtrl.fadeOutNow(), 1.85)

        // Step 5: Bright white shine sweeps once across logo
        .fromTo(shine, {
          xPercent: -130,
          opacity: 0.95
        }, {
          xPercent: 145,
          opacity: 0,
          duration: 0.85,
          ease: "power2.inOut"
        }, 1.95)

        // Step 6: Wordmark left-to-right clip-path wipe on logo image itself
        .to(wordmark, {
          clipPath: "inset(61% 0% 0 0)",
          duration: 0.75,
          ease: "power3.out"
        }, 2.25)

        // Step 7: BUILD. PROMOTE. GROW. slides up beneath logo
        .to(tagline, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out"
        }, 2.75)

        // Step 8: Soft glow & circular white-light wipe expands from center
        .to(glow, {
          opacity: 0.25,
          scale: 0.92,
          duration: 0.5,
          ease: "power2.out"
        }, 3.45)
        .to(wipe, {
          opacity: 0.85,
          scale: 220,
          duration: 0.75,
          ease: "expo.inOut"
        }, 3.6);
    });
  }

  global.AttemptIntro = { initIntro };
})(window);
