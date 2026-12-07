(function () {
  const REMOTE_CONFIG_URL = "https://saachidp19.github.io/perq-extension/perks.json";
  const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
  let dismissedForSession = false;
  let lastUrl = window.location.href;

  const FALLBACK_CONFIG = {
    categories: [
      {
        id: "video",
        label: "Streaming",
        matches: ["youtube", "primevideo", "netflix", "hotstar", "jiocinema"],
        theme: {
          bg: "#121011",
          surface: "#1b1718",
          border: "rgba(255, 255, 255, 0.09)",
          accent: "#ef4444",
          accentHover: "#dc2626",
          accentText: "#ffffff",
          muted: "#a1a1aa",
          text: "#f4f4f5"
        },
        offers: [
          {
            match: "youtube",
            brand: "YouTube Premium Student",
            price: "₹89/mo",
            savings: "Save ₹720/yr",
            proof: "Dated College ID Card (SheerID)",
            url: "https://www.youtube.com/premium/student",
            steps: [
              "1. Open YouTube Student and select the student plan.",
              "2. Upload a clear photo of your dated college ID via SheerID.",
              "3. Confirm your student billing (renewed yearly)."
            ]
          },
          {
            match: "primevideo",
            brand: "Prime Youth Offer (18–24)",
            price: "50% cashback",
            savings: "Save ₹750/yr",
            proof: "ID & selfie age check (18–24)",
            url: "https://www.amazon.in/amazonprime",
            steps: [
              "1. Open the Prime Youth Offer page.",
              "2. Complete quick age verification (18–24).",
              "3. Receive eligible cashback on your membership."
            ]
          },
          {
            match: "apple",
            brand: "Apple Music + Apple TV+",
            price: "₹59/mo",
            savings: "Save ₹1,600/yr",
            proof: "UNiDAYS student verification",
            url: "https://music.apple.com/in/browse",
            steps: [
              "1. Pick the Student plan in Apple Music.",
              "2. Verify through UNiDAYS with your college details.",
              "3. Access both Apple Music and Apple TV+."
            ]
          }
        ]
      },
      {
        id: "music",
        label: "Music",
        matches: ["spotify", "jiosaavn", "gaana", "wynk", "audible"],
        theme: {
          bg: "#0f1411",
          surface: "#17201a",
          border: "rgba(255, 255, 255, 0.09)",
          accent: "#22c55e",
          accentHover: "#16a34a",
          accentText: "#07130b",
          muted: "#a1aba5",
          text: "#f3f7f4"
        },
        offers: [
          {
            match: "spotify",
            brand: "Spotify Premium Student",
            price: "₹69/mo",
            savings: "Save ₹720/yr",
            proof: "College ID Card or Fee Receipt (SheerID)",
            url: "https://www.spotify.com/in-en/student/",
            steps: [
              "1. Open Spotify's student discount page.",
              "2. Select your college in SheerID and upload your ID or fee receipt.",
              "3. Complete checkout at ₹69/month."
            ]
          },
          {
            match: "apple",
            brand: "Apple Music Student (+ TV+)",
            price: "₹59/mo",
            savings: "Save ₹1,600/yr",
            proof: "UNiDAYS student verification",
            url: "https://www.myunidays.com/IN/en-IN",
            steps: [
              "1. Verify your student status on UNiDAYS.",
              "2. Choose the Student plan in Apple Music.",
              "3. Get Apple Music with complimentary Apple TV+."
            ]
          },
          {
            match: "youtube",
            brand: "YouTube Music + YT Premium",
            price: "₹89/mo",
            savings: "Save ₹720/yr",
            proof: "Dated College ID Card (SheerID)",
            url: "https://www.youtube.com/premium/student",
            steps: [
              "1. Open YouTube Student membership.",
              "2. Verify your college ID through SheerID.",
              "3. Activate ad-free music and video at ₹89/month."
            ]
          }
        ]
      },
      {
        id: "devtools",
        label: "Study & Dev Tools",
        matches: ["github", "notion", "figma", "jetbrains", "canva"],
        theme: {
          bg: "#101318",
          surface: "#181d26",
          border: "rgba(255, 255, 255, 0.09)",
          accent: "#38bdf8",
          accentHover: "#0ea5e9",
          accentText: "#07121c",
          muted: "#9aa6b5",
          text: "#f1f5f9"
        },
        offers: [
          {
            match: "github",
            brand: "GitHub Student Developer Pack",
            price: "Free",
            savings: "Save ₹18,000/yr",
            proof: "Dated College ID Card or College Email",
            url: "https://education.github.com/pack",
            steps: [
              "1. Open GitHub Education Pack.",
              "2. Upload a clear photo of your dated college ID.",
              "3. Unlock developer tools once approved."
            ]
          },
          {
            match: "notion",
            brand: "Notion Education Plus",
            price: "Free",
            savings: "Save ₹8,000/yr",
            proof: "Official College Email",
            url: "https://www.notion.so/product/notion-for-education",
            steps: [
              "1. Sign in to Notion using your college email.",
              "2. Open Settings and go to Upgrade.",
              "3. Claim the free student workspace plan."
            ]
          },
          {
            match: "figma",
            brand: "Figma Education Plan",
            price: "Free",
            savings: "Save ₹10,000/yr",
            proof: "College name & graduation year",
            url: "https://www.figma.com/education/",
            steps: [
              "1. Open Figma Education verification.",
              "2. Enter your school details and graduation year.",
              "3. Get free student access for class projects."
            ]
          }
        ]
      }
    ]
  };

  function ensureFontLoaded() {
    if (document.getElementById("perq-space-grotesk-font")) return;
    const link = document.createElement("link");
    link.id = "perq-space-grotesk-font";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }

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
      if (remoteData && Array.isArray(remoteData.categories) && remoteData.categories.length > 0) {
        return remoteData;
      }
    } catch (e) {
      // Fall back to bundled rules when offline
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

    ensureFontLoaded();

    const { category, activeIndex: initialIndex } = resolveCategory(config, hostname);
    let currentIndex = initialIndex;
    let showSteps = false;
    let showAlternatives = false;

    const baseTheme = category.theme || {};
    const t = {
      bg: baseTheme.bg || "#111318",
      surface: baseTheme.surface || "#181c24",
      border: "rgba(255, 255, 255, 0.09)",
      accent: baseTheme.border || baseTheme.accent || "#38bdf8",
      accentText: baseTheme.accentText || "#07121c",
      muted: "#9ca3af",
      text: "#f4f4f6"
    };

    const banner = document.createElement("div");
    banner.id = "perq-floating-banner";
    document.body.appendChild(banner);

    function drawCard() {
      const offerItem = category.offers[currentIndex];
      const priceLabel = offerItem.price || offerItem.offer || "Student discount";
      const savingsLabel = offerItem.savings || "Student savings";

      const altListHtml = category.offers
        .map((item, idx) => {
          const active = idx === currentIndex;
          return `
            <button type="button" data-offer-idx="${idx}" class="perq-alt-row" style="
              width: 100%;
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 8px;
              padding: 8px 10px;
              border-radius: 8px;
              border: 1px solid ${active ? t.accent : "rgba(255,255,255,0.06)"};
              background: ${active ? t.surface : "transparent"};
              color: ${t.text};
              font-family: 'Space Grotesk', sans-serif;
              font-size: 12.5px;
              font-weight: ${active ? "500" : "400"};
              cursor: pointer;
              text-align: left;
            ">
              <span>${item.brand}</span>
              <span style="font-weight: 700; color: ${t.accent}; white-space: nowrap;">${item.savings || ""}</span>
            </button>
          `;
        })
        .join("");

      const stepsList = Array.isArray(offerItem.steps) ? offerItem.steps : [];

      banner.innerHTML = `
        <div style="
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 320px;
          background: ${t.bg};
          color: ${t.text};
          border: 1px solid ${t.border};
          border-radius: 14px;
          padding: 16px;
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 400;
          z-index: 2147483647;
          animation: perqFadeUp 0.22s ease-out;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:7px;">
              <span style="font-weight:700; font-size:14px; letter-spacing:-0.02em; color:${t.text};">Perq</span>
              <span style="font-weight:400; font-size:12px; color:${t.muted};">· ${category.label}</span>
            </div>
            <button type="button" id="perq-close-btn" aria-label="Close" style="
              background:none;
              border:none;
              color:${t.muted};
              font-size:16px;
              line-height:1;
              padding:2px 4px;
              cursor:pointer;
            ">×</button>
          </div>

          <div style="font-weight:500; font-size:15px; line-height:1.35; color:${t.text}; margin-bottom:4px;">
            ${offerItem.brand}
          </div>

          <div style="font-size:13px; font-weight:400; color:${t.muted}; margin-bottom:14px;">
            ${priceLabel} · <strong style="font-weight:700; color:${t.text};">${savingsLabel}</strong>
          </div>

          <a href="${offerItem.url}" target="_blank" rel="noopener noreferrer" style="
            display:block;
            width:100%;
            text-align:center;
            text-decoration:none;
            background:${t.accent};
            color:${t.accentText};
            border-radius:9px;
            padding:10px 14px;
            font-family:'Space Grotesk', sans-serif;
            font-size:13.5px;
            font-weight:500;
            margin-bottom:10px;
          ">Claim student offer</a>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px;">
            <button type="button" id="perq-toggle-steps" style="
              background:none;
              border:none;
              padding:0;
              color:${t.muted};
              font-family:'Space Grotesk', sans-serif;
              font-size:12px;
              font-weight:400;
              cursor:pointer;
            ">${showSteps ? "Hide steps" : "How to verify"}</button>

            <button type="button" id="perq-toggle-alts" style="
              background:none;
              border:none;
              padding:0;
              color:${t.muted};
              font-family:'Space Grotesk', sans-serif;
              font-size:12px;
              font-weight:400;
              cursor:pointer;
            ">${showAlternatives ? "Hide similar" : `Similar (\${category.offers.length})`}</button>

            <button type="button" id="perq-already-btn" style="
              background:none;
              border:none;
              padding:0;
              color:${t.muted};
              font-family:'Space Grotesk', sans-serif;
              font-size:12px;
              font-weight:400;
              cursor:pointer;
            ">Already have it</button>
          </div>

          ${showSteps ? `
            <div style="
              margin-top:12px;
              padding-top:12px;
              border-top:1px solid \${t.border};
              font-size:12.5px;
              line-height:1.55;
              color:\${t.text};
            ">
              <div style="font-weight:600; font-size:12px; margin-bottom:6px; color:\${t.text};">
                Proof: <span style="font-weight:400; color:${t.muted};">${offerItem.proof || "College ID"}</span>
              </div>
              <div style="color:\${t.muted}; font-weight:400;">
                \${stepsList.join("<br/>")}
              </div>
            </div>
          ` : ""}

          ${showAlternatives ? `
            <div style="
              margin-top:12px;
              padding-top:12px;
              border-top:1px solid \${t.border};
            ">
              <div style="font-weight:600; font-size:12px; margin-bottom:8px; color:\${t.text};">
                More in \${category.label}
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                \${altListHtml}
              </div>
            </div>
          ` : ""}
        </div>
        <style>
          @keyframes perqFadeUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        </style>
      `;

      banner.querySelectorAll(".perq-alt-row").forEach((btn) => {
        btn.onclick = () => {
          currentIndex = Number(btn.getAttribute("data-offer-idx"));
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

      document.getElementById("perq-toggle-steps").onclick = () => {
        showSteps = !showSteps;
        if (showSteps) showAlternatives = false;
        drawCard();
      };

      document.getElementById("perq-toggle-alts").onclick = () => {
        showAlternatives = !showAlternatives;
        if (showAlternatives) showSteps = false;
        drawCard();
      };

      document.getElementById("perq-already-btn").onclick = async () => {
        dismissedForSession = true;
        banner.remove();
        await saveSiteState(siteKey, { claimed: true });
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
