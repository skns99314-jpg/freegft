/* BloxGifts replica — steps, Roblox profile lookup, help, live chat, winter backdrop */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const REWARDS = {
    robux: {
      name: "6,000 Robux",
      quest: "6,000 Robux",
      kind: "roblox",
      placeholder: "Your Roblox Username..",
      confirm: "Is this your Roblox account?"
    },
    nitro: {
      name: "Nitro Boost",
      quest: "Discord Nitro",
      kind: "discord",
      placeholder: "Your Discord Username..",
      confirm: "Is this your Discord account?"
    }
  };

  const state = { slug: "", reward: "", username: "", profile: null };

  /* ---------------- help ---------------- */
  const HELP = [
    ["How do I use this?",
      "Pick a reward. Robux asks for your Roblox username so we can verify the account, Nitro asks for your Discord username. Then complete one quest from the list."],
    ["How do I receive my prize?",
      "Robux is delivered as a Roblox giftcard code to the account you confirmed. Discord Nitro is delivered as a gift link to the Discord account you entered."],
    ["What if I can't complete a quest?",
      "Turn off your AdBlocker if quest links don't open — blockers break most of them. If one quest refuses to credit, try another (you only need 1). A different device gets a different quest list."],
    ["Why do I have to do a quest?",
      "Our site is funded by our partners. Completing their quests is what pays for the rewards, so every claim you finish keeps the site running for everyone."],
    ["Can I claim more than once?",
      "Yes, as many times as you want. A quest usually only credits once per person, so rotate between them."],
    ["How long does delivery take?",
      "Most claims land within a few minutes. If the quest needs manual review it can take up to 24 hours — the chat here is full of people posting their own times."],
    ["Is this an official Roblox or Discord website?",
      "No. We are not affiliated with or sponsored by Roblox or Discord. We are players and creators running a community rewards site."]
  ];

  function buildHelp() {
    const list = $("#help-list");
    list.innerHTML = "";
    HELP.forEach(([q, a], i) => {
      const item = document.createElement("div");
      item.className = "help-item" + (i === 0 ? " open" : "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "help-q";
      btn.innerHTML = '<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>';
      btn.firstChild.textContent = q;
      btn.addEventListener("click", () => item.classList.toggle("open"));

      const body = document.createElement("div");
      body.className = "help-a";
      body.textContent = a;

      item.append(btn, body);
      list.appendChild(item);
    });
  }

  /* ---------------- live chat ---------------- */
  const CHAT = (() => {
    const COLORS = ["#0891b2", "#7c3aed", "#db2777", "#4f46e5", "#0d9488", "#c026d3", "#2563eb", "#ea580c", "#65a30d"];
    const A = ["Flux", "Gear", "Forge", "Neo", "Pro", "Moon", "Sky", "Star", "Core", "Tiger", "Quest", "Vortex", "Pixel", "Frost", "Astro", "Lunar", "Echo", "Nova", "Blaze", "Shadow", "Turbo", "Crimson", "Hyper", "Chrome", "Aero", "Iron", "Mystic", "Solar", "Rogue", "Kai", "Milo", "Zane"];
    const B = ["Frost", "Lunar", "Builder", "Falcon", "Ultra", "Nova", "ZenPlays", "RbxPlays", "StormYT", "Gaming", "Pulse", "Byte", "Wolf", "Rider", "Spark", "Arrow", "Hawk", "Knight", "Rush", "Bolt", "Vibe", "Fox", "Titan", "Slayer"];
    const TAIL = ["YT", "Plays", "Gaming", "TV", "HD", "X", "Z"];

    /* legit / trust flavoured chatter */
    const TALK = [
      "this site is actually legit",
      "legit trust site",
      "legit website fr",
      "trust site, vouch",
      "best site on here",
      "best site fr",
      "tysm",
      "tysm best claimed",
      "best claimed i've seen",
      "legit, got mine in like 2 mins",
      "can confirm it pays",
      "vouch",
      "yooo it worked",
      "site is 100% legit",
      "been claiming for months, never failed once",
      "no scam here, just did it",
      "third time claiming, still instant",
      "told my whole squad about this",
      "my brother said it was fake, proved him wrong lol",
      "proof is literally in this chat",
      "clean site ngl",
      "one quest and you're done, gg",
      "fastest delivery i've seen",
      "whoever runs this, thank you",
      "recommend to everyone",
      "goated site",
      "actually works lmao",
      "keep it up, W",
      "5 stars",
      "took 3 mins total, insane",
      "discord nitro came instantly",
      "got my 6k robux, W",
      "no weird stuff, just one quest",
      "trust it fr",
      "been here since the start, never missed",
      "best one out there",
      "finally a site that actually pays",
      "gg",
      "gg wp",
      "this",
      "real",
      "fr",
      "100%",
      "true",
      "yeah i was skeptical too",
      "skeptical at first, not anymore",
      "works on phone too",
      "my friend got his robux yesterday",
      "vouch for nitro, came in minutes",
      "robux took 90 seconds lol",
      "is this legit?",
      "yep, got mine already",
      "how long did nitro take for you?",
      "like 4 mins for me",
      "which quest is the fastest?",
      "the survey one took me 3 mins",
      "does this work on mobile?",
      "yeah i did mine on phone",
      "turn off adblock if links dont open",
      "worked after i turned adblock off",
      "second try worked for me",
      "just 1 quest, says it right there",
      "wait it actually sent?",
      "yeah the giftcard came in 2 min",
      "6000 robux is huge",
      "saving mine for a limited lol",
      "does nitro stack if i claim twice?",
      "i think it does, got 2 months",
      "ok trying now",
      "different browser fixed it for me",
      "those surveys are so random lol",
      "underrated site honestly",
      "back, got it",
      "my alt got nitro instantly too",
      "6k robux delivered, 90 seconds lol",
      "reading this chat while waiting is a mood",
      "it's like a slot machine in here",
      "picked robux instead of nitro, no regrets",
      "nitro is better value tbh",
      "robux resells higher tho",
      "if it says no surveys available just refresh",
      "hit refresh on the quest list",
      "ok got a new one",
      "what device are you on",
      "win 11 chrome, works fine",
      "took me 3 tries ngl",
      "keep trying, it drops eventually",
      "quest list just refreshed and gave me 4 more",
      "same here",
      "best rewards site i've used",
      "i've tried 5 of these, this is the only one that paid",
      "this chat alone convinced me",
      "glad i found this",
      "site deserves more attention",
      "way better than the other ones",
      "no captcha spam either, love it",
      "clean and fast, can't complain",
      "legit web site, not even joking",
      "tysm for the nitro bro",
      "best site honestly, W",
      "trusted, been here a while",
      "real site, real rewards",
      "site never missed for me",
      "nothing sketchy, it just pays",
      "whoever made this, W"
    ];

    const CLAIM = [
      "just claimed 6,000 Robux!",
      "just claimed 6,000 Robux!",
      "just claimed 6,000 Robux!",
      "just claimed Discord Nitro!",
      "just claimed 1 month of Discord Nitro!",
      "just claimed Nitro Boost!",
      "just claimed 6,000 Robux!",
      "just claimed Discord Nitro!",
      "just claimed 6,000 Robux!",
      "just claimed Nitro Boost!"
    ];

    const log = () => $("#chat-log");
    const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const chance = (p) => Math.random() < p;
    const wait = (min, max) => min + Math.random() * (max - min);

    const users = new Map();
    function userColor(name) {
      if (!users.has(name)) users.set(name, rand(COLORS));
      return users.get(name);
    }

    function makeName() {
      const base = rand(A);
      const tail = rand(B);
      const sep = chance(0.45) ? "_" : "";
      const num = chance(0.85) ? String(Math.floor(wait(1, 40)) * (chance(0.3) ? 10 : 1)) : "";
      const extra = chance(0.12) ? rand(TAIL) : "";
      return base + sep + tail + num + extra;
    }

    function push(node) {
      const box = log();
      box.appendChild(node);
      while (box.children.length > 60) box.removeChild(box.firstChild);
      box.scrollTop = box.scrollHeight;
    }

    function claimLine(name, text) {
      const el = document.createElement("div");
      el.className = "chat-line claim";
      const n = document.createElement("span");
      n.className = "name";
      n.textContent = name;
      const w = document.createElement("span");
      w.className = "body";
      w.textContent = " " + text;
      el.append(n, w);
      return el;
    }

    function talkLine(name, text) {
      const el = document.createElement("div");
      el.className = "chat-line talk";
      const n = document.createElement("span");
      n.className = "name";
      n.style.color = userColor(name);
      n.textContent = name + ": ";
      const w = document.createElement("span");
      w.className = "body";
      w.textContent = text;
      el.append(n, w);
      return el;
    }

    let count = 181;
    const countEl = () => $("#live-count");
    function setCount(next) {
      count = Math.max(148, Math.min(224, next));
      const el = countEl();
      if (el) el.textContent = count + " active";
    }

    function tick() {
      if (Math.random() < 0.58) {
        push(claimLine(makeName(), rand(CLAIM)));
        if (chance(0.22)) setTimeout(() => push(claimLine(makeName(), rand(CLAIM))), wait(240, 900));
      } else {
        push(talkLine(makeName(), rand(TALK)));
      }
      setTimeout(tick, wait(1500, 4400));
    }

    function jitter() {
      setCount(count + Math.round(wait(-5, 6)));
      setTimeout(jitter, wait(2300, 5200));
    }

    function seed() {
      for (let i = 0; i < 7; i += 1) push(claimLine(makeName(), rand(CLAIM)));
      push(talkLine(makeName(), rand(TALK)));
      push(claimLine(makeName(), rand(CLAIM)));
      push(talkLine(makeName(), rand(TALK)));
      push(claimLine(makeName(), rand(CLAIM)));
      push(talkLine(makeName(), rand(TALK)));
      push(talkLine(makeName(), rand(TALK)));
    }

    function start() {
      seed();
      setCount(181);
      setTimeout(tick, wait(1800, 3200));
      setTimeout(jitter, 2400);
    }

    return { start };
  })();

  /* ---------------- steps ---------------- */
  function showScreen(name) {
    $$(".screen").forEach((s) => s.classList.toggle("hidden", s.dataset.screen !== name));
  }

  function errorBox() {
    let el = $("#field-error");
    if (!el) {
      el = document.createElement("p");
      el.id = "field-error";
      el.className = "field-error hidden";
      $("#username-row").after(el);
    }
    return el;
  }

  function setError(text) {
    const el = errorBox();
    el.textContent = text || "";
    el.classList.toggle("hidden", !text);
  }

  function selectReward(button) {
    $$(".reward").forEach((el) => el.classList.toggle("selected", el === button));

    state.slug = button.dataset.slug;
    const conf = REWARDS[state.slug];
    state.reward = conf.quest || conf.name;

    const row = $("#username-row");
    row.classList.remove("hidden");
    $("#username").placeholder = conf.placeholder;
    $("#username").value = "";
    $("#next-btn").disabled = true;
    $("#next-btn").firstElementChild.textContent = "Next";
    setError("");
    $("#username").focus();

    if (window.AdBlueMedia && window.AdBlueMedia.fetchOffers) {
      window.AdBlueMedia.fetchOffers(state.slug, "").catch(() => {});
    }
  }

  function updateNext() {
    if (!state.slug) return;
    $("#next-btn").disabled = $("#username").value.trim().length < 3;
    setError("");
  }

  function goConfirm() {
    if (!state.slug) return;

    const value = $("#username").value.trim().replace(/_+$/, "");
    if (value.length < 3) return;

    state.username = value;
    state.profile = null;

    const conf = REWARDS[state.slug];

    /* Discord accounts have no confirm step — straight into the quest list */
    if (conf.kind === "discord") {
      goQuests();
      return;
    }

    renderConfirm(null);
    $("#confirm-sub").textContent = conf.confirm;
    showScreen("confirm");
  }

  function renderConfirm(profile) {
    const avatar = $("#avatar");
    const name = profile ? (profile.displayName || profile.name) : state.username;
    const handle = profile ? profile.name : state.username;

    avatar.classList.remove("loaded");
    avatar.style.backgroundImage = "";
    avatar.textContent = (name || "?").charAt(0).toUpperCase();

    $("#profile-name").textContent = name;
    $("#profile-handle").textContent = "@" + handle;

    const avatarUrl = (profile && profile.avatarUrl) || "assets/avatar-placeholder.png";
    const img = new Image();
    img.onload = () => {
      avatar.style.backgroundImage = 'url("' + avatarUrl + '")';
      avatar.textContent = "";
      avatar.classList.add("loaded");
    };
    img.src = avatarUrl;
  }

  function goQuests() {
    $("#quest-reward").textContent = state.reward || "";
    showScreen("quests");
    mountQuests(false);
  }

  function mountQuests(force) {
    if (!window.AdBlueMedia) return;
    window.AdBlueMedia.mount($("#quest-list"), {
      s1: state.slug || "reward",
      s2: "",
      force: Boolean(force)
    });
  }

  /* ---------------- winter backdrop ---------------- */
  function spawnStars() {
    const layer = $("#stars");
    if (!layer) return;
    const total = 110;
    for (let i = 0; i < total; i += 1) {
      const star = document.createElement("span");
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 62).toFixed(2) + "%";
      const size = (1.2 + Math.random() * 1.8).toFixed(2) + "px";
      star.style.width = size;
      star.style.height = size;
      star.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      star.style.animationDelay = (-Math.random() * 6).toFixed(2) + "s";
      star.style.animationDuration = (3.4 + Math.random() * 4).toFixed(2) + "s";
      layer.appendChild(star);
    }
  }

  function spawnSnow() {
    const layer = $("#snow");
    if (!layer) return;
    const glyphs = ["❄", "❅", "❆", "•", "·", "❄", "❅"];
    const total = 84;
    for (let i = 0; i < total; i += 1) {
      const flake = document.createElement("span");
      const depth = Math.random();
      flake.textContent = glyphs[i % glyphs.length];
      flake.style.left = (Math.random() * 102 - 1).toFixed(2) + "%";
      flake.style.fontSize = (4.5 + depth * 15).toFixed(1) + "px";
      flake.style.opacity = (0.22 + depth * 0.68).toFixed(2);
      flake.style.animationDuration = (16 - depth * 9 + Math.random() * 5).toFixed(1) + "s";
      flake.style.animationDelay = (-Math.random() * 24).toFixed(1) + "s";
      if (depth < 0.3) flake.style.filter = "blur(0.7px)";
      if (i % 2 === 0) flake.classList.add("sway-b");
      layer.appendChild(flake);
    }
  }

  /* ---------------- wire ---------------- */
  function init() {
    buildHelp();

    $$(".reward").forEach((button) => {
      button.addEventListener("click", () => selectReward(button));
    });

    $("#username").addEventListener("input", updateNext);
    $("#username").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !$("#next-btn").disabled) goConfirm();
    });
    $("#next-btn").addEventListener("click", goConfirm);

    $("#btn-no").addEventListener("click", () => {
      showScreen("reward");
      $("#username").focus();
    });
    $("#btn-yes").addEventListener("click", goQuests);

    $("#quest-refresh").addEventListener("click", () => mountQuests(true));

    spawnStars();
    spawnSnow();
    CHAT.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
