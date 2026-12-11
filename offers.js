/* AdBlueMedia offer feed -> quest buttons
 * feed.php sends Access-Control-Allow-Origin: * so plain fetch works in the browser.
 */
(function () {
  "use strict";

  const CFG = {
    userId: 780011,
    apiKey: "fdddf31f8614d85007956a8a91c6c333",
    endpoint: "https://d3r33tlb373kwk.cloudfront.net/public/offers/feed.php",
    ttl: 5 * 60 * 1000,
    limit: 10
  };

  const cache = new Map();
  const seen = new Set(loadSeen());

  function loadSeen() {
    try {
      return JSON.parse(sessionStorage.getItem("abm_seen") || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveSeen() {
    try {
      sessionStorage.setItem("abm_seen", JSON.stringify([...seen]));
    } catch (_) {}
  }

  function decodeEntities(value) {
    if (!value) return "";
    const ta = document.createElement("textarea");
    ta.innerHTML = value;
    return ta.value.replace(/\s+/g, " ").trim();
  }

  function isLive(offer) {
    return Boolean(offer && offer.url && (offer.anchor || offer.name));
  }

  function byPayout(a, b) {
    return (parseFloat(b.payout) || 0) - (parseFloat(a.payout) || 0);
  }

  async function fetchOffers(s1, s2, force) {
    const key = `${s1 || ""}|${s2 || ""}`;
    const hit = cache.get(key);
    if (!force && hit && Date.now() - hit.at < CFG.ttl) {
      return hit.offers;
    }

    const url = new URL(CFG.endpoint);
    url.searchParams.set("user_id", CFG.userId);
    url.searchParams.set("api_key", CFG.apiKey);
    url.searchParams.set("s1", s1 || "");
    url.searchParams.set("s2", s2 || "");

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) throw new Error("feed HTTP " + res.status);

    const json = await res.json();
    if (!Array.isArray(json)) throw new Error("feed payload is not an array");

    const offers = json.filter(isLive).sort(byPayout).slice(0, CFG.limit);
    cache.set(key, { at: Date.now(), offers });
    return offers;
  }

  function impression(offer) {
    if (!offer.impression_url || seen.has(offer.id)) return;
    seen.add(offer.id);
    saveSeen();
    const img = new Image(1, 1);
    img.referrerPolicy = "no-referrer-when-downgrade";
    img.src = offer.impression_url;
  }

  function questButton(offer) {
    const a = document.createElement("a");
    a.className = "quest-btn";
    a.href = offer.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = decodeEntities(offer.anchor || offer.conversion || offer.name);
    a.addEventListener("click", () => impression(offer));
    return a;
  }

  function skeleton(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const bar = document.createElement("div");
      bar.className = "quest-skeleton";
      frag.appendChild(bar);
    }
    return frag;
  }

  function empty(container, text) {
    container.innerHTML = "";
    const p = document.createElement("p");
    p.className = "quest-empty";
    p.textContent = text || "No quests available right now. Tap refresh and try again.";
    container.appendChild(p);
  }

  async function mount(container, opts) {
    const options = opts || {};
    container.innerHTML = "";
    container.appendChild(skeleton(4));

    let offers;
    try {
      offers = await fetchOffers(options.s1, options.s2, options.force);
    } catch (err) {
      console.warn("[AdBlueMedia] feed failed:", err && err.message);
      empty(container, "Quests could not be loaded. Tap refresh to retry.");
      return;
    }

    if (!offers.length) {
      empty(container);
      return;
    }

    container.innerHTML = "";
    offers.forEach((offer) => {
      container.appendChild(questButton(offer));
      impression(offer);
    });
  }

  window.AdBlueMedia = { fetchOffers, mount, config: CFG };
})();
