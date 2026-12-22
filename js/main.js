/**
 * SOL—VEIL — Architectural Skincare Storefront Interactions
 * Catalog rendering, live currency switcher, smoked-glass header panels,
 * edge-to-edge carousel controls, quick-view drawer, bag persistence,
 * and subtle footer ambient light tracking.
 */

const STORAGE_KEY = "solveil_bag_v1";
const CURRENCY_KEY = "solveil_currency_v1";

const CURRENCIES = {
  USD: { symbol: "$", rate: 1, freeShipping: 90 },
  EUR: { symbol: "€", rate: 0.92, freeShipping: 85 },
  GBP: { symbol: "£", rate: 0.79, freeShipping: 75 },
};

const CATALOG = [
  {
    id: "solar-silk-fluid",
    name: "Solar Silk Fluid SPF 40",
    priceUSD: 58,
    badge: "New",
    metaRight: "3 Finishes",
    volume: "50 ML / 1.7 FL OZ",
    image: "assets/images/product-solar-fluid.jpg",
    ctaLabel: "Choose Finish",
    description:
      "A weightless mineral-peptide daily sunscreen fluid engineered to melt cleanly into skin without white cast, leaving an airy satin-glass luminescence.",
    keyActives: "14% Non-Nano Zinc Oxide, Ectoin, Red Algae",
    texture: "Featherlight serum-milk",
    variants: [
      { label: "Sheer Light", swatch: "#F7EFE6" },
      { label: "Warm Veil", swatch: "#E5CBB0" },
      { label: "Amber Glow", swatch: "#C29B76" },
    ],
  },
  {
    id: "lumen-reserve-oil",
    name: "Lumen Reserve Face Oil",
    priceUSD: 74,
    badge: "Award-Winning",
    metaRight: "30 ML",
    volume: "30 ML / 1.0 FL OZ",
    image: "assets/images/product-lumen-oil.jpg",
    ctaLabel: "Add to Bag",
    description:
      "Cold-pressed Nordic sea buckthorn, camellia seed, and plant squalane suspended in a fast-absorbing lipid concentrate for immediate radiance.",
    keyActives: "Cold-Pressed Sea Buckthorn, 40% Squalane, Bisabolol",
    texture: "Dry luminous elixir",
    variants: [{ label: "30 ML Standard", swatch: "#E6CB7A" }],
  },
  {
    id: "cloud-ceramide-balm",
    name: "Cloud Ceramide Balm",
    priceUSD: 62,
    badge: "Bestseller",
    metaRight: "50 ML",
    volume: "50 ML / 1.7 FL OZ",
    image: "assets/images/product-cloud-balm.jpg",
    ctaLabel: "Add to Bag",
    description:
      "A whipped porcelain-smooth barrier cream formulated at a clinical 3:1:1 ceramide ratio to quiet redness and seal hydration through the night.",
    keyActives: "Ceramide NP/AP/EOP, Centella Asiatica, Oat Lipids",
    texture: "Cushioned matte-velvet balm",
    variants: [{ label: "50 ML Vessel", swatch: "#F2EFE9" }],
  },
  {
    id: "pearl-amino-cleanser",
    name: "Pearl Amino Cleanser",
    priceUSD: 44,
    badge: "",
    metaRight: "150 ML",
    volume: "150 ML / 5.0 FL OZ",
    image: "assets/images/product-pearl-cleanser.jpg",
    ctaLabel: "Add to Bag",
    description:
      "pH 5.2 oat amino gel that dissolves mineral SPF and city particulates while leaving the skin barrier calm, supple, and hydrated.",
    keyActives: "Oat Amino Acids, White Tea Ferment, Panthenol",
    texture: "Low-foam pearlescent gel",
    variants: [{ label: "150 ML Pump", swatch: "#EBE9E4" }],
  },
  {
    id: "glass-dew-mist",
    name: "Glass Dew Essence Mist",
    priceUSD: 48,
    badge: "New",
    metaRight: "100 ML",
    volume: "100 ML / 3.4 FL OZ",
    image: "assets/images/product-dew-mist.jpg",
    ctaLabel: "Add to Bag",
    description:
      "Micro-atomized birch sap and polyglutamic essence mist designed to prep damp skin between steps or refresh luminosity throughout the day.",
    keyActives: "Nordic Birch Sap, Polyglutamic Acid, Niacinamide 3%",
    texture: "Ultra-fine cloud mist",
    variants: [{ label: "100 ML Atomizer", swatch: "#EFECE7" }],
  },
];

