(function () {
  const REMOTE_CONFIG_URL = "https://saachidp19.github.io/perq-extension/perks.json";
  const CLAIM_GRACE_MS = 15 * 60 * 1000; // 15 mins grace window while completing signup
  let lastUrl = window.location.href;

  const FALLBACK_CONFIG = {
    categories: [
      {
        id: "video",
        label: "Streaming",
        matches: ["youtube", "primevideo", "netflix", "hotstar", "jiocinema"],
        theme: { bg: "#121011", surface: "#1b1718", accent: "#ef4444", accentText: "#ffffff" },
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
        theme: { bg: "#0f1411", surface: "#17201a", accent: "#22c55e", accentText: "#07130b" },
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
        theme: { bg: "#101318", surface: "#181d26", accent: "#38bdf8", accentText: "#07121c" },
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
      },
      {
        id: "lifestyle",
        label: "Tech & Lifestyle",
        matches: ["apple", "samsung", "myunidays", "studentbeans", "lenovo"],
        theme: { bg: "#111317", surface: "#191c22", accent: "#a5b4fc", accentText: "#0b0d17" },
        offers: [
          {
            match: "apple",
            brand: "Apple Education Store India",
            price: "Up to 10% off",
            savings: "Save ₹10,000+",
            proof: "UNiDAYS student verification",
            url: "https://www.apple.com/in-edu/store",
            steps: [
              "1. Visit the Apple Education Store India.",
              "2. Verify student status via UNiDAYS.",
              "3. Shop Mac and iPad at student pricing."
            ]
          },
          {
            match: "samsung",
            brand: "Samsung Student Advantage",
            price: "Up to 30% off",
            savings: "Save ₹8,000+",
            proof: "College Email or Student ID",
            url: "https://www.samsung.com/in/multistore/corporate/prelogin/",
            steps: [
              "1. Open Samsung Student Advantage portal.",
              "2. Sign in with your college email or upload ID.",
              "3. Unlock student pricing on Galaxy devices."
            ]
          },
          {
            match: "myunidays",
            brand: "UNiDAYS Campus Perks",
            price: "Free membership",
            savings: "Save ₹5,000+/yr",
            proof: "College Email or Dated ID Card",
            url: "https://www.myunidays.com/IN/en-IN",
            steps: [
              "1. Create a free UNiDAYS account.",
              "2. Verify your university enrollment.",
              "3. Browse tech, fashion, and lifestyle codes."
            ]
          }
        ]
      }
    ]
  };

  function ensureFontLoaded() {
    if (!document.head || document.getElementById("perq-space-grotesk-font")) return;
    const link = document.createElement("link");
    link.id = "perq-space-grotesk-font";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }

  function getSiteKey(hostname) {
    return hostname.replace(/^www\./, "").split(".").slice(-2).join(".");
  }

  function isCheckoutOrClaimPage(url) {
    const u = url.toLowerCase();
    return (
      u.includes("/premium/student") ||
      u.includes("/student") ||
      u.includes("sheerid") ||
      u.includes("education.github.com") ||
      u.includes("in-edu/store") ||
      u.includes("checkout") ||
      u.includes("billing")
    );
  }

  function detectActiveSubscription(hostname) {
    const h = hostname.toLowerCase();
    const pageText = (document.body?.innerText || "").slice(0, 5000).toLowerCase();

    if (h.includes("youtube")) {
      if (document.querySelector("ytd-topbar-logo-renderer[is-premium]")) return true;
      if (pageText.includes("manage membership") || pageText.includes("student membership")) return true;
    }
    if (h.includes("spotify")) {
      if (pageText.includes("premium student") && pageText.includes("your plan")) return true;
    }
    if (h.includes("github")) {
      if (document.querySelector('span.Label--purple, [data-target="user-profile-frame.proBadge"]')) return true;
    }
    return false;
  }

  function getSiteState(siteKey) {
    return new Promise((resolve) => {
      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(["perqSitePrefs"], (res) => {
            const prefs = (res && res.perqSitePrefs) || {};
            resolve(prefs[siteKey] || { claimed: false, pendingCheck: false, claimClickedAt: 0 });
          });
        } else {
          resolve({ claimed: false, pendingCheck: false, claimClickedAt: 0 });
        }
      } catch (e) {
        resolve({ claimed: false, pendingCheck: false, claimClickedAt: 0 });
      }
    });
  }

  function saveSiteState(siteKey, patch) {
    return new Promise((resolve) => {
      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(["perqSitePrefs"], (res) => {
            const prefs = (res && res.perqSitePrefs) || {};
            prefs[siteKey] = { ...(prefs[siteKey] || {}), ...patch };
            chrome.storage.local.set({ perqSitePrefs: prefs }, resolve);
          });
        } else {
          resolve();
        }
      } catch (e) {
        resolve();
      }
    });
  }

  async function loadConfig() {
    try {
      const response = await fetch(`${REMOTE_CONFIG_URL}?t=${Math.floor(Date.now() / 60000)}`, {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Fetch failed");
      const remoteData = await response.json();
      if (
        remoteData &&
        Array.isArray(remoteData.categories) &&
        remoteData.categories.length > 0 &&
        Array.isArray(remoteData.categories[0].offers)
      ) {
        return remoteData;
      }
    } catch (e) {
      // Fallback to local config
    }
    return FALLBACK_CONFIG;
  }

  function resolveCategory(config, hostname) {
    const categories = config.categories || FALLBACK_CONFIG.categories;
    const matchedCat =
      categories.find((cat) => Array.isArray(cat.matches) && cat.matches.some((m) => hostname.includes(m))) ||
      categories[0];

    const primaryIndex = Math.max(
      0,
      matchedCat.offers.findIndex((o) => hostname.includes(o.match))
    );

    return { category: matchedCat, activeIndex: primaryIndex };
  }

  async function renderBanner() {
    if (!document.body) return;
    if (document.getElementById("perq-floating-banner")) return;

    const currentUrl = window.location.href;
    const hostname = window.location.hostname;
    const siteKey = getSiteKey(hostname);

    // 1. Never clutter the student signup / SheerID / checkout page itself
    if (isCheckoutOrClaimPage(currentUrl)) return;

    const state = await getSiteState(siteKey);
    if (state.claimed) return;

    // 2. Auto-detect if user now has an active student subscription
    if (detectActiveSubscription(hostname)) {
      await saveSiteState(siteKey, { claimed: true, pendingCheck: false });
      return;
    }

    // 3. If user just clicked "Claim student offer", stay hidden during their signup session
    if (state.pendingCheck && Date.now() - (state.claimClickedAt || 0) < CLAIM_GRACE_MS) {
      return;
    }

    const config = await loadConfig();
    if (!document.body || document.getElementById("perq-floating-banner")) return;

    ensureFontLoaded();

    const { category, activeIndex: primaryIndex } = resolveCategory(config, hostname);
    const primaryOffer = category.offers[primaryIndex];
    const similarOffers = category.offers.filter((_, idx) => idx !== primaryIndex);

    let selectedOffer = primaryOffer;
    let showSteps = false;
    let showAlternatives = false;
    let isMinimized = false;
    let isFollowUpMode = Boolean(state.pendingCheck);

    const baseTheme = category.theme || {};
    const t = {
      bg: baseTheme.bg || "#111318",
      surface: baseTheme.surface || "#181c24",
      border: "rgba(255, 255, 255, 0.11)",
      accent: baseTheme.border || baseTheme.accent || "#38bdf8",
      accentText: baseTheme.accentText || "#07121c",
      muted: "#a1a8b3",
      text: "#f4f4f6"
    };

    const banner = document.createElement("div");
    banner.id = "perq-floating-banner";
    document.body.appendChild(banner);

    function drawCard() {
      if (isMinimized) {
        banner.innerHTML = `
          <button type="button" id="perq-reopen-pill" style="
            position: fixed;
            top: 24px;
            right: 24px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: ${t.bg};
            color: ${t.text};
            border: 1px solid ${t.border};
            border-radius: 999px;
            padding: 9px 15px;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
            font-family: 'Space Grotesk', sans-serif;
            font-size: 13px;
            cursor: pointer;
            z-index: 2147483647;
          ">
            <span style="width:8px; height:8px; border-radius:50%; background:${t.accent};"></span>
            <span style="font-weight:700; letter-spacing:-0.02em;">Perq</span>
            <span style="font-weight:700; color:${t.accent};">${primaryOffer.savings || ""}</span>
          </button>
        `;
        document.getElementById("perq-reopen-pill").onclick = () => {
          isMinimized = false;
          drawCard();
        };
        return;
      }

      // Follow-up check-in card on subsequent visits after clicking Claim
      if (isFollowUpMode) {
        banner.innerHTML = `
          <div style="
            position: fixed;
            top: 24px;
            right: 24px;
            width: 372px;
            max-width: calc(100vw - 32px);
            background: ${t.bg};
            color: ${t.text};
            border: 1px solid ${t.border};
            border-radius: 16px;
            padding: 22px;
            box-shadow: 0 20px 44px rgba(0, 0, 0, 0.55);
            font-family: 'Space Grotesk', sans-serif;
            font-weight: 400;
            z-index: 2147483647;
            box-sizing: border-box;
          ">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-weight:700; font-size:16px; letter-spacing:-0.02em; color:${t.text};">Perq</span>
                <span style="font-weight:400; font-size:13px; color:${t.muted};">· Quick check-in</span>
              </div>
              <button type="button" id="perq-close-btn" aria-label="Minimize" style="
                background:none;
                border:none;
                color:${t.muted};
                font-size:20px;
                line-height:1;
                padding:2px 6px;
                cursor:pointer;
              ">×</button>
            </div>

            <div style="font-weight:500; font-size:17px; line-height:1.35; color:${t.text}; margin-bottom:6px;">
              Did you get ${primaryOffer.brand}?
            </div>

            <div style="font-size:13.5px; color:${t.muted}; line-height:1.5; margin-bottom:18px;">
              If your student plan is active, we'll hide this alert permanently.
            </div>

            <div style="display:flex; gap:10px;">
              <button type="button" id="perq-got-it-btn" style="
                flex: 1;
                background: ${t.accent};
                color: ${t.accentText};
                border: none;
                border-radius: 10px;
                padding: 11px 14px;
                font-family: 'Space Grotesk', sans-serif;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
              ">Yes, got it</button>

              <button type="button" id="perq-not-yet-btn" style="
                flex: 1;
                background: ${t.surface};
                color: ${t.text};
                border: 1px solid ${t.border};
                border-radius: 10px;
                padding: 11px 14px;
                font-family: 'Space Grotesk', sans-serif;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
              ">Not yet</button>
            </div>
          </div>
        `;

        document.getElementById("perq-close-btn").onclick = () => {
          isMinimized = true;
          drawCard();
        };

        document.getElementById("perq-got-it-btn").onclick = async () => {
          banner.remove();
          await saveSiteState(siteKey, { claimed: true, pendingCheck: false });
        };

        document.getElementById("perq-not-yet-btn").onclick = async () => {
          isFollowUpMode = false;
          await saveSiteState(siteKey, { pendingCheck: false, claimClickedAt: 0 });
          drawCard();
        };
        return;
      }

      const priceLabel = selectedOffer.price || selectedOffer.offer || "Student discount";
      const savingsLabel = selectedOffer.savings || "Student savings";

      const altListHtml = similarOffers
        .map((item, idx) => {
          const active = item.brand === selectedOffer.brand;
          return `
            <button type="button" data-sim-idx="${idx}" class="perq-alt-row" style="
              width: 100%;
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
              padding: 11px 13px;
              border-radius: 10px;
              border: 1px solid ${active ? t.accent : "rgba(255,255,255,0.08)"};
              background: ${active ? t.surface : "transparent"};
              color: ${t.text};
              font-family: 'Space Grotesk', sans-serif;
              font-size: 13.5px;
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

      const stepsList = Array.isArray(selectedOffer.steps) ? selectedOffer.steps : [];

      banner.innerHTML = `
        <div style="
          position: fixed;
          top: 24px;
          right: 24px;
          width: 372px;
          max-width: calc(100vw - 32px);
          background: ${t.bg};
          color: ${t.text};
          border: 1px solid ${t.border};
          border-radius: 16px;
          padding: 22px;
          box-shadow: 0 20px 44px rgba(0, 0, 0, 0.55);
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 400;
          z-index: 2147483647;
          box-sizing: border-box;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-weight:700; font-size:16px; letter-spacing:-0.02em; color:${t.text};">Perq</span>
              <span style="font-weight:400; font-size:13px; color:${t.muted};">· ${category.label}</span>
            </div>
            <button type="button" id="perq-close-btn" aria-label="Minimize" title="Minimize" style="
              background:none;
              border:none;
              color:${t.muted};
              font-size:20px;
              line-height:1;
              padding:2px 6px;
              cursor:pointer;
            ">×</button>
          </div>

          <div style="font-weight:500; font-size:18px; line-height:1.35; color:${t.text}; margin-bottom:6px;">
            ${selectedOffer.brand}
          </div>

          <div style="font-size:14.5px; font-weight:400; color:${t.muted}; margin-bottom:18px;">
            ${priceLabel} · <strong style="font-weight:700; color:${t.text};">${savingsLabel}</strong>
          </div>

          <a id="perq-claim-link" href="${selectedOffer.url}" target="_blank" rel="noopener noreferrer" style="
            display:block;
            width:100%;
            box-sizing:border-box;
            text-align:center;
            text-decoration:none;
            background:${t.accent};
            color:${t.accentText};
            border-radius:11px;
            padding:13px 16px;
            font-family:'Space Grotesk', sans-serif;
            font-size:15px;
            font-weight:500;
            margin-bottom:14px;
          ">Claim student offer</a>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <button type="button" id="perq-toggle-steps" style="
              background:none;
              border:none;
              padding:2px 0;
              color:${t.muted};
              font-family:'Space Grotesk', sans-serif;
              font-size:13px;
              font-weight:400;
              cursor:pointer;
            ">${showSteps ? "Hide steps" : "How to verify"}</button>

            ${similarOffers.length > 0 ? `
              <button type="button" id="perq-toggle-alts" style="
                background:none;
                border:none;
                padding:2px 0;
                color:${t.muted};
                font-family:'Space Grotesk', sans-serif;
                font-size:13px;
                font-weight:400;
                cursor:pointer;
              ">${showAlternatives ? "Back to main" : `Similar (${similarOffers.length})`}</button>
            ` : ""}

            <button type="button" id="perq-already-btn" style="
              background:none;
              border:none;
              padding:2px 0;
              color:${t.muted};
              font-family:'Space Grotesk', sans-serif;
              font-size:13px;
              font-weight:400;
              cursor:pointer;
            ">Already have it</button>
          </div>

          ${showSteps ? `
            <div style="
              margin-top:15px;
              padding-top:15px;
              border-top:1px solid ${t.border};
              font-size:13.5px;
              line-height:1.6;
              color:${t.text};
            ">
              <div style="font-weight:600; font-size:13px; margin-bottom:8px; color:${t.text};">
                Proof: <span style="font-weight:400; color:${t.muted};">${selectedOffer.proof || "College ID"}</span>
              </div>
              <div style="color:${t.muted}; font-weight:400;">
                ${stepsList.join("<br/>")}
              </div>
            </div>
          ` : ""}

          ${showAlternatives ? `
            <div style="
              margin-top:15px;
              padding-top:15px;
              border-top:1px solid ${t.border};
            ">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <span style="font-weight:600; font-size:13px; color:${t.text};">Other ${category.label} options</span>
                <button type="button" id="perq-reset-main" style="
                  background:none;
                  border:none;
                  padding:0;
                  font-family:'Space Grotesk', sans-serif;
                  font-size:12.5px;
                  color:${t.accent};
                  cursor:pointer;
                ">Reset to ${primaryOffer.brand.split(" ")[0]}</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${altListHtml}
              </div>
            </div>
          ` : ""}
        </div>
      `;

      // Hide immediately when Claim is clicked & mark pending check for future visits
      document.getElementById("perq-claim-link").onclick = async () => {
        banner.remove();
        await saveSiteState(siteKey, {
          pendingCheck: true,
          claimClickedAt: Date.now()
        });
      };

      banner.querySelectorAll(".perq-alt-row").forEach((btn) => {
        btn.onclick = () => {
          const picked = similarOffers[Number(btn.getAttribute("data-sim-idx"))];
          if (picked) {
            selectedOffer = picked;
            drawCard();
          }
        };
      });

      const resetBtn = document.getElementById("perq-reset-main");
      if (resetBtn) {
        resetBtn.onclick = () => {
          selectedOffer = primaryOffer;
          drawCard();
        };
      }

      document.getElementById("perq-close-btn").onclick = () => {
        isMinimized = true;
        drawCard();
      };

      document.getElementById("perq-toggle-steps").onclick = () => {
        showSteps = !showSteps;
        if (showSteps) showAlternatives = false;
        drawCard();
      };

      const altsBtn = document.getElementById("perq-toggle-alts");
      if (altsBtn) {
        altsBtn.onclick = () => {
          showAlternatives = !showAlternatives;
          if (showAlternatives) showSteps = false;
          drawCard();
        };
      }

      document.getElementById("perq-already-btn").onclick = async () => {
        banner.remove();
        await saveSiteState(siteKey, { claimed: true, pendingCheck: false });
      };
    }

    drawCard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderBanner);
  } else {
    renderBanner();
  }

  setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      const existing = document.getElementById("perq-floating-banner");
      if (existing) existing.remove();
      renderBanner();
    }
  }, 1500);
})();
