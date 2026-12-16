/**
 * ad-bridge.js — Clean Multi-Format Monetag Adapter for CrimsonX Game Space
 * Strict Zero-18+ & Zero-Popunder Policy
 */
(function () {
  const cfg = window.CRIMSONX_ADS || { mode: "monetag", familySafeOnly: true, allowPopunders: false, web: {} };
  const BLOCKED_ZONES = new Set(["12474053", "323260", "322500"]);
  let clickCount = 0;
  let lastTriggerMs = 0;
  let rotateIdx = 0;
  let directIdx = 0;
  let clickBound = false;
  let rotateTimer = null;

  function isSafeConfig() {
    return cfg.familySafeOnly !== false && cfg.allowPopunders !== true;
  }

  function isSafeZone(z) {
    const s = String(z || "").trim();
    return Boolean(s) && /^\d+$/.test(s) && !BLOCKED_ZONES.has(s);
  }

  function getCleanEntries() {
    const inPageUrl = String(cfg.web?.monetagScriptUrl || "https://nap5k.com/tag.min.js").trim();
    const vigUrl = String(cfg.web?.monetagVignetteScriptUrl || "https://n6wxm.com/vignette.min.js").trim();
    const raw = [
      { zoneId: cfg.web?.monetagVignetteZoneId, src: vigUrl },
      { zoneId: cfg.web?.monetagInPageZoneId, src: inPageUrl },
      ...(Array.isArray(cfg.web?.monetagExtraZones)
        ? cfg.web.monetagExtraZones.map((item) =>
            typeof item === "object" && item
              ? { zoneId: item.zoneId, src: item.src || inPageUrl }
              : { zoneId: item, src: inPageUrl }
          )
        : []),
    ];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const z = String(item.zoneId || "").trim();
      const s = String(item.src || "").trim();
      if (!isSafeZone(z) || seen.has(z) || !s.startsWith("https://") || /popunder|onclick/i.test(s)) continue;
      seen.add(z);
      out.push({ zoneId: z, src: s });
    }
    return out;
  }

  function syncHud() {
    const pill = document.getElementById("ad-hud-pill");
    if (!pill) return;
    const entries = getCleanEntries();
    if (entries.length) {
      const ids = entries.length > 3
        ? `${entries.slice(0, 2).map((e) => e.zoneId).join("+")}+${entries.length - 2}Z`
        : entries.map((e) => e.zoneId).join("+");
      pill.textContent = clickCount > 0 ? `MONETAG: ${ids} (${clickCount})` : `MONETAG: ${ids} LIVE`;
    } else {
      pill.textContent = "MONETAG: VERIFYING";
    }
  }

  function appendZone(zoneId, scriptUrl, isDynamicRotate) {
    if (!isSafeConfig() || !isSafeZone(zoneId)) return false;
    const src = String(scriptUrl || "").trim();
    if (!src.startsWith("https://") || /popunder|onclick/i.test(src)) return false;
    const host = [document.body, document.documentElement].filter(Boolean).shift();
    if (!host) return false;
    if (isDynamicRotate) {
      document.querySelectorAll("script[data-click-ad-zone]").forEach((el) => el.remove());
    }
    const s = document.createElement("script");
    s.dataset.zone = String(zoneId);
    s.src = src;
    s.async = true;
    s.dataset.dynamicAdScript = "1";
    if (isDynamicRotate) s.dataset.clickAdZone = String(zoneId);
    host.appendChild(s);
    return true;
  }

  function injectTags() {
    if (!isSafeConfig()) return;
    if (cfg.mode === "monetag" && cfg.web?.monetagPushSw && isSafeZone(cfg.web?.monetagPushSwZoneId) && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(cfg.web.monetagPushSw).catch(() => {});
    }
    if (!document.querySelector("script[data-dynamic-ad-script='1']:not([data-click-ad-zone])")) {
      for (const entry of getCleanEntries()) {
        appendZone(entry.zoneId, entry.src, false);
      }
    }
  }

  function triggerStepAd(forceBypassCooldown) {
    if (!isSafeConfig() || cfg.triggerOnButtonClick === false) return false;
    const now = Date.now();
    const cooldown = Number(cfg.buttonCooldownMs) >= 250 ? Number(cfg.buttonCooldownMs) : 350;
    if (!forceBypassCooldown && now - lastTriggerMs < cooldown) return false;
    const entries = getCleanEntries();
    if (!entries.length) return false;
    lastTriggerMs = now;
    const entry = entries[rotateIdx % entries.length];
    rotateIdx += 1;
    if (appendZone(entry.zoneId, entry.src, true)) {
      clickCount += 1;
      syncHud();
      return true;
    }
    return false;
  }

  function bindClickTrigger() {
    if (clickBound) return;
    clickBound = true;
    document.addEventListener("click", (ev) => {
      if (!isSafeConfig()) return;
      const t = ev.target;
      if (!(t instanceof Element)) return;
      if (t.closest("[data-monetag], [class*='monetag'], [id*='monetag']")) return;
      if (!t.closest("button, a.btn, .sim-handle, .sim-chip, .faq-q")) return;
      triggerStepAd(false);
    }, false);
  }

  function startAutoRotate() {
    const ms = Number(cfg.autoRotateIntervalMs) || 0;
    if (ms < 5000 || rotateTimer) return;
    rotateTimer = setInterval(() => {
      if (document.visibilityState === "visible") triggerStepAd(false);
    }, ms);
  }

  function getDirectLinkUrl() {
    if (!isSafeConfig()) return "";
    const pool = Array.isArray(cfg.web?.monetagDirectLinkUrls) && cfg.web.monetagDirectLinkUrls.length
      ? cfg.web.monetagDirectLinkUrls
      : [cfg.web?.monetagDirectLinkUrl];
    const valid = pool
      .map((u) => String(u || "").trim())
      .filter((u) => u.startsWith("https://") && !/popunder|onclick/i.test(u));
    if (!valid.length) return "";
    const chosen = valid[directIdx % valid.length];
    directIdx += 1;
    return chosen;
  }

  function initAll() {
    syncHud();
    injectTags();
    bindClickTrigger();
    startAutoRotate();
  }

  window.CrimsonAdBridge = {
    isSafeConfig,
    getCleanEntries,
    getDirectLinkUrl,
    triggerStepAd,
    init: initAll,
  };
})();
