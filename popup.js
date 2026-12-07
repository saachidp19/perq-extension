const FEATURED = [
  {
    brand: "YouTube Premium Student",
    meta: "₹89/mo · College ID (SheerID)",
    savings: "Save ₹720/yr",
    url: "https://www.youtube.com/premium/student"
  },
  {
    brand: "Spotify Premium Student",
    meta: "₹69/mo · College ID / Receipt",
    savings: "Save ₹720/yr",
    url: "https://www.spotify.com/in-en/student/"
  },
  {
    brand: "GitHub Student Pack",
    meta: "Free · College ID / Email",
    savings: "Save ₹18,000/yr",
    url: "https://education.github.com/pack"
  },
  {
    brand: "Apple Education Store",
    meta: "Up to 10% off · UNiDAYS",
    savings: "Save ₹10,000+",
    url: "https://www.apple.com/in-edu/store"
  }
];

const listEl = document.getElementById("perk-list");
listEl.innerHTML = FEATURED.map(
  (p) => `
    <a class="item" href="${p.url}" target="_blank" rel="noopener noreferrer">
      <div>
        <div class="item-title">${p.brand}</div>
        <div class="item-sub">${p.meta}</div>
      </div>
      <div class="item-save">${p.savings}</div>
    </a>
  `
).join("");

const statusEl = document.getElementById("muted-status");
const resetBtn = document.getElementById("reset-muted-btn");

function updateMutedCount() {
  if (!chrome?.storage?.local) return;
  chrome.storage.local.get(["perqSitePrefs"], (res) => {
    const prefs = res.perqSitePrefs || {};
    const mutedCount = Object.values(prefs).filter((v) => v && v.claimed).length;
    statusEl.textContent =
      mutedCount > 0 ? `${mutedCount} site${mutedCount > 1 ? "s" : ""} muted` : "All sites active";
  });
}

resetBtn.onclick = () => {
  if (!chrome?.storage?.local) return;
  chrome.storage.local.remove(["perqSitePrefs"], () => {
    statusEl.textContent = "Muted sites restored!";
  });
};

updateMutedCount();
