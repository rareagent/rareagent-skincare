/**
 * Rare Agent Skincare — Storefront Interactions
 * Handles mobile menu, scroll reveals, newsletter feedback, and interactive bag drawer.
 */

const STORAGE_KEY = "rare_agent_skincare_bag_v1";

const state = {
  bag: loadBag(),
};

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
    // Ignore storage errors in restricted browsing contexts
  }
}

/* Mobile Navigation
   -------------------------------------------------------------------------- */

function initMobileNav() {
  const toggleBtn = document.getElementById("menu-toggle-btn");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* Shopping Bag Drawer
   -------------------------------------------------------------------------- */

function initBagDrawer() {
  const openBtn = document.getElementById("open-bag-btn");
  const closeBtn = document.getElementById("close-bag-btn");
  const drawer = document.getElementById("bag-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const itemsContainer = document.getElementById("bag-items-container");
  const countEl = document.getElementById("bag-count");
  const subtotalEl = document.getElementById("bag-subtotal");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (!openBtn || !closeBtn || !drawer || !backdrop || !itemsContainer) return;

  const openDrawer = () => {
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
    });
    drawer.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  const closeDrawer = () => {
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!drawer.classList.contains("is-open")) {
        backdrop.hidden = true;
      }
    }, 320);
  };

  const renderBag = () => {
    const totalCount = state.bag.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);

    countEl.textContent = String(totalCount);
    subtotalEl.textContent = `$${subtotal.toFixed(0)}`;

    if (state.bag.length === 0) {
      itemsContainer.innerHTML = `<p class="bag-empty">Your bag is currently empty.</p>`;
      return;
    }

    itemsContainer.innerHTML = state.bag
      .map(
        (item) => `
          <div class="bag-item" data-id="${item.id}">
            <img class="bag-item__img" src="${item.image}" alt="${item.name}" />
            <div>
              <div class="bag-item__top">
                <span class="bag-item__name">${item.name}</span>
                <span class="bag-item__price">$${item.price * item.qty}</span>
              </div>
              <div class="bag-item__controls">
                <div class="qty-control" aria-label="Quantity for ${item.name}">
                  <button type="button" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">&plus;</button>
                </div>
                <button type="button" class="bag-item__remove" data-action="remove" data-id="${item.id}">Remove</button>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  };

  const addItem = (product) => {
    const existing = state.bag.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ ...product, qty: 1 });
    }
    saveBag();
    renderBag();
    openDrawer();
  };

  document.querySelectorAll(".add-to-bag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      addItem({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
        image: btn.dataset.image,
      });
    });
  });

  itemsContainer.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-action]");
    if (!target) return;

    const { action, id } = target.dataset;
    const item = state.bag.find((entry) => entry.id === id);
    if (!item) return;

    if (action === "inc") {
      item.qty += 1;
    } else if (action === "dec") {
      item.qty -= 1;
      if (item.qty <= 0) {
        state.bag = state.bag.filter((entry) => entry.id !== id);
      }
    } else if (action === "remove") {
      state.bag = state.bag.filter((entry) => entry.id !== id);
    }

    saveBag();
    renderBag();
  });

  openBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      closeDrawer();
    }
  });

  checkoutBtn?.addEventListener("click", () => {
    if (state.bag.length === 0) return;
    checkoutBtn.textContent = "Demo Order Recorded";
    window.setTimeout(() => {
      checkoutBtn.textContent = "Proceed to Demo Checkout";
    }, 2200);
  });

  renderBag();
}

/* Newsletter Form
   -------------------------------------------------------------------------- */

function initNewsletter() {
  const form = document.getElementById("newsletter-form");
  const input = document.getElementById("newsletter-email");
  const status = document.getElementById("newsletter-status");
  if (!form || !input || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = input.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = "Please enter a valid email address.";
      input.focus();
      return;
    }

    status.textContent = "Thank you — you are subscribed to the Atelier Dispatch.";
    input.value = "";
  });
}

/* Scroll Reveal Observer
   -------------------------------------------------------------------------- */

function initRevealAnimations() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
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
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* Bootstrap
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initMobileNav();
  initBagDrawer();
  initNewsletter();
  initRevealAnimations();
});
