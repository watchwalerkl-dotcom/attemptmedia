/* ==========================================================================
   ATTEMPT MEDIA — RESPONSIVE VIDEO INTRO (16:9 Desktop / 9:16 Mobile)
   Plays once per session | Muted autoplay | Clean skip & fallback
   ========================================================================== */

(function (global) {
  "use strict";

  const SESSION_KEY = "attempt_media_intro_seen";

  function dataUriToBlobUrl(dataUri) {
    try {
      const parts = dataUri.split(",");
      if (parts.length < 2) return dataUri;
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : "video/mp4";
      const binary = atob(parts[1]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return URL.createObjectURL(new Blob([bytes], { type: mime }));
    } catch (_) {
      return dataUri;
    }
  }

  function initIntro(onComplete) {
    const overlay = document.getElementById("introOverlay");
    const videoEl = document.getElementById("introVideo");
    const skipBtn = document.getElementById("introSkip");

    if (!overlay || !videoEl) {
      document.body.classList.remove("intro-locked");
      if (typeof onComplete === "function") onComplete();
      return;
    }

    let finished = false;
    let loadGuardTimer = null;
    let maxGuardTimer = null;
    let objectUrlToRevoke = null;

    function cleanupAndFinish(instant) {
      if (finished) return;
      finished = true;

      if (loadGuardTimer) clearTimeout(loadGuardTimer);
      if (maxGuardTimer) clearTimeout(maxGuardTimer);

      try {
        videoEl.pause();
      } catch (_) {
        /* ignore */
      }

      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
        objectUrlToRevoke = null;
      }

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
        scale: 1.03,
        duration: 0.55,
        ease: "power3.out",
        onComplete: finishNow
      });
    }

    // Skip immediately on repeat visits in the same session
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        cleanupAndFinish(true);
        return;
      }
    } catch (_) {
      /* continue */
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", () => cleanupAndFinish(false));
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    if (reducedMotion || saveData) {
      cleanupAndFinish(true);
      return;
    }

    const AM = global.AttemptMedia;
    const videoCfg = AM && AM.INTRO_VIDEO_CONFIG;
    if (!videoCfg || !videoCfg.enabled) {
      cleanupAndFinish(true);
      return;
    }

    const isPhone = AM.isMobileDevice();
    const rawSrc = isPhone ? videoCfg.mobileMp4 : videoCfg.desktopMp4;
    if (!rawSrc) {
      cleanupAndFinish(true);
      return;
    }

    let finalSrc = rawSrc;
    if (rawSrc.startsWith("data:")) {
      finalSrc = dataUriToBlobUrl(rawSrc);
      if (finalSrc.startsWith("blob:")) {
        objectUrlToRevoke = finalSrc;
      }
    }

    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.setAttribute("muted", "");
    videoEl.setAttribute("playsinline", "");
    videoEl.src = finalSrc;

    // If video fails to become ready within 3s, proceed to homepage
    loadGuardTimer = setTimeout(() => cleanupAndFinish(false), 3000);
    // Safety upper ceiling if ended event never fires
    maxGuardTimer = setTimeout(() => cleanupAndFinish(false), 20000);

    function startPlayback() {
      if (loadGuardTimer) {
        clearTimeout(loadGuardTimer);
        loadGuardTimer = null;
      }
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        if (maxGuardTimer) clearTimeout(maxGuardTimer);
        maxGuardTimer = setTimeout(() => cleanupAndFinish(false), Math.ceil((videoEl.duration + 1.5) * 1000));
      }
      const p = videoEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Autoplay blocked: allow user to click skip or proceed smoothly
          setTimeout(() => cleanupAndFinish(false), 900);
        });
      }
    }

    videoEl.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        if (maxGuardTimer) clearTimeout(maxGuardTimer);
        maxGuardTimer = setTimeout(() => cleanupAndFinish(false), Math.ceil((videoEl.duration + 1.5) * 1000));
      }
    }, { once: true });

    videoEl.addEventListener("canplay", startPlayback, { once: true });
    videoEl.addEventListener("error", () => cleanupAndFinish(true), { once: true });
    videoEl.addEventListener("ended", () => cleanupAndFinish(false), { once: true });

    videoEl.load();
  }

  global.AttemptIntro = { initIntro };
})(window);
