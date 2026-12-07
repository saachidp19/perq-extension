const perks = [
  {
    id: "github",
    title: "GitHub Student Developer Pack",
    cat: "tech",
    desc: "Free GitHub Pro, Copilot + $100 Azure cloud credits & domains.",
    savings: 18000,
    idCardOk: true,
    proof: "College ID Card Photo",
    steps: [
      "1. Open education.github.com/pack and sign in.",
      "2. Upload a clear front-and-back photo of your dated college ID card.",
      "3. Ensure your full name and current academic year are clearly visible."
    ]
  },
  {
    id: "spotify",
    title: "Spotify Premium Student",
    cat: "streaming",
    desc: "Full ad-free Premium at ₹69/mo (instead of ₹129/mo).",
    savings: 720,
    idCardOk: true,
    proof: "College ID Card / Fee Receipt",
    steps: [
      "1. Go to spotify.com/in-en/student and click Get Premium.",
      "2. Select your university in the SheerID verification form.",
      "3. Upload your current fee receipt or dated ID card for instant approval."
    ]
  },
  {
    id: "youtube",
    title: "YouTube Premium Student",
    cat: "streaming",
    desc: "Ad-free YouTube + YouTube Music at ₹89/mo (instead of ₹149/mo).",
    savings: 720,
    idCardOk: true,
    proof: "Dated College ID Card",
    steps: [
      "1. Visit youtube.com/premium/student.",
      "2. Complete SheerID check with your full name as printed on ID.",
      "3. Upload college ID photo; re-verify once every 12 months."
    ]
  },
  {
    id: "indigo",
    title: "IndiGo & Air India Student Fare",
    cat: "travel",
    desc: "Up to 10% off base fare + 10 kg extra check-in baggage.",
    savings: 4500,
    idCardOk: true,
    proof: "Physical College ID at Airport",
    steps: [
      "1. Choose 'Student' under passenger type before searching flights.",
      "2. Enter your College ID number during booking.",
      "3. Show your physical college ID card at the airport baggage drop."
    ]
  },
  {
    id: "notion",
    title: "Notion Education Plus",
    cat: "tech",
    desc: "Free Plus workspace, unlimited blocks & 30-day history.",
    savings: 8000,
    idCardOk: false,
    proof: "Official College Email Required",
    steps: [
      "1. Sign up on notion.so using your official university email ID.",
      "2. Go to Settings & Members → Upgrade → Get Education Plan.",
      "3. Instant activation without manual document upload."
    ]
  },
  {
    id: "campus_cafe",
    title: "Campus Brew & Print Pass",
    cat: "campus",
    desc: "15% off coffee/snacks + ₹1.5/page spiral binding near campus.",
    savings: 2400,
    idCardOk: true,
    proof: "Perq Pass + College ID",
    steps: [
      "1. Show your active Perq badge + college ID at participating campus spots.",
      "2. Valid Monday–Saturday during college hours.",
      "3. No minimum order value required."
    ]
  }
];

let unlockedIds = new Set();
let activeCat = "all";
let idOnly = false;

function render() {
  const list = document.getElementById("perk-list");
  list.innerHTML = "";

  const filtered = perks.filter(p => {
    const catMatch = activeCat === "all" || p.cat === activeCat;
    const idMatch = !idOnly || p.idCardOk;
    return catMatch && idMatch;
  });

  filtered.forEach(p => {
    const isUnlocked = unlockedIds.has(p.id);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-top">
        <div class="card-title">${p.title}</div>
        <div class="card-save">Save ₹${p.savings.toLocaleString()}/yr</div>
      </div>
      <div class="card-desc">${p.desc}</div>
      <div class="proof-tag">${p.idCardOk ? "✅" : "📧"} ${p.proof}</div>
      <div class="actions">
        <button class="btn btn-guide" data-guide="${p.id}">3-Step Approval Guide</button>
        <button class="btn btn-claim ${isUnlocked ? "unlocked" : ""}" data-claim="${p.id}">
          ${isUnlocked ? "Unlocked ✓" : "Mark Unlocked"}
        </button>
      </div>
      <div class="checklist" id="guide-${p.id}">
        ${p.steps.join("<br/>")}
      </div>
    `;
    list.appendChild(card);
  });

  document.querySelectorAll("[data-guide]").forEach(btn => {
    btn.onclick = () => {
      const box = document.getElementById("guide-" + btn.dataset.guide);
      box.style.display = box.style.display === "block" ? "none" : "block";
    };
  });

  document.querySelectorAll("[data-claim]").forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.claim;
      if (unlockedIds.has(id)) unlockedIds.delete(id);
      else unlockedIds.add(id);
      updateTotals();
      render();
    };
  });
}

function updateTotals() {
  let total = 0;
  perks.forEach(p => {
    if (unlockedIds.has(p.id)) total += p.savings;
  });
  document.getElementById("total-savings").textContent = `₹${total.toLocaleString()} / yr`;
  document.getElementById("unlocked-count").textContent = unlockedIds.size;
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeCat = tab.dataset.cat;
    render();
  };
});

document.getElementById("id-only-toggle").onchange = e => {
  idOnly = e.target.checked;
  render();
};

render();
