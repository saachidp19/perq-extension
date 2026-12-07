(function () {
  const REMOTE_CONFIG_URL = "https://saachidp19.github.io/perq-extension/perks.json";
  const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days cooldown after 2 dismissals
  let dismissedForSession = false;
  let lastUrl = window.location.href;

  const FALLBACK_CONFIG = {
    default: {
      brand: "Student Perk Detected",
      offer: "Check eligible student pricing & verify status",
      savings: "₹1,200/yr",
      proof: "College ID Card Photo",
      url: "https://www.myunidays.com/IN/en-IN",
      steps: [
        "1. Have a clear photo of your dated college ID card ready.",
        "2. Enter your full name as printed on your ID card.",
        "3. Upload proof to unlock student pricing."
      ],
      theme: {
        bg: "#0c0e12",
        surface: "#151921",
        secondaryBtn: "#1c222d",
        border: "#38bdf8",
        accentStart: "#38bdf8",
        accentEnd: "#0284c7",
        accentText: "#06101c",
        highlight: "#38bdf8",
        divider: "#263042"
      }
    },
    sites: [
      {
        match: "spotify",
        brand: "Spotify Premium Student",
        offer: "Premium for ₹69/month (50% Off)",
        savings: "₹720/yr",
        proof: "College ID Card / Fee Receipt (SheerID)",
        url: "https://www.spotify.com/in-en/student/",
        steps: [
          "1. Click 'Claim Student Offer' to open Spotify's student page.",
          "2. Select your college in SheerID & upload your dated ID or fee receipt.",
          "3. Complete checkout at ₹69/month."
        ],
        theme: {
          bg: "#0b140e",
          surface: "#132419",
          secondaryBtn: "#1a3323",
          border: "#1db954",
          accentStart: "#1ed760",
          accentEnd: "#169c46",
          accentText: "#07120a",
          highlight: "#1ed760",
          divider: "#23422e"
        }
      },
      {
        match: "youtube",
        brand: "YouTube Premium Student",
        offer: "Ad-free YouTube + Music at ₹89/month",
        savings: "₹720/yr",
        proof: "Dated College ID Card (SheerID)",
        url: "https://www.youtube.com/premium/student",
        steps: [
          "1. Click 'Claim Student Offer' to go straight to YT Student.",
          "2. Verify via SheerID using your college ID card photo.",
          "3. Activate student billing (re-verified yearly)."
        ],
        theme: {
          bg: "#140909",
          surface: "#241010",
          secondaryBtn: "#331616",
          border: "#ff0033",
          accentStart: "#ff2e4c",
          accentEnd: "#cc0022",
          accentText: "#ffffff",
          highlight: "#ff4d67",
          divider: "#451c1c"
        }
      },
      {
        match: "github",
        brand: "GitHub Student Developer Pack",
        offer: "Free GitHub Pro, Copilot + Cloud Credits",
        savings: "₹18,000/yr",
        proof: "College ID Card Photo or College Email",
        url: "https://education.github.com/pack",
        steps: [
          "1. Click 'Claim Student Offer' to open GitHub Education.",
          "2. Upload front & back photo of your dated college ID card.",
          "3. Wait for approval badge to unlock free tools."
        ],
        theme: {
          bg: "#0d1117",
          surface: "#161b22",
          secondaryBtn: "#21262d",
          border: "#58a6ff",
          accentStart: "#79c0ff",
          accentEnd: "#1f6feb",
          accentText: "#061021",
          highlight: "#79c0ff",
          divider: "#30363d"
        }
      }
    ]
  };

  function getSiteKey(hostname) {
    return hostname.replace(/^www\./, "").split(".").slice(-2).join(".");
  }

  function getSiteState(siteKey) {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(["perqSitePrefs"], (res) => {
          const prefs = res.perqSitePrefs || {};
          resolve(prefs[siteKey] || { claimed: false, dismissCount: 0, snoozeUntil: 0 });
        });
      } else {
        resolve({ claimed: false, dismissCount: 0, snoozeUntil: 0 });
      }
    });
  }

  function saveSiteState(siteKey, patch) {
    return new Promise((resolve) => {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(["perqSitePrefs"], (res) => {
          const prefs = res.perqSitePrefs || {};
          prefs[siteKey] = { ...(prefs[siteKey] || {}), ...patch };
          chrome.storage.local.set({ perqSitePrefs: prefs }, resolve);
        });
      } else {
        resolve();
      }
    });
  }

  function isAlreadySubscribedPage(hostname) {
    const bodyText = (document.body?.innerText || "").slice(0, 4000).toLowerCase();
    if (hostname.includes("youtube")) {
      // YouTube shows "Premium" logo/badge or "Manage membership" when user already has YT Premium
      if (document.querySelector("ytd-topbar-logo-renderer[is-premium]")) return true;
      if (bodyText.includes("manage membership") || bodyText.includes("student membership active")) return true;
    }
    if (hostname.includes("spotify")) {
      if (bodyText.includes("premium student") && bodyText.includes("your plan")) return true;
    }
    return false;
  }

  async function loadConfig() {
    try {
      const response = await fetch(`${REMOTE_CONFIG_URL}?t=${Math.floor(Date.now() / 60000)}`, {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Failed to fetch remote config");
      const remoteData = await response.json();
      if (remoteData && Array.isArray(remoteData.sites)) {
        return remoteData;
      }
    } catch (e) {
      // Fall back to bundled rules when offline
    }
    return FALLBACK_CONFIG;
  }

  function resolvePerk(config, hostname) {
    const matched = config.sites.find((site) => hostname.includes(site.match));
    return matched || config.default || FALLBACK_CONFIG.default;
  }

  async function renderBanner() {
    if (dismissedForSession) return;
    if (document.getElementById("perq-floating-banner")) return;

    const hostname = window.location.hostname;
    const siteKey = getSiteKey(hostname);
    const state = await getSiteState(siteKey);

    // 1. Skip if user already marked this perk as claimed/owned
    if (state.claimed) return;

    // 2. Skip if snoozed after repeated dismissals
    if (state.snoozeUntil && Date.now() < state.snoozeUntil) return;

    // 3. Skip if page DOM indicates active subscription
    if (isAlreadySubscribedPage(hostname)) return;

    const config = await loadConfig();
    if (dismissedForSession || document.getElementById("perq-floating-banner")) return;

    const perkInfo = resolvePerk(config, hostname);
    const t = perkInfo.theme;
    const banner = document.createElement("div");
    banner.id = "perq-floating-banner";
    banner.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        width: 335px;
        background: ${t.bg};
        color: #ffffff;
        border: 1px solid ${t.border};
        border-radius: 16px;
        padding: 16px;
        box-shadow: 0 18px 40px rgba(0,0,0,0.5);
        font-family: 'Inter', -apple-system, sans-serif;
        z-index: 2147483647;
        animation: perqSlideIn 0.35s ease-out;
      ">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="background:linear-gradient(135deg,${t.accentStart},${t.accentEnd}); color:${t.accentText}; font-weight:800; font-size:11px; padding:3px 9px; border-radius:999px; letter-spacing:0.5px;">PERQ • DETECTED</span>
          <button id="perq-close-btn" title="Dismiss" style="background:none; border:none; color:#a1a1aa; font-size:16px; cursor:pointer;">✕</button>
        </div>
        <div style="font-size:15px; font-weight:700; margin-bottom:4px;">${perkInfo.brand}</div>
        <div style="font-size:13px; color:#d4d4d8; margin-bottom:10px;">${perkInfo.offer}</div>
        <div style="background:${t.surface}; border-radius:10px; padding:8px 10px; font-size:11.5px; color:#e4e4e7; margin-bottom:12px;">
          <div><strong>Est. Savings:</strong> <span style="color:${t.highlight};">${perkInfo.savings}</span></div>
          <div style="margin-top:3px;"><strong>Proof Needed:</strong> ${perkInfo.proof}</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="perq-steps-btn" style="
            flex:1;
            background:${t.secondaryBtn};
            color:#fff;
            border:none;
            border-radius:10px;
            padding:9px 10px;
            font-size:12px;
            font-weight:600;
            cursor:pointer;
          ">How to Verify</button>
          <a id="perq-claim-link" href="${perkInfo.url}" target="_blank" rel="noopener noreferrer" style="
            flex:1.2;
            display:block;
            text-align:center;
            text-decoration:none;
            background:linear-gradient(135deg,${t.accentStart},${t.accentEnd});
            color:${t.accentText};
            border-radius:10px;
            padding:9px 10px;
            font-size:12px;
            font-weight:800;
          ">Claim Student Offer →</a>
        </div>
        <div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;">
          <button id="perq-already-btn" style="
            background:none;
            border:none;
            padding:0;
            color:#a1a1aa;
            font-size:11px;
            text-decoration:underline;
            cursor:pointer;
          ">Already have this subscription</button>
          <span style="font-size:10.5px; color:#71717a;">Won't ask again</span>
        </div>
        <div id="perq-steps-box" style="
          display:none;
          margin-top:10px;
          padding-top:10px;
          border-top:1px dashed ${t.divider};
          font-size:11.5px;
          line-height:1.5;
          color:#e4e4e7;
        ">
          ${perkInfo.steps.join("<br/>")}
        </div>
      </div>
      <style>
        @keyframes perqSlideIn {
          from { opacity: 0; transform: translateY(-14px); }
          to { opacity: 1; transform: translateY(0); }
        }
      </style>
    `;

    document.body.appendChild(banner);

    document.getElementById("perq-close-btn").onclick = async () => {
      dismissedForSession = true;
      banner.remove();
      const nextCount = (state.dismissCount || 0) + 1;
      await saveSiteState(siteKey, {
        dismissCount: nextCount,
        snoozeUntil: nextCount >= 2 ? Date.now() + COOLDOWN_MS : 0
      });
    };

    document.getElementById("perq-already-btn").onclick = async () => {
      dismissedForSession = true;
      banner.remove();
      await saveSiteState(siteKey, { claimed: true });
    };

    document.getElementById("perq-steps-btn").onclick = () => {
      const box = document.getElementById("perq-steps-box");
      box.style.display = box.style.display === "block" ? "none" : "block";
    };
  }

  renderBanner();

  setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      const existing = document.getElementById("perq-floating-banner");
      if (existing) existing.remove();
      renderBanner();
    }
  }, 1500);
})();
