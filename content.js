(function () {
  const REMOTE_CONFIG_URL = "https://saachidp19.github.io/perq-extension/perks.json";
  const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
  let dismissedForSession = false;
  let lastUrl = window.location.href;

  const FALLBACK_CONFIG = {
    categories: [
      {
        id: "video",
        label: "Streaming & Video Perks",
        matches: ["youtube", "primevideo", "netflix"],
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
        },
        offers: [
          {
            match: "youtube",
            brand: "YouTube Premium Student",
            offer: "Ad-free YouTube + YT Music at ₹89/mo",
            savings: "₹720/yr",
            proof: "Dated College ID Card (SheerID)",
            url: "https://www.youtube.com/premium/student",
            steps: [
              "1. Open YouTube Student & click Try It Free.",
              "2. Verify via SheerID with your dated college ID.",
              "3. Activate ₹89/month student billing."
            ]
          },
          {
            match: "primevideo",
            brand: "Prime Youth Offer (18–24)",
            offer: "50% Cashback on Prime Video & Shopping",
            savings: "₹750/yr",
            proof: "Age Verification (18–24 ID)",
            url: "https://www.amazon.in/amazonprime",
            steps: [
              "1. Join Prime & open Youth Offer page.",
              "2. Upload ID + selfie to verify age 18–24.",
              "3. Receive 50% cashback."
            ]
          },
          {
            match: "apple",
            brand: "Apple Music + Free Apple TV+",
            offer: "₹59/mo Music + complimentary Apple TV+",
            savings: "₹1,600/yr",
            proof: "UNiDAYS Student Verification",
            url: "https://music.apple.com/in/browse",
            steps: [
              "1. Choose Student Plan in Apple Music.",
              "2. Verify student status via UNiDAYS.",
              "3. Unlock Apple TV+ for free."
            ]
          }
        ]
      },
      {
        id: "music",
        label: "Music & Audio Perks",
        matches: ["spotify", "jiosaavn", "gaana"],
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
        },
        offers: [
          {
            match: "spotify",
            brand: "Spotify Premium Student",
            offer: "Premium for ₹69/month (50% Off)",
            savings: "₹720/yr",
            proof: "College ID Card / Fee Receipt (SheerID)",
            url: "https://www.spotify.com/in-en/student/",
            steps: [
              "1. Open Spotify Student page.",
              "2. Verify college enrollment in SheerID.",
              "3. Activate ₹69/month student plan."
            ]
          },
          {
            match: "apple",
            brand: "Apple Music Student (+ TV+)",
            offer: "₹59/mo + Free Apple TV+ included",
            savings: "₹1,600/yr",
            proof: "UNiDAYS Student Portal",
            url: "https://www.myunidays.com/IN/en-IN",
            steps: [
              "1. Verify student email/ID on UNiDAYS.",
              "2. Select Student subscription in Apple Music.",
              "3. Enjoy Apple Music + Apple TV+ bundle."
            ]
          },
          {
            match: "youtube",
            brand: "YouTube Music + YT Premium",
            offer: "Ad-free Music & Videos at ₹89/mo",
            savings: "₹720/yr",
            proof: "Dated College ID Card (SheerID)",
            url: "https://www.youtube.com/premium/student",
            steps: [
              "1. Open YouTube Student membership page.",
              "2. Upload dated college ID via SheerID.",
              "3. Activate ₹89/month student billing."
            ]
          }
        ]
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
      if (remoteData && Array.isArray(remoteData.categories)) {
        return remoteData;
      }
    } catch (e) {
      // Fall back to bundled rules offline
    }
    return FALLBACK_CONFIG;
  }

  function resolveCategory(config, hostname) {
    const categories = config.categories || FALLBACK_CONFIG.categories;
    const matchedCat =
      categories.find((cat) => cat.matches.some((m) => hostname.includes(m))) || categories[0];

    const primaryIndex = Math.max(
      0,
      matchedCat.offers.findIndex((o) => hostname.includes(o.match))
    );

    return { category: matchedCat, activeIndex: primaryIndex };
  }

  async function renderBanner() {
    if (dismissedForSession) return;
    if (document.getElementById("perq-floating-banner")) return;

    const hostname = window.location.hostname;
    const siteKey = getSiteKey(hostname);
    const state = await getSiteState(siteKey);

    if (state.claimed) return;
    if (state.snoozeUntil && Date.now() < state.snoozeUntil) return;
    if (isAlreadySubscribedPage(hostname)) return;

    const config = await loadConfig();
    if (dismissedForSession || document.getElementById("perq-floating-banner")) return;

    const { category, activeIndex: initialIndex } = resolveCategory(config, hostname);
    let currentIndex = initialIndex;
    const t = category.theme;

    const banner = document.createElement("div");
    banner.id = "perq-floating-banner";
    document.body.appendChild(banner);

    function drawCard() {
      const perkInfo = category.offers[currentIndex];
      const chipsHtml = category.offers
        .map((item, idx) => {
          const isSelected = idx === currentIndex;
          const shortName = item.brand.split(" ")[0];
          return `
            <button data-offer-idx="${idx}" class="perq-alt-chip" style="
              background: ${isSelected ? t.accentStart : t.secondaryBtn};
              color: ${isSelected ? t.accentText : "#e4e4e7"};
              border: 1px solid ${isSelected ? t.accentStart : t.divider};
              border-radius: 999px;
              padding: 4px 10px;
              font-size: 11px;
              font-weight: 700;
              cursor: pointer;
              white-space: nowrap;
            ">${shortName}</button>
          `;
        })
        .join("");

      banner.innerHTML = `
        <div style="
          position: fixed;
          top: 20px;
          right: 20px;
          width: 350px;
          background: ${t.bg};
          color: #ffffff;
          border: 1px solid ${t.border};
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 18px 40px rgba(0,0,0,0.55);
          font-family: 'Inter', -apple-system, sans-serif;
          z-index: 2147483647;
          animation: perqSlideIn 0.3s ease-out;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="background:linear-gradient(135deg,${t.accentStart},${t.accentEnd}); color:${t.accentText}; font-weight:800; font-size:10.5px; padding:3px 9px; border-radius:999px; letter-spacing:0.4px; text-transform:uppercase;">${category.label}</span>
            <button id="perq-close-btn" title="Dismiss" style="background:none; border:none; color:#a1a1aa; font-size:16px; cursor:pointer;">✕</button>
          </div>

          <div style="font-size:15.5px; font-weight:700; margin-bottom:4px;">${perkInfo.brand}</div>
          <div style="font-size:13px; color:#d4d4d8; margin-bottom:10px;">${perkInfo.offer}</div>

          <div style="background:${t.surface}; border-radius:10px; padding:8px 10px; font-size:11.5px; color:#e4e4e7; margin-bottom:10px;">
            <div><strong>Est. Savings:</strong> <span style="color:${t.highlight};">${perkInfo.savings}</span></div>
            <div style="margin-top:3px;"><strong>Proof Needed:</strong> ${perkInfo.proof}</div>
          </div>

          <div style="margin-bottom:11px;">
            <div style="font-size:10.5px; color:#a1a1aa; margin-bottom:5px; font-weight:600;">Compare similar student perks (${category.offers.length}):</div>
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
              ${chipsHtml}
            </div>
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
            <a href="${perkInfo.url}" target="_blank" rel="noopener noreferrer" style="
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
            ">Claim Offer →</a>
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
            ">Already have these perks</button>
            <span style="font-size:10.5px; color:#71717a;">Mute for this site</span>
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

      banner.querySelectorAll(".perq-alt-chip").forEach((chip) => {
        chip.onclick = () => {
          currentIndex = Number(chip.getAttribute("data-offer-idx"));
          drawCard();
        };
      });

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

    drawCard();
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
