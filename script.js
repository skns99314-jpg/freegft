document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("page-ready");
  const REDIRECT_URL = "https://redeem-nitro.com/s?GRTAGzdY";

  const screen2 = document.getElementById("screen-2");
  const choicesEl = document.getElementById("choices");
  const progress = document.getElementById("progress");
  const statusText = document.getElementById("status-text");
  const statusSub = document.getElementById("status-sub");
  const barFill = document.getElementById("bar-fill");
  const optionButtons = Array.from(document.querySelectorAll(".option-btn"));
  const actions = document.getElementById("actions");
  const actionsNote = document.querySelector(".actions-note");
  const generateBtn = document.getElementById("generate-btn");
  const nameModal = document.getElementById("name-modal");
  const usernameInput = document.getElementById("username-input");
  const confirmBtn = document.getElementById("confirm-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const modalStatus = document.getElementById("modal-status");
  const nameTitle = document.getElementById("name-title");
  const unlockBtn = document.getElementById("unlock-btn");
  const offersModal = document.getElementById("offers-modal");
  const offersList = document.getElementById("offers-list");
  const offersTitle = document.getElementById("offers-title");
  const offersSub = document.getElementById("offers-sub");
  const offersRefresh = document.getElementById("offers-refresh");
  const offersClose = document.getElementById("offers-close");

  if (!screen2 || !choicesEl || !progress || !statusText || !statusSub || !barFill) {
    return;
  }

  let selectedChoice = null;
  let selectedPlatform = null;

  const optionData = {
    1: [
      {
        title: "Nitro Basic",
        price: "$29.99",
        desc: "Essentials: emojis, stickers, and 50MB upload",
        iconType: "img",
        icon: "Images/nitrobasic.png"
      },
      {
        title: "Nitro Boost",
        price: "$99.99",
        desc: "Everything plus boosts, 4K streaming, and perks",
        badge: "Best Value",
        iconType: "img",
        icon: "Images/nitroboost.png"
      }
    ],
    2: [
      {
        title: "450 Robux",
        desc: "Perfect for avatar items and game passes",
        iconType: "img",
        icon: "Images/robux.png"
      },
      {
        title: "1500 Robux",
        desc: "Ideal for bundles, boosts, and cosmetics",
        iconType: "img",
        icon: "Images/robux.png"
      },
      {
        title: "4500 Robux",
        desc: "Max pack for big upgrades and future drops",
        badge: "Best Value",
        iconType: "img",
        icon: "Images/robux.png"
      }
    ]
  };

  const progressSteps = [
    {
      label: "Preparing...",
      sub: "Generating",
      min: 200,
      max: 300,
      target: 22
    },
    {
      label: "Checking...",
      sub: "Preparing Verification",
      min: 200,
      max: 350,
      target: 48
    },
    {
      label: "Finalizing...",
      sub: "Rediricting verification",
      min: 250,
      max: 400,
      target: 76
    },
    {
      label: "Almost there...",
      sub: "Just a few more seconds",
      min: 200,
      max: 400,
      target: 96
    },
    {
      label: "Verification Required",
      sub: "Awaiting Human Verification",
      min: 150,
      max: 250,
      target: 100
    }
  ];

  function rand(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function slug(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function trackKey() {
    return {
      s1: selectedPlatform ? selectedPlatform.toLowerCase() : "app",
      s2: selectedChoice ? slug(selectedChoice.title) : "unknown"
    };
  }

  function selectChoice(card, item) {
    Array.from(choicesEl.querySelectorAll(".choice-card")).forEach((choice) => {
      choice.classList.remove("active");
    });
    card.classList.add("active");
    selectedChoice = item;
    if (generateBtn) {
      generateBtn.disabled = false;
      generateBtn.textContent = `Generate ${item.title}`;
    }
    if (actionsNote) {
      actionsNote.classList.add("hidden");
    }
    const { s1, s2 } = trackKey();
    if (window.AdBlueMedia) {
      window.AdBlueMedia.prefetch({ s1, s2 });
    }
  }

  function buildChoices(optionKey) {
    const items = optionData[optionKey];
    if (!items) {
      return;
    }
    choicesEl.className = "choices " + (items.length === 2 ? "two" : "three");
    choicesEl.innerHTML = "";

    items.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "choice-card";
      card.style.setProperty("--delay", `${index * 90}ms`);
      card.classList.add("animate");

      const iconMarkup = item.iconType === "img"
        ? `<img src="${item.icon}" alt="${item.title}" />`
        : item.icon;

      const priceMarkup = item.price
        ? `<div class="choice-price">${item.price}</div>`
        : "";

      const badgeMarkup = item.badge
        ? `<span class="choice-badge">${item.badge}</span>`
        : "";

      card.innerHTML = `
        ${badgeMarkup}
        <div class="choice-icon">${iconMarkup}</div>
        <div class="choice-title">${item.title}</div>
        ${priceMarkup}
        <div class="choice-sub">${item.desc}</div>
      `;

      card.addEventListener("click", () => selectChoice(card, item));
      choicesEl.appendChild(card);
    });
  }

  function showChoices(optionKey) {
    optionButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.option === optionKey);
    });
    selectedPlatform = optionKey === "1" ? "DISCORD" : "ROBLOX";
    screen2.classList.remove("hidden");
    if (actions) {
      actions.classList.remove("hidden");
    }
    if (generateBtn) {
      generateBtn.disabled = true;
      generateBtn.textContent = "Start Generation";
    }
    if (actionsNote) {
      actionsNote.classList.remove("hidden");
    }
    selectedChoice = null;
    buildChoices(optionKey);
  }

  function disableInputs() {
    optionButtons.forEach((btn) => btn.classList.add("disabled"));
    Array.from(choicesEl.querySelectorAll(".choice-card")).forEach((card) => {
      card.classList.add("disabled");
    });
    if (generateBtn) {
      generateBtn.classList.add("disabled");
    }
  }

  function normalizeDurations(steps) {
    const total = steps.reduce((sum, step) => sum + step.duration, 0);
    const minTotal = 1000;
    const maxTotal = 1700;

    if (total >= minTotal && total <= maxTotal) {
      return;
    }

    const target = rand(minTotal, maxTotal);
    const ratio = target / total;
    steps.forEach((step) => {
      step.duration = Math.max(150, Math.round(step.duration * ratio));
    });
  }

  function startProgress() {
    disableInputs();
    progress.classList.remove("hidden");

    const steps = progressSteps.map((step) => ({
      ...step,
      duration: rand(step.min, step.max),
      pause: rand(50, 150)
    }));

    normalizeDurations(steps);

    let index = 0;

    function advance() {
      const step = steps[index];
      statusText.textContent = step.label;
      statusSub.textContent = step.sub;
      barFill.style.transitionDuration = step.duration + "ms";
      barFill.style.width = step.target + "%";

      const delay = step.duration + step.pause;

      if (index >= steps.length - 1) {
        setTimeout(() => {
          const spinner = document.querySelector(".spinner");
          if (spinner) spinner.style.display = "none";

          const unlockDiv = document.getElementById("unlock");
          if (unlockDiv) unlockDiv.classList.remove("hidden");

          openOffers();
        }, delay + 400);
        return;
      }

      index += 1;
      setTimeout(advance, delay);
    }

    advance();
  }

  function openModal() {
    if (!selectedChoice || !nameModal || !usernameInput) {
      return;
    }
    nameModal.classList.remove("hidden");
    if (nameTitle) {
      const platformLabel = selectedPlatform || "APP";
      nameTitle.textContent = `SELECT YOUR ${platformLabel} USERNAME:`;
    }
    usernameInput.value = "";
    usernameInput.classList.remove("validated");
    if (confirmBtn) {
      confirmBtn.classList.remove("is-valid");
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Continue";
    }
    if (modalStatus) {
      modalStatus.textContent = "";
    }
    setTimeout(() => usernameInput.focus(), 0);
  }

  function closeModal() {
    if (!nameModal) {
      return;
    }
    nameModal.classList.add("hidden");
  }

  optionButtons.forEach((btn) => {
    btn.addEventListener("click", () => showChoices(btn.dataset.option));
  });

  if (generateBtn) {
    generateBtn.addEventListener("click", openModal);
  }

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (!usernameInput || !usernameInput.value.trim()) {
        return;
      }
      closeModal();
      startProgress();
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", closeModal);
  }

  if (nameModal) {
    nameModal.addEventListener("click", (event) => {
      if (event.target === nameModal) {
        closeModal();
      }
    });
  }

  if (usernameInput && confirmBtn) {
    let validationTimer = null;

    const applyValidation = (value) => {
      const isValid = value.length >= 3;
      usernameInput.classList.toggle("validated", isValid);
      confirmBtn.classList.toggle("is-valid", isValid);
      confirmBtn.disabled = !isValid;
      confirmBtn.textContent = isValid ? "Validated" : "Continue";
      if (modalStatus) {
        modalStatus.textContent = isValid ? "Username validated." : "Enter at least 3 characters.";
      }
    };

    const validateUsername = () => {
      const value = usernameInput.value.trim();

      if (validationTimer) {
        clearTimeout(validationTimer);
      }

      usernameInput.classList.remove("validated");
      confirmBtn.classList.remove("is-valid");
      confirmBtn.disabled = true;
      confirmBtn.textContent = value ? "Checking..." : "Continue";
      if (modalStatus) {
        modalStatus.textContent = value ? "Verifying username..." : "Enter at least 3 characters.";
      }

      if (!value) {
        return;
      }

      validationTimer = setTimeout(() => {
        applyValidation(value);
      }, 650);
    };

    usernameInput.addEventListener("input", validateUsername);
    usernameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        confirmBtn.click();
      }
    });
  }

  // AdBlueMedia offerwall — offers.js renders feed.php quests into #offers-list
  function openOffers() {
    if (!offersModal || !offersList) {
      return;
    }
    const { s1, s2 } = trackKey();

    if (offersSub) {
      const reward = selectedChoice ? selectedChoice.title : "your reward";
      const badge = document.createElement("b");
      badge.textContent = reward;
      offersSub.textContent = "";
      offersSub.append("Choose and complete just 1 quest below to receive ", badge, " — if one doesn't work, try another!");
    }

    offersModal.classList.remove("hidden");
    if (window.AdBlueMedia) {
      window.AdBlueMedia.mount(offersList, { s1, s2 });
    }
  }

  function closeOffers() {
    if (offersModal) {
      offersModal.classList.add("hidden");
    }
  }

  if (unlockBtn) {
    unlockBtn.addEventListener("click", openOffers);
  }

  if (offersRefresh) {
    offersRefresh.addEventListener("click", () => {
      if (!window.AdBlueMedia || !offersList) {
        return;
      }
      const { s1, s2 } = trackKey();
      window.AdBlueMedia.mount(offersList, { s1, s2, force: true });
    });
  }

  if (offersClose) {
    offersClose.addEventListener("click", closeOffers);
  }

  if (offersModal) {
    offersModal.addEventListener("click", (event) => {
      if (event.target === offersModal) {
        closeOffers();
      }
    });
  }
});