const state = {
  currency: loadCurrency(),
  bag: loadBag(),
  activeQuickViewId: null,
  activeVariant: null,
};

function loadCurrency() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return saved && CURRENCIES[saved] ? saved : "USD";
  } catch {
    return "USD";
  }
}

function saveCurrency() {
  try {
    localStorage.setItem(CURRENCY_KEY, state.currency);
  } catch {
    // Ignore storage errors
  }
}

function loadBag() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
  } catch {
    // Ignore storage errors
  }
}

function formatPrice(priceUSD) {
  const config = CURRENCIES[state.currency] || CURRENCIES.USD;
  const converted = Math.round(priceUSD * config.rate);
  return `${config.symbol}${converted}`;
}

function findProduct(id) {
  return CATALOG.find((item) => item.id === id);
}

/* Collection Rendering & Carousel Controls
   -------------------------------------------------------------------------- */

function renderCollection() {
  const track = document.getElementById("collection-track");
  if (!track) return;

  track.innerHTML = CATALOG.map(
    (product) => `
      <article class="product-tile" data-product-id="${product.id}">
        <div class="product-tile__media quickview-trigger" data-product-id="${product.id}" role="button" tabindex="0" aria-label="View ${product.name}">
          ${product.badge ? `<span class="product-tile__badge ui-label">${product.badge}</span>` : ""}
          <img
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
            width="900"
            height="1200"
          />
          <button
            type="button"
            class="product-tile__mobile-add"
            data-mobile-add="${product.id}"
            aria-label="Add ${product.name} to bag"
          >+</button>
        </div>

        <div class="product-tile__info-wrap">
          <div class="product-tile__slide">
            <div class="product-tile__meta quickview-trigger" data-product-id="${product.id}">
              <h3 class="ui-label">${product.name}</h3>
              <div class="product-tile__row">
                <span class="ui-label">${formatPrice(product.priceUSD)}</span>
                <span class="ui-label product-tile__sub">${product.metaRight}</span>
              </div>
            </div>

            <button
              type="button"
              class="product-tile__cta ui-label"
              data-card-cta="${product.id}"
            >
              ${product.ctaLabel}
            </button>
          </div>
        </div>
      </article>
    `
  ).join("");
}

function initCarousel() {
  const viewport = document.getElementById("carousel-viewport");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  if (!viewport || !prevBtn || !nextBtn) return;

  const updateButtons = () => {
    const maxScroll = viewport.scrollWidth - viewport.clientWidth - 4;
    prevBtn.disabled = viewport.scrollLeft <= 4;
    nextBtn.disabled = viewport.scrollLeft >= maxScroll;
  };

  const getStepWidth = () => {
    const firstTile = viewport.querySelector(".product-tile");
    return firstTile ? firstTile.getBoundingClientRect().width : viewport.clientWidth / 3;
  };

  prevBtn.addEventListener("click", () => {
    viewport.scrollBy({ left: -getStepWidth(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    viewport.scrollBy({ left: getStepWidth(), behavior: "smooth" });
  });

  viewport.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);
  requestAnimationFrame(updateButtons);
}

/* Expanding Smoked-Glass Header Panels (Shop All, Search, Mobile Menu)
   -------------------------------------------------------------------------- */

function initHeaderPanels() {
  const header = document.getElementById("site-header");
  const shopToggle = document.getElementById("shop-all-toggle");
  const searchToggle = document.getElementById("search-toggle");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const shopPanel = document.getElementById("shop-panel");
  const searchPanel = document.getElementById("search-panel");
  const mobilePanel = document.getElementById("mobile-menu-panel");
  const searchInput = document.getElementById("header-search-input");
  const searchCloseBtn = document.getElementById("search-close-btn");
  const searchResults = document.getElementById("search-results");

  if (!header) return;

  const panels = [
    { toggle: shopToggle, panel: shopPanel },
    { toggle: searchToggle, panel: searchPanel },
    { toggle: mobileToggle, panel: mobilePanel },
  ];

  const closeAllPanels = () => {
    panels.forEach(({ toggle, panel }) => {
      if (panel) {
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
      }
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    header.classList.remove("is-expanded");
  };

  const togglePanel = (targetPanel, targetToggle) => {
    if (!targetPanel) return;
    const isCurrentlyOpen = targetPanel.classList.contains("is-open");
    closeAllPanels();

    if (!isCurrentlyOpen) {
      targetPanel.classList.add("is-open");
      targetPanel.setAttribute("aria-hidden", "false");
      targetToggle?.setAttribute("aria-expanded", "true");
      header.classList.add("is-expanded");

      if (targetPanel === searchPanel && searchInput) {
        window.setTimeout(() => searchInput.focus(), 140);
      }
    }
  };

  shopToggle?.addEventListener("click", () => togglePanel(shopPanel, shopToggle));
  searchToggle?.addEventListener("click", () => togglePanel(searchPanel, searchToggle));
  mobileToggle?.addEventListener("click", () => togglePanel(mobilePanel, mobileToggle));
  searchCloseBtn?.addEventListener("click", closeAllPanels);

  document.querySelectorAll(".shop-panel-link, .mobile-nav-link").forEach((link) => {
    link.addEventListener("click", closeAllPanels);
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) {
      closeAllPanels();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllPanels();
    }
  });

  // Live product search inside frosted header
  const renderSearchResults = (query) => {
    if (!searchResults) return;
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      searchResults.innerHTML = "";
      return;
    }

    const matches = CATALOG.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed) ||
        p.keyActives.toLowerCase().includes(trimmed)
    );

    if (matches.length === 0) {
      searchResults.innerHTML = `<p class="ui-label" style="color: rgba(255,255,255,0.55); padding-block: 0.5rem;">No formulations matched "${trimmed}".</p>`;
      return;
    }

    searchResults.innerHTML = matches
      .map(
        (product) => `
          <button type="button" class="search-result-item quickview-trigger" data-product-id="${product.id}">
            <img src="${product.image}" alt="${product.name}" />
            <div class="search-result-item__meta">
              <span class="ui-label">${product.name}</span>
              <span class="ui-label search-result-item__price">${formatPrice(product.priceUSD)}</span>
            </div>
          </button>
        `
      )
      .join("");
  };

  searchInput?.addEventListener("input", (event) => {
    renderSearchResults(event.target.value);
  });

  return { closeAllPanels };
}

