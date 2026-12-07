(function () {
  let dismissedForSession = false;
  let lastUrl = window.location.href;

  function getPerkConfig(hostname) {
    let perkInfo = {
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
    };

    if (hostname.includes("spotify")) {
      perkInfo = {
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
      };
    } else if (hostname.includes("youtube")) {
      perkInfo = {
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
      };
    } else if (hostname.includes("github")) {
      perkInfo = {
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
      };
    } else if (hostname.includes("notion")) {
      perkInfo = {
        brand: "Notion Education Plus",
        offer: "Free Plus Plan & Unlimited Blocks",
        savings: "₹8,000/yr",
        proof: "Official College Email",
        url: "https://www.notion.so/product/notion-for-education",
        steps: [
          "1. Click 'Claim Student Offer' to open Notion Education.",
          "2. Sign in with your official university email address.",
          "3. Upgrade workspace under Settings → Upgrade."
        ],
        theme: {
          bg: "#121212",
          surface: "#1d1d1d",
          secondaryBtn: "#292929",
          border: "#e5e5e5",
          accentStart: "#38bdf8",
          accentEnd: "#d4d4d4",
          accentText: "#111111",
          highlight: "#ffffff",
          divider: "#333333"
        }
      };
    } else if (hostname.includes("figma")) {
      perkInfo = {
        brand: "Figma Education Plan",
        offer: "Free Professional Plan for Students",
        savings: "₹10,000/yr",
        proof: "Student Status + College Details",
        url: "https://www.figma.com/education/",
        steps: [
          "1. Click 'Claim Student Offer' to open Figma Education.",
          "2. Fill in your school name, graduation year & role.",
          "3. Get verified for free student access."
        ],
        theme: {
          bg: "#120d1a",
          surface: "#1e162c",
          secondaryBtn: "#2a1f3d",
          border: "#a259ff",
          accentStart: "#b67aff",
          accentEnd: "#7c3aed",
          accentText: "#ffffff",
          highlight: "#c496ff",
          divider: "#382952"
        }
      };
    } else if (hostname.includes("goindigo")) {
      perkInfo = {
        brand: "IndiGo Student Fare",
        offer: "Up to 10% Off Base Fare + 10kg Extra Baggage",
        savings: "₹2,500/trip",
        proof: "Physical College ID Card at Check-In",
        url: "https://www.goindigo.in/add-on-services/student-discount.html",
        steps: [
          "1. Click 'Claim Student Offer' to view IndiGo student fare rules.",
          "2. Select 'Student' passenger type before searching flights.",
          "3. Carry your physical college ID card to the airport."
        ],
        theme: {
          bg: "#091124",
          surface: "#101e3d",
          secondaryBtn: "#172b57",
          border: "#3b82f6",
          accentStart: "#60a5fa",
          accentEnd: "#1d4ed8",
          accentText: "#061026",
          highlight: "#60a5fa",
          divider: "#233c73"
        }
      };
    } else if (hostname.includes("airindia")) {
      perkInfo = {
        brand: "Air India Student Offer",
        offer: "Up to 10% Off Base Fare + 10kg Extra Baggage",
        savings: "₹2,500/trip",
        proof: "Student ID Verification + ID at Check-In",
        url: "https://www.airindia.com/in/en/book/exclusive-deals/student-flight-offer.html",
        steps: [
          "1. Click 'Claim Student Offer' to open Air India's student page.",
          "2. Select Student fare during booking & complete verification.",
          "3. Show your physical college ID at check-in."
        ],
        theme: {
          bg: "#17090e",
          surface: "#291019",
          secondaryBtn: "#3b1724",
          border: "#e11d48",
          accentStart: "#f43f5e",
          accentEnd: "#be123c",
          accentText: "#ffffff",
          highlight: "#fb7185",
          divider: "#4f1f30"
        }
      };
    } else if (hostname.includes("samsung") || hostname.includes("apple")) {
      const isApple = hostname.includes("apple");
      perkInfo = {
        brand: isApple ? "Apple Education Store" : "Samsung Student Store",
        offer: isApple
          ? "Education Savings on Mac & iPad + Offers"
          : "Special Student Discounts & Offers",
        savings: "₹5,000+/yr",
        proof: "College ID / Student Verification",
        url: isApple
          ? "https://www.apple.com/in-edu/store"
          : "https://www.samsung.com/in/offer/online/samsung-student-store/",
        steps: [
          "1. Click 'Claim Student Offer' to go to the Student Store.",
          "2. Complete student verification before adding to cart.",
          "3. Apply eligible student pricing at checkout."
        ],
        theme: isApple
          ? {
              bg: "#111113",
              surface: "#1c1c20",
              secondaryBtn: "#27272c",
              border: "#a1a1aa",
              accentStart: "#f4f4f5",
              accentEnd: "#a1a1aa",
              accentText: "#111111",
              highlight: "#e4e4e7",
              divider: "#323238"
            }
          : {
              bg: "#081224",
              surface: "#0f203d",
              secondaryBtn: "#162d54",
              border: "#38bdf8",
              accentStart: "#38bdf8",
              accentEnd: "#0284c7",
              accentText: "#041224",
              highlight: "#7dd3fc",
              divider: "#1e3d70"
            }
      };
    }

    return perkInfo;
  }

  function renderBanner() {
    if (dismissedForSession) return;
    if (document.getElementById("perq-floating-banner")) return;

    const perkInfo = getPerkConfig(window.location.hostname);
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
          <button id="perq-close-btn" style="background:none; border:none; color:#a1a1aa; font-size:16px; cursor:pointer;">✕</button>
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
          ">Claim Student Offer →</a>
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
    document.getElementById("perq-close-btn").onclick = () => {
      dismissedForSession = true;
      banner.remove();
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
