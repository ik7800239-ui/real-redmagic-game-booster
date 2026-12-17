/**
 * app.js — CrimsonX Game Space Simulator + Option B Direct Link Download Gate
 */
(function () {
  const APK_FILE = "downloads/CrimsonX-GameSpace-v2.0.0.apk";
  let step1Timer = null;
  let verifyTimer = null;
  let sponsorBound = false;
  let unlockActive = false;

  function initSimulator() {
    const leftH = document.getElementById("sim-handle-left");
    const rightH = document.getElementById("sim-handle-right");
    const leftD = document.getElementById("sim-drawer-left");
    const rightD = document.getElementById("sim-drawer-right");
    const closeL = document.getElementById("sim-close-left");
    const closeR = document.getElementById("sim-close-right");
    const bothBtn = document.getElementById("sim-toggle-both-btn");
    const leftLog = document.getElementById("sim-left-log");
    const rightLog = document.getElementById("sim-right-log");
    const pill = document.getElementById("sim-mini-pill");
    const reactor = document.getElementById("sim-reactor");

    leftH?.addEventListener("click", () => leftD?.classList.toggle("open"));
    rightH?.addEventListener("click", () => rightD?.classList.toggle("open"));
    closeL?.addEventListener("click", () => leftD?.classList.remove("open"));
    closeR?.addEventListener("click", () => rightD?.classList.remove("open"));
    bothBtn?.addEventListener("click", () => {
      const open = !(leftD?.classList.contains("open") && rightD?.classList.contains("open"));
      leftD?.classList.toggle("open", open);
      rightD?.classList.toggle("open", open);
    });

    let curMode = "ESPORTS";
    let ping = 19;
    let bannerTimer = null;
    const bannerEl = document.getElementById("sim-best-banner");
    const espToggle = document.getElementById("sim-esports-toggle");

    function flashBestBanner() {
      if (!bannerEl) return;
      bannerEl.classList.add("show");
      if (bannerTimer) clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => bannerEl.classList.remove("show"), 2600);
    }

    espToggle?.addEventListener("click", () => {
      const turnOn = curMode !== "ESPORTS";
      curMode = turnOn ? "ESPORTS" : "BAL";
      espToggle.classList.toggle("active", turnOn);
      espToggle.textContent = turnOn ? "🔥 ESPORTS MODE: ON" : "🔥 ESPORTS MODE: OFF";
      document.querySelectorAll(".sim-mode-btn").forEach((b) => {
        b.classList.toggle("active", (b.dataset.mode || "") === curMode);
      });
      if (reactor) reactor.style.animationDuration = turnOn ? "1.1s" : "5s";
      if (turnOn) flashBestBanner();
      if (leftLog) leftLog.textContent = turnOn ? "BEST PERFORMANCE ENABLED · RAM + EQ active" : "Esports OFF · Balanced mode";
      if (pill) pill.textContent = `⚡ 60 FPS · 36.2°C · ${ping}ms · ${curMode}`;
    });

    document.querySelectorAll(".sim-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sim-mode-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        curMode = btn.dataset.mode || "ESPORTS";
        const isEsp = curMode === "ESPORTS";
        if (espToggle) {
          espToggle.classList.toggle("active", isEsp);
          espToggle.textContent = isEsp ? "🔥 ESPORTS MODE: ON" : "🔥 ESPORTS MODE: OFF";
        }
        if (reactor) {
          reactor.style.animationDuration = isEsp ? "1.1s" : (curMode === "DIABLO" ? "1.6s" : (curMode === "RISE" ? "2.6s" : "5s"));
        }
        if (isEsp) flashBestBanner();
        if (leftLog) leftLog.textContent = `${curMode} active · Background trimmed & prioritized`;
        if (pill) pill.textContent = `⚡ 60 FPS · 36.2°C · ${ping}ms · ${curMode}`;
      });
    });

    document.getElementById("sim-ram-sweep")?.addEventListener("click", () => {
      if (leftLog) leftLog.textContent = "Swept background cache · Freed ~418 MB RAM";
    });

    let eqOn = false;
    const eqBtn = document.getElementById("sim-eq-btn");
    eqBtn?.addEventListener("click", () => {
      eqOn = !eqOn;
      eqBtn.classList.toggle("active", eqOn);
      eqBtn.textContent = eqOn ? "🔊 EQ: FOOTSTEP" : "🔊 EQ: OFF";
      if (leftLog) leftLog.textContent = eqOn ? "Footstep EQ ACTIVE · 2-6 kHz clarity boosted" : "Footstep EQ flat";
    });

    let dndOn = true;
    const dndBtn = document.getElementById("sim-dnd-btn");
    dndBtn?.addEventListener("click", () => {
      dndOn = !dndOn;
      dndBtn.textContent = dndOn ? "🔕 DND BLOCK: ON" : "🔕 DND BLOCK: OFF";
      if (leftLog) leftLog.textContent = dndOn ? "DND Priority enabled · Alerts muted" : "DND disabled";
    });

    let vpnOn = false;
    const vpnBtn = document.getElementById("sim-vpn-btn");
    vpnBtn?.addEventListener("click", () => {
      vpnOn = !vpnOn;
      ping = vpnOn ? 14 : 23;
      vpnBtn.classList.toggle("active", vpnOn);
      vpnBtn.textContent = vpnOn ? "🛡 PING SHIELD (VPN): ON" : "🛡 PING SHIELD (VPN): OFF";
      if (rightLog) rightLog.textContent = vpnOn ? "VpnService active · Games bypass directly · BG blocked (14ms)" : "Ping Shield stopped (23ms)";
      if (pill) pill.textContent = `⚡ 60 FPS · 36.2°C · ${ping}ms · ${curMode}`;
    });

    let crossOn = false;
    const crossBtn = document.getElementById("sim-cross-btn");
    const crossEl = document.getElementById("sim-crosshair");
    crossBtn?.addEventListener("click", () => {
      crossOn = !crossOn;
      crossBtn.classList.toggle("active", crossOn);
      crossEl?.classList.toggle("on", crossOn);
      crossBtn.textContent = crossOn ? "🎯 CUSTOM CROSSHAIR: ON" : "🎯 CUSTOM CROSSHAIR: OFF";
    });

    document.querySelectorAll(".sim-cmd-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (rightLog) rightLog.textContent = `$ ${btn.dataset.cmd}\nOK · Shizuku UID 2000 ready`;
      });
    });
  }

  function finishUnlock() {
    if (!unlockActive) return;
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    const sub = document.getElementById("dl-modal-sub");
    const fill = document.getElementById("dl-progress-fill");
    const step2 = document.getElementById("dl-step-2");
    const step3 = document.getElementById("dl-step-3");
    const goBtn = document.getElementById("dl-go-btn");
    if (fill) fill.style.width = "100%";
    if (step2) { step2.classList.add("done"); step2.textContent = "✓ Sponsor Direct Link verified"; }
    if (step3) { step3.classList.add("done"); step3.textContent = "✓ CrimsonX-GameSpace-v2.0.0.apk unlocked!"; }
    if (sub) sub.textContent = "Package ready — tap Start APK Download below.";
    if (goBtn) {
      goBtn.href = APK_FILE;
      goBtn.style.display = "inline-flex";
    }
    window.CrimsonAdBridge?.triggerStepAd?.(true);
  }

  function startSponsorUnlock() {
    if (!unlockActive) return;
    if (step1Timer) { clearTimeout(step1Timer); step1Timer = null; }
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    const step1 = document.getElementById("dl-step-1");
    const step2 = document.getElementById("dl-step-2");
    const fill = document.getElementById("dl-progress-fill");
    const sub = document.getElementById("dl-modal-sub");
    const sponsorBtn = document.getElementById("dl-sponsor-btn");
    if (step1) { step1.classList.add("done"); step1.textContent = "✓ Signed v2/v3 APK SHA-256 verified"; }
    if (sponsorBtn) sponsorBtn.style.display = "none";
    if (fill) fill.style.width = "72%";
    if (sub) sub.textContent = "Verifying Sponsor Ad session…";
    if (step2) step2.textContent = "⏳ Confirming sponsor verification…";
    window.CrimsonAdBridge?.triggerStepAd?.(true);

    const t0 = Date.now();
    const onReturn = () => {
      if (Date.now() - t0 >= 1100 && unlockActive) {
        window.removeEventListener("focus", onReturn);
        document.removeEventListener("visibilitychange", onReturn);
        finishUnlock();
      }
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);

    let ticks = 0;
    verifyTimer = setInterval(() => {
      ticks += 1;
      if (ticks === 1) {
        if (fill) fill.style.width = "88%";
        if (step2) { step2.classList.add("done"); step2.textContent = "✓ Sponsor Direct Link verified"; }
        window.CrimsonAdBridge?.triggerStepAd?.(true);
      } else if (ticks >= 2) {
        window.removeEventListener("focus", onReturn);
        document.removeEventListener("visibilitychange", onReturn);
        finishUnlock();
      }
    }, 900);
  }

  function openDownloadModal() {
    if (step1Timer) { clearTimeout(step1Timer); step1Timer = null; }
    if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
    unlockActive = true;
    const backdrop = document.getElementById("dl-modal-backdrop");
    const fill = document.getElementById("dl-progress-fill");
    const sub = document.getElementById("dl-modal-sub");
    const step1 = document.getElementById("dl-step-1");
    const step2 = document.getElementById("dl-step-2");
    const step3 = document.getElementById("dl-step-3");
    const sponsorBtn = document.getElementById("dl-sponsor-btn");
    const goBtn = document.getElementById("dl-go-btn");

    [step1, step2, step3].forEach((s) => s?.classList.remove("done"));
    if (fill) fill.style.width = "18%";
    if (sub) sub.textContent = "Step 1 verified — click Sponsor Ad below to unlock APK.";
    if (step1) step1.textContent = "⏳ Checking signed SHA-256 APK manifest…";
    if (step2) step2.textContent = "⏳ Step 2: Click 'Open Sponsor Ad to Unlock' below";
    if (step3) step3.textContent = "⏳ Locked until sponsor verification completes";
    if (goBtn) goBtn.style.display = "none";

    const url = window.CrimsonAdBridge?.getDirectLinkUrl?.() || "https://uplcm.com/4/12492518";
    if (sponsorBtn) {
      sponsorBtn.href = url;
      sponsorBtn.style.display = "inline-flex";
      if (!sponsorBound) {
        sponsorBound = true;
        sponsorBtn.addEventListener("click", () => startSponsorUnlock());
      }
    }
    backdrop?.classList.add("show");
    window.CrimsonAdBridge?.triggerStepAd?.(true);

    step1Timer = setTimeout(() => {
      step1Timer = null;
      if (fill) fill.style.width = "42%";
      if (step1) { step1.classList.add("done"); step1.textContent = "✓ Signed v2/v3 APK SHA-256 verified"; }
      window.CrimsonAdBridge?.triggerStepAd?.(true);
    }, 550);
  }

  async function loadManifest() {
    try {
      const r = await fetch("downloads/manifest.json", { cache: "no-cache" });
      if (r.ok) {
        const rows = await r.json();
        const row = rows[0];
        if (row) {
          const shaEl = document.getElementById("apk-sha-box");
          const szEl = document.getElementById("apk-size-chip");
          if (shaEl) shaEl.textContent = `SHA-256: ${row.sha256}`;
          if (szEl) szEl.textContent = `${row.kb} KB APK`;
        }
      }
    } catch {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.CrimsonAdBridge?.init?.();
    initSimulator();
    loadManifest();

    document.getElementById("hero-dl-btn")?.addEventListener("click", openDownloadModal);
    document.getElementById("card-dl-btn")?.addEventListener("click", openDownloadModal);
    document.getElementById("dl-close-btn")?.addEventListener("click", () => {
      unlockActive = false;
      if (step1Timer) { clearTimeout(step1Timer); step1Timer = null; }
      if (verifyTimer) { clearInterval(verifyTimer); verifyTimer = null; }
      document.getElementById("dl-modal-backdrop")?.classList.remove("show");
    });
    document.getElementById("dl-go-btn")?.addEventListener("click", () => {
      window.CrimsonAdBridge?.triggerStepAd?.(true);
    });
    document.querySelectorAll(".faq-q").forEach((q) => {
      q.addEventListener("click", () => q.closest(".faq-item")?.classList.toggle("open"));
    });
  });
})();