/* Drawers: Quick-View & Shopping Bag
   -------------------------------------------------------------------------- */

function initDrawers(headerApi) {
  const backdrop = document.getElementById("drawer-backdrop");
  const bagDrawer = document.getElementById("bag-drawer");
  const quickViewDrawer = document.getElementById("quickview-drawer");
  const openBagBtn = document.getElementById("open-bag-btn");
  const closeBagBtn = document.getElementById("close-bag-btn");
  const closeQuickViewBtn = document.getElementById("close-quickview-btn");
  const quickViewBody = document.getElementById("quickview-body");
  const quickViewAddBtn = document.getElementById("quickview-add-btn");
  const bagItemsContainer = document.getElementById("bag-items-container");
  const bagCountEl = document.getElementById("header-bag-count");
  const bagSubtotalEl = document.getElementById("bag-subtotal");
  const shippingMeterEl = document.getElementById("shipping-meter");
  const checkoutBtn = document.getElementById("checkout-btn");

  const closeAllDrawers = () => {
    [bagDrawer, quickViewDrawer].forEach((drawer) => {
      drawer?.classList.remove("is-open");
      drawer?.setAttribute("aria-hidden", "true");
    });
    openBagBtn?.setAttribute("aria-expanded", "false");
    backdrop?.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (
        !bagDrawer?.classList.contains("is-open") &&
        !quickViewDrawer?.classList.contains("is-open")
      ) {
        if (backdrop) backdrop.hidden = true;
      }
    }, 420);
  };

  const openDrawer = (drawer) => {
    headerApi?.closeAllPanels();
    [bagDrawer, quickViewDrawer].forEach((d) => {
      if (d && d !== drawer) {
        d.classList.remove("is-open");
        d.setAttribute("aria-hidden", "true");
      }
    });

    if (backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => {
        backdrop.classList.add("is-open");
        drawer?.classList.add("is-open");
      });
    } else {
      drawer?.classList.add("is-open");
    }

    drawer?.setAttribute("aria-hidden", "false");
    if (drawer === bagDrawer) {
      openBagBtn?.setAttribute("aria-expanded", "true");
    }
    document.body.style.overflow = "hidden";
  };

  const renderBag = () => {
    const totalCount = state.bag.reduce((sum, item) => sum + item.qty, 0);
    const subtotalUSD = state.bag.reduce((sum, item) => sum + item.priceUSD * item.qty, 0);
    const cfg = CURRENCIES[state.currency] || CURRENCIES.USD;
    const subtotalConverted = Math.round(subtotalUSD * cfg.rate);

    if (bagCountEl) bagCountEl.textContent = `(${totalCount})`;
    if (bagSubtotalEl) bagSubtotalEl.textContent = `${cfg.symbol}${subtotalConverted}`;

    if (shippingMeterEl) {
      if (subtotalConverted === 0) {
        shippingMeterEl.textContent = `Complimentary carbon-neutral shipping over ${cfg.symbol}${cfg.freeShipping}`;
      } else if (subtotalConverted >= cfg.freeShipping) {
        shippingMeterEl.textContent = "Complimentary carbon-neutral shipping unlocked";
      } else {
        const diff = cfg.freeShipping - subtotalConverted;
        shippingMeterEl.textContent = `Add ${cfg.symbol}${diff} more for complimentary shipping`;
      }
    }

    if (!bagItemsContainer) return;

    if (state.bag.length === 0) {
      bagItemsContainer.innerHTML = `
        <div class="bag-empty">
          <span class="ui-label">Your bag is empty</span>
          <span style="font-size: 0.85rem;">Select a formulation from The Collection to begin.</span>
        </div>
      `;
      return;
    }

    bagItemsContainer.innerHTML = state.bag
      .map(
        (item) => `
          <div class="bag-item">
            <img class="bag-item__img" src="${item.image}" alt="${item.name}" />
            <div>
              <div class="bag-item__top">
                <span class="ui-label">${item.name}</span>
                <span class="ui-label">${formatPrice(item.priceUSD * item.qty)}</span>
              </div>
              <div class="bag-item__variant">${item.variant}</div>
              <div class="bag-item__controls">
                <div class="qty-control" aria-label="Quantity for ${item.name}">
                  <button type="button" data-bag-action="dec" data-key="${item.key}" aria-label="Decrease quantity">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-bag-action="inc" data-key="${item.key}" aria-label="Increase quantity">&plus;</button>
                </div>
                <button type="button" class="ui-label fade-link" style="color: var(--color-gray-600);" data-bag-action="remove" data-key="${item.key}">
                  Remove
                </button>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  };

  const addToBag = (productId, variantLabel) => {
    const product = findProduct(productId);
    if (!product) return;

    const chosenVariant = variantLabel || product.variants[0].label;
    const key = `${product.id}__${chosenVariant}`;
    const existing = state.bag.find((entry) => entry.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        key,
        id: product.id,
        name: product.name,
        priceUSD: product.priceUSD,
        image: product.image,
        variant: chosenVariant,
        qty: 1,
      });
    }

    saveBag();
    renderBag();
    openDrawer(bagDrawer);
  };

  const openQuickView = (productId) => {
    const product = findProduct(productId);
    if (!product || !quickViewBody) return;

    state.activeQuickViewId = product.id;
    state.activeVariant = product.variants[0].label;

    quickViewBody.innerHTML = `
      <img class="quickview__image" src="${product.image}" alt="${product.name}" />
      <div class="quickview__head">
        <h3 class="section-title">${product.name}</h3>
        <span class="ui-label">${formatPrice(product.priceUSD)}</span>
      </div>
      <span class="ui-label" style="color: var(--color-gray-600);">${product.volume}</span>
      <p class="quickview__desc">${product.description}</p>

      <div class="quickview__variants">
        <span class="ui-label" style="color: var(--color-gray-600);">Selection</span>
        <div class="swatch-row" id="quickview-swatches">
          ${product.variants
            .map(
              (v, idx) => `
                <button
                  type="button"
                  class="swatch-btn ui-label ${idx === 0 ? "is-active" : ""}"
                  data-variant="${v.label}"
                >
                  <span class="swatch-dot" style="background-color: ${v.swatch};"></span>
                  <span>${v.label}</span>
                </button>
              `
            )
            .join("")}
        </div>
      </div>

      <div class="quickview__notes">
        <div class="quickview__note-item">
          <span class="quickview__note-key">Key Actives</span>
          <span style="text-align: right;">${product.keyActives}</span>
        </div>
        <div class="quickview__note-item">
          <span class="quickview__note-key">Texture</span>
          <span style="text-align: right;">${product.texture}</span>
        </div>
      </div>
    `;

    if (quickViewAddBtn) {
      quickViewAddBtn.textContent = `Add to Bag — ${formatPrice(product.priceUSD)}`;
    }

    openDrawer(quickViewDrawer);
  };

  // Delegated clicks across document for cards, quickview triggers, and mobile add
  document.addEventListener("click", (event) => {
    const mobileAddBtn = event.target.closest("[data-mobile-add]");
    if (mobileAddBtn) {
      event.stopPropagation();
      addToBag(mobileAddBtn.dataset.mobileAdd);
      return;
    }

    const cardCta = event.target.closest("[data-card-cta]");
    if (cardCta) {
      const product = findProduct(cardCta.dataset.cardCta);
      if (!product) return;
      if (product.variants.length > 1) {
        openQuickView(product.id);
      } else {
        addToBag(product.id);
      }
      return;
    }

    const qvTrigger = event.target.closest(".quickview-trigger");
    if (qvTrigger && qvTrigger.dataset.productId) {
      openQuickView(qvTrigger.dataset.productId);
      return;
    }

    const swatchBtn = event.target.closest("#quickview-swatches .swatch-btn");
    if (swatchBtn) {
      document
        .querySelectorAll("#quickview-swatches .swatch-btn")
        .forEach((btn) => btn.classList.remove("is-active"));
      swatchBtn.classList.add("is-active");
      state.activeVariant = swatchBtn.dataset.variant;
    }
  });

  // Keyboard support for quick-view image trigger
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDrawers();
    }
    if (
      (event.key === "Enter" || event.key === " ") &&
      document.activeElement?.classList.contains("quickview-trigger") &&
      document.activeElement.tagName !== "BUTTON"
    ) {
      event.preventDefault();
      openQuickView(document.activeElement.dataset.productId);
    }
  });

  quickViewAddBtn?.addEventListener("click", () => {
    if (state.activeQuickViewId) {
      addToBag(state.activeQuickViewId, state.activeVariant);
    }
  });

  bagItemsContainer?.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-bag-action]");
    if (!btn) return;

    const { bagAction, key } = btn.dataset;
    const item = state.bag.find((entry) => entry.key === key);
    if (!item) return;

    if (bagAction === "inc") {
      item.qty += 1;
    } else if (bagAction === "dec") {
      item.qty -= 1;
      if (item.qty <= 0) {
        state.bag = state.bag.filter((entry) => entry.key !== key);
      }
    } else if (bagAction === "remove") {
      state.bag = state.bag.filter((entry) => entry.key !== key);
    }

    saveBag();
    renderBag();
  });

  openBagBtn?.addEventListener("click", () => openDrawer(bagDrawer));
  closeBagBtn?.addEventListener("click", closeAllDrawers);
  closeQuickViewBtn?.addEventListener("click", closeAllDrawers);
  backdrop?.addEventListener("click", closeAllDrawers);

  checkoutBtn?.addEventListener("click", () => {
    if (state.bag.length === 0) return;
    checkoutBtn.textContent = "Demo Order Confirmed";
    window.setTimeout(() => {
      checkoutBtn.textContent = "Proceed to Demo Checkout";
    }, 2200);
  });

  renderBag();

  return { renderBag };
}

/* Footer: Newsletter, Currency Switcher & Ambient Light Cursor Bloom
   -------------------------------------------------------------------------- */

function initFooterInteractions(drawerApi) {
  const footer = document.getElementById("site-footer");
  const form = document.getElementById("footer-newsletter-form");
  const input = document.getElementById("footer-email-input");
  const status = document.getElementById("footer-newsletter-status");
  const currencySelector = document.getElementById("currency-selector");

  // Subtle ambient warm light following cursor inside the smoked-glass footer
  footer?.addEventListener("pointermove", (event) => {
    const rect = footer.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    footer.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
    footer.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = input.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = "Please enter a valid email address.";
      input.focus();
      return;
    }

    status.textContent = "Welcome to the SOL—VEIL Atelier Dispatch.";
    input.value = "";
  });

  if (currencySelector) {
    currencySelector.value = state.currency;
    currencySelector.addEventListener("change", (event) => {
      state.currency = event.target.value;
      saveCurrency();
      renderCollection();
      drawerApi?.renderBag();
    });
  }
}

/* Scroll Reveal Observer
   -------------------------------------------------------------------------- */

function initReveals() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el) => observer.observe(el));
}

/* Bootstrap
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  renderCollection();
  initCarousel();
  const headerApi = initHeaderPanels();
  const drawerApi = initDrawers(headerApi);
  initFooterInteractions(drawerApi);
  initReveals();
});
