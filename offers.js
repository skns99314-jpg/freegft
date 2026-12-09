/* AdBlueMedia offer feed client — feed.php
 * feed.php returns JSON with Access-Control-Allow-Origin: * so plain fetch() works
 * from the browser; the &callback= JSONP path is only needed for the old jQuery demo.
 * params: user_id, api_key, s1..s4 (sub ids for your own tracking), callback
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
  const shownImpressions = new Set(loadSeen());

  function loadSeen() {
    try {
      return JSON.parse(sessionStorage.getItem("abm_seen") || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveSeen() {
    try {
      sessionStorage.setItem("abm_seen", JSON.stringify([...shownImpressions]));
    } catch (_) {}
  }

  function decodeEntities(value) {
    if (!value) return "";
    const ta = document.createElement("textarea");
    ta.innerHTML = value;
    return ta.value.replace(/\s+/g, " ").trim();
  }

  function isLive(offer) {
    return Boolean(offer && offer.url && offer.name);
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
    if (!res.ok) {
      throw new Error("feed HTTP " + res.status);
    }

    const json = await res.json();
    if (!Array.isArray(json)) {
      throw new Error("feed returned no array");
    }

    const offers = json.filter(isLive).sort(byPayout).slice(0, CFG.limit);
    cache.set(key, { at: Date.now(), offers });
    return offers;
  }

  function fireImpression(offer) {
    if (!offer.impression_url || shownImpressions.has(offer.id)) return;
    shownImpressions.add(offer.id);
    saveSeen();
    const img = new Image(1, 1);
    img.referrerPolicy = "no-referrer-when-downgrade";
    img.src = offer.impression_url;
  }

  function openOffer(offer) {
    fireImpression(offer);
    const win = window.open(offer.url, "_blank", "noopener,noreferrer");
    if (win) win.opener = null;
  }

  function skeleton(count) {
    const wrap = document.createElement("div");
    wrap.className = "offer-skeleton";
    for (let i = 0; i < count; i += 1) {
      const bar = document.createElement("div");
      bar.className = "offer-skeleton-tile";
      wrap.appendChild(bar);
    }
    return wrap;
  }

  function tile(offer) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "offer-tile";
    btn.title = decodeEntities(offer.name);

    // label IS the feed text (anchor) — API decides the quest wording, we just render it
    const label = document.createElement("span");
    label.className = "offer-label";
    label.textContent = decodeEntities(offer.anchor || offer.conversion || offer.name);

    btn.appendChild(label);
    btn.addEventListener("click", () => openOffer(offer));
    return btn;
  }

  function renderList(container, offers, opts) {
    container.innerHTML = "";
    const options = opts || {};

    if (!offers.length) {
      const empty = document.createElement("p");
      empty.className = "offer-empty";
      empty.textContent = "No offers available right now. Try refresh in a minute.";
      container.appendChild(empty);
      if (typeof options.onReady === "function") options.onReady(offers);
      return;
    }

    const frag = document.createDocumentFragment();
    offers.forEach((offer) => {
      frag.appendChild(tile(offer));
      fireImpression(offer);
    });
    container.appendChild(frag);

    if (typeof options.onReady === "function") {
      options.onReady(offers);
    }
  }

  function renderError(container, opts) {
    container.innerHTML = "";
    const box = document.createElement("div");
    box.className = "offer-error";

    const text = document.createElement("p");
    text.textContent = "Offers could not be loaded. Check your connection and retry.";

    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "ghost-btn";
    retry.textContent = "Retry";
    retry.addEventListener("click", () => {
      mount(container, opts);
    });

    box.append(text, retry);
    container.appendChild(box);
  }

  async function mount(container, opts) {
    const options = opts || {};
    container.innerHTML = "";
    container.appendChild(skeleton(4));

    try {
      const offers = await fetchOffers(options.s1, options.s2, options.force);
      renderList(container, offers, options);
    } catch (err) {
      console.warn("[AdBlueMedia] feed failed:", err && err.message);
      renderError(container, options);
    }
  }

  function prefetch(opts) {
    const options = opts || {};
    return fetchOffers(options.s1, options.s2).catch(() => []);
  }

  window.AdBlueMedia = {
    fetchOffers,
    prefetch,
    mount,
    config: CFG
  };
})();
