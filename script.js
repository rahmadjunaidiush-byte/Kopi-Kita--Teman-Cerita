const products = {
  "caramel-latte": { name: "Caramel Latte", price: 20000, image: "assets/images/Kopi Kita Caramel Latte Delight.png" },
  mocha: { name: "Mocha", price: 20000, image: "assets/images/Kopi Kita Mocha.png" },
  americano: { name: "Americano", price: 19000, image: "assets/images/Americano.png" },
  cappuccino: { name: "Cappuccino", price: 18000, image: "assets/images/Cappucino.jpeg" },
  "taro-latte": { name: "Taro Latte", price: 20000, image: "assets/images/Taro Latte.jpeg" },
  "matcha-latte": { name: "Matcha Latte", price: 22000, image: "assets/images/Matcha.jpeg" },
  "roti-bakar-cokelat-keju": { name: "Roti Bakar Cokelat Keju", price: 10000, image: "assets/images/roti-bakar-cokelat-keju.jpeg", unit: "porsi" },
  "kentang-goreng": { name: "Kentang Goreng", price: 10000, image: "assets/images/kentang-goreng.jpeg", unit: "porsi" },
  "donat-cokelat": { name: "Donat Cokelat", price: 10000, image: "assets/images/donat-cokelat.jpeg", unit: "porsi" }
};

const storageKey = "kopi-kita-cart";
const cart = loadCart();
const cartDrawer = document.querySelector(".cart-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total");
const cartCounts = [...document.querySelectorAll(".cart-count")];
const cartTriggers = [...document.querySelectorAll(".cart-trigger")];
const menuCartSummary = document.querySelector(".menu-cart-summary");
const cartTrigger = document.querySelector(".cart-trigger");
const checkoutButton = document.querySelector(".checkout-button");
const toast = document.querySelector(".toast");
const lightbox = document.querySelector(".image-lightbox");
let toastTimer;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!savedCart || typeof savedCart !== "object" || Array.isArray(savedCart)) return {};

    return Object.fromEntries(
      Object.entries(savedCart)
        .filter(([id, quantity]) => products[id] && Number.isInteger(quantity) && quantity > 0)
        .map(([id, quantity]) => [id, Math.min(quantity, 99)])
    );
  } catch (error) {
    console.warn("Keranjang tersimpan tidak dapat dibaca; keranjang dimulai dari kosong.", error);
    return {};
  }
}

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch (error) {
    console.error("Keranjang tidak dapat disimpan ke penyimpanan lokal.", error);
    showToast("Keranjang gagal disimpan di perangkat ini.");
  }
}

function renderCart() {
  const entries = Object.entries(cart);
  const totalItems = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const totalPrice = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);

  cartCounts.forEach((count) => { count.textContent = totalItems; });
  cartTriggers.forEach((trigger) => trigger.setAttribute("aria-label", `Buka keranjang, ${totalItems} produk`));

  if (menuCartSummary) {
    menuCartSummary.textContent = `${totalItems} item · ${formatRupiah(totalPrice)}`;
  }

  document.querySelectorAll(".order-quantity").forEach((control) => {
    const id = control.dataset.id;
    const quantity = cart[id] || 0;
    const quantityLabel = control.querySelector("[data-product-quantity]");
    const decreaseButton = control.querySelector('[data-action="decrease"]');
    const increaseButton = control.querySelector('[data-action="increase"]');
    if (quantityLabel) quantityLabel.textContent = quantity;
    if (decreaseButton) decreaseButton.disabled = quantity === 0;
    if (increaseButton) increaseButton.disabled = quantity >= 99;
  });

  if (!cartItems) return;

  const isSubpage = window.location.pathname.includes("/pages/");
  const imagePrefix = isSubpage ? "../" : "";

  cartItems.innerHTML = entries.length ? `
    <div class="cart-items-heading"><span>Pesanan kamu</span><span>${totalItems} item</span></div>
    ${entries.map(([id, quantity]) => {
      const product = products[id];
      return `
        <article class="cart-line">
          <img class="cart-thumb" src="${imagePrefix}${product.image}" alt="${product.name}" loading="lazy">
          <div class="cart-line-content">
            <div class="cart-line-top">
              <div><h3>${product.name}</h3><p>${formatRupiah(product.price)} <span>/ ${product.unit || "gelas"}</span></p></div>
              <strong class="cart-line-total">${formatRupiah(product.price * quantity)}</strong>
            </div>
            <div class="cart-line-bottom">
              <div class="quantity-control" aria-label="Jumlah ${product.name}">
                <button type="button" data-action="decrease" data-id="${id}" aria-label="Kurangi ${product.name}">−</button>
                <span>${quantity}</span>
                <button type="button" data-action="increase" data-id="${id}" aria-label="Tambah ${product.name}">+</button>
              </div>
              <button class="remove-item" type="button" data-action="remove" data-id="${id}" aria-label="Hapus ${product.name} dari keranjang"><span aria-hidden="true">×</span> Hapus</button>
            </div>
          </div>
        </article>`;
    }).join("")}` : "";

  const drawerCount = document.querySelector(".drawer-count");
  if (drawerCount) drawerCount.textContent = `${totalItems} item`;
  if (cartEmpty) cartEmpty.classList.toggle("is-visible", entries.length === 0);
  cartItems.hidden = entries.length === 0;
  if (cartTotal) cartTotal.textContent = formatRupiah(totalPrice);
  if (checkoutButton) {
    checkoutButton.classList.toggle("is-disabled", entries.length === 0);
    checkoutButton.setAttribute("aria-disabled", String(entries.length === 0));
    checkoutButton.href = entries.length ? createCheckoutUrl(entries, totalPrice) : "#";
  }
}

function createCheckoutUrl(entries, totalPrice) {
  const lines = entries.map(([id, quantity]) => {
    const product = products[id];
    return `- ${product.name} x${quantity} — ${formatRupiah(product.price * quantity)}`;
  });
  const message = [
    "Halo Kopi Kita! Saya ingin memesan:",
    "",
    ...lines,
    "",
    `Total: ${formatRupiah(totalPrice)}`,
    "Mohon info ketersediaan dan biaya pengantaran. Terima kasih!"
  ].join("\n");
  return `https://wa.me/6289527907852?text=${encodeURIComponent(message)}`;
}

function showToast(message) {
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function openCart() {
  if (!cartDrawer || !drawerBackdrop) return;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.hidden = false;
  requestAnimationFrame(() => drawerBackdrop.classList.add("is-visible"));
  document.body.classList.add("drawer-open");
  document.querySelector(".drawer-close")?.focus();
}

function closeCart() {
  if (!cartDrawer || !drawerBackdrop) return;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.classList.remove("is-visible");
  document.body.classList.remove("drawer-open");
  window.setTimeout(() => {
    if (!cartDrawer.classList.contains("is-open")) drawerBackdrop.hidden = true;
  }, 300);
  if (cartTrigger) cartTrigger.focus();
}

function addToCart(id) {
  if (!products[id]) return;
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveCart();
  renderCart();
  cartCounts.forEach((count) => count.classList.remove("bump"));
  cartTriggers.forEach((trigger) => trigger.classList.remove("cart-glow"));
  requestAnimationFrame(() => {
    cartCounts.forEach((count) => count.classList.add("bump"));
    cartTriggers.forEach((trigger) => trigger.classList.add("cart-glow"));
  });
  const card = document.querySelector(`[data-product-card] .add-to-cart[data-id="${id}"]`)?.closest(".product-card");
  if (card) {
    card.classList.add("is-pressed");
    window.setTimeout(() => card.classList.remove("is-pressed"), 500);
  }
  showToast("Berhasil ditambahkan ke keranjang!");
}

function closeMobileNav() {
  const nav = document.querySelector(".main-nav");
  const toggle = document.querySelector(".menu-toggle");
  if (!nav || !toggle) return;
  nav.classList.remove("is-open");
  toggle.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
}

function addRipple(button, event) {
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  ripple.className = "ripple";
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
  button.append(ripple);
  button.classList.add("is-rippling");
  window.setTimeout(() => {
    ripple.remove();
    button.classList.remove("is-rippling");
  }, 700);
}

function openLightbox(button) {
  const image = button.querySelector("img");
  if (!image || !lightbox) return;
  const lightboxImage = lightbox.querySelector("img");
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  lightbox.querySelector(".lightbox-close")?.focus();
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button, .button, .nav-link, .hero-text-link, .text-link, .footer-column > a:not(.button), .footer-bottom a");
  if (button) addRipple(button, event);

  const addButton = event.target.closest(".add-to-cart");
  if (addButton && addButton.dataset.id) addToCart(addButton.dataset.id);

  if (event.target.closest(".cart-trigger")) openCart();
  if (event.target.closest(".drawer-close") || event.target === drawerBackdrop) closeCart();
  if (event.target.closest(".continue-shopping")) {
    closeCart();
    document.querySelector("#menu")?.scrollIntoView({ behavior: "smooth" });
  }

  const quantityButton = event.target.closest("[data-action]");
  if (quantityButton) {
    const { action, id } = quantityButton.dataset;
    if (!products[id]) return;
    if (action === "increase") cart[id] = Math.min((cart[id] || 0) + 1, 99);
    if (action === "decrease") {
      if (cart[id] > 1) cart[id] -= 1;
      else delete cart[id];
    }
    if (action === "remove") delete cart[id];
    saveCart();
    renderCart();
  }

  const imageButton = event.target.closest(".image-zoom");
  if (imageButton) openLightbox(imageButton);
  if (event.target === lightbox || event.target.closest(".lightbox-close")) closeLightbox();

  if (event.target.closest(".menu-toggle")) {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");
    if (toggle && nav) {
      const isOpen = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", isOpen);
      toggle.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    }
  }

  const clickedNavLink = event.target.closest(".main-nav .nav-link");
  if (clickedNavLink) {
    navLinks.forEach((link) => link.classList.toggle("is-active", link === clickedNavLink));
    closeMobileNav();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (cartDrawer && cartDrawer.classList.contains("is-open")) closeCart();
    if (lightbox && lightbox.classList.contains("is-open")) closeLightbox();
    closeMobileNav();
  }
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = navLinks
  .map((link) => {
    const href = link.getAttribute("href") || "";
    return href.startsWith("#") ? document.querySelector(href) : null;
  })
  .filter(Boolean);

if (sections.length) {
  const activeSectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => activeSectionObserver.observe(section));
}

const header = document.querySelector(".site-header");
if (header) {
  window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 8), { passive: true });
}
const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = new Date().getFullYear();

function initLoaderAndTransitions() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.querySelector(".page-loader");

  const markReady = () => {
    document.body.classList.remove("page-leaving");
    document.body.classList.add("page-ready");
    if (loader) {
      window.setTimeout(() => loader.classList.add("is-done"), prefersReducedMotion ? 0 : 280);
    }
  };

  requestAnimationFrame(markReady);
  window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-leaving");
    document.body.classList.add("page-ready");
    if (loader) loader.classList.add("is-done");
  });

  if (prefersReducedMotion) return;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const rawHref = link.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

    let targetUrl;
    try {
      targetUrl = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (targetUrl.origin !== window.location.origin) return;
    if (targetUrl.pathname === window.location.pathname && targetUrl.hash) return;

    event.preventDefault();
    document.body.classList.add("page-leaving");
    window.setTimeout(() => {
      window.location.href = targetUrl.href;
    }, 200);
  });
}

function initParallax() {
  const targets = [...document.querySelectorAll("[data-parallax]")];
  if (!targets.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let ticking = false;

  function updateParallax() {
    ticking = false;
    const viewportHeight = window.innerHeight;
    targets.forEach((el) => {
      const rate = parseFloat(el.dataset.parallax || "0.12");
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewportHeight) return;
      const offset = Math.max(-42, Math.min(42, (window.scrollY * rate)));
      el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    });
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
}

function initGlassy3DCarousel() {
  const favoriteWrap = document.querySelector(".favorite-carousel");
  const track = document.querySelector(".favorite-carousel .product-carousel");
  if (!favoriteWrap || !track) return;

  const cards = [...track.querySelectorAll(".product-card")];
  if (!cards.length) return;

  const prevButton = favoriteWrap.querySelector(".carousel-prev");
  const nextButton = favoriteWrap.querySelector(".carousel-next");
  const dotsWrap = favoriteWrap.querySelector(".carousel-dots");
  const counterEl = favoriteWrap.querySelector(".carousel-counter");

  let activeIndex = 0;
  let suppressClickUntil = 0;

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function getCircularOffset(index) {
    const total = cards.length;
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  }

  function getSpacing() {
    const w = window.innerWidth;
    if (w <= 600) return { step1: 56, step2: 96 };
    if (w <= 980) return { step1: 68, step2: 114 };
    return { step1: 76, step2: 132 };
  }

  function updateCarousel() {
    const { step1, step2 } = getSpacing();

    cards.forEach((card, index) => {
      const diff = getCircularOffset(index);
      const absDiff = Math.abs(diff);
      const sign = diff === 0 ? 0 : diff > 0 ? 1 : -1;

      card.classList.remove("is-center", "is-side", "is-hidden");

      if (diff === 0) {
        card.classList.add("is-center");
        card.style.setProperty("--card-x", "0%");
        card.style.setProperty("--card-z", "95px");
        card.style.setProperty("--card-ry", "0deg");
        card.style.setProperty("--card-scale", "1");
        card.style.setProperty("--card-opacity", "1");
        card.style.setProperty("--card-zindex", "20");
        card.style.setProperty("--card-blur", "0px");
        card.setAttribute("aria-hidden", "false");
      } else if (absDiff === 1) {
        card.classList.add("is-side");
        card.style.setProperty("--card-x", `${sign * step1}%`);
        card.style.setProperty("--card-z", "-70px");
        card.style.setProperty("--card-ry", `${-sign * 22}deg`);
        card.style.setProperty("--card-scale", "0.85");
        card.style.setProperty("--card-hover-scale", "0.89");
        card.style.setProperty("--card-opacity", "0.9");
        card.style.setProperty("--card-hover-opacity", "0.97");
        card.style.setProperty("--card-zindex", "12");
        card.style.setProperty("--card-blur", "0.3px");
        card.setAttribute("aria-hidden", "false");
      } else if (absDiff === 2) {
        card.classList.add("is-side");
        card.style.setProperty("--card-x", `${sign * step2}%`);
        card.style.setProperty("--card-z", "-175px");
        card.style.setProperty("--card-ry", `${-sign * 34}deg`);
        card.style.setProperty("--card-scale", "0.7");
        card.style.setProperty("--card-hover-scale", "0.74");
        card.style.setProperty("--card-opacity", "0.56");
        card.style.setProperty("--card-hover-opacity", "0.78");
        card.style.setProperty("--card-zindex", "6");
        card.style.setProperty("--card-blur", "1.2px");
        card.setAttribute("aria-hidden", "false");
      } else {
        card.classList.add("is-hidden");
        card.style.setProperty("--card-x", `${sign * 158}%`);
        card.style.setProperty("--card-z", "-260px");
        card.style.setProperty("--card-ry", `${-sign * 42}deg`);
        card.style.setProperty("--card-scale", "0.54");
        card.style.setProperty("--card-opacity", "0");
        card.style.setProperty("--card-zindex", "1");
        card.style.setProperty("--card-blur", "2.5px");
        card.setAttribute("aria-hidden", "true");
      }
    });

    if (dotsWrap) {
      dotsWrap.querySelectorAll(".carousel-dot").forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-pressed", String(isActive));
      });
    }

    if (counterEl) {
      counterEl.textContent = `${pad(activeIndex + 1)} / ${pad(cards.length)}`;
    }
  }

  function goTo(index) {
    const total = cards.length;
    activeIndex = ((index % total) + total) % total;
    updateCarousel();
  }

  if (dotsWrap) {
    dotsWrap.innerHTML = "";
    cards.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Tampilkan menu ${index + 1}`);
      dot.addEventListener("click", () => goTo(index));
      dotsWrap.append(dot);
    });
  }

  if (prevButton) prevButton.addEventListener("click", () => goTo(activeIndex - 1));
  if (nextButton) nextButton.addEventListener("click", () => goTo(activeIndex + 1));

  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (index !== activeIndex) {
        event.preventDefault();
        event.stopPropagation();
        goTo(index);
      }
    });
  });

  let dragStartX = 0;
  let dragStartY = 0;
  let isPointerDown = false;

  track.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    isPointerDown = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
  });

  track.addEventListener("pointerup", (event) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy)) {
      suppressClickUntil = Date.now() + 180;
      goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  });

  track.addEventListener("pointercancel", () => {
    isPointerDown = false;
  });

  favoriteWrap.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  window.addEventListener("resize", updateCarousel);
  updateCarousel();
}

function initRsvpForm() {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#rsvp-name")?.value.trim() || "Tamu Kopi Kita";
    const service = form.querySelector("#rsvp-type")?.value || "Pesan Minuman";
    const time = form.querySelector("#rsvp-time")?.value || "19.00 WIB";
    const guests = form.querySelector("#rsvp-guests")?.value || "2 orang";
    const note = form.querySelector("#rsvp-note")?.value.trim() || "-";

    const message = [
      `Halo Kopi Kita! Saya ingin ${service}:`,
      "",
      `Nama: ${name}`,
      `Jam kedatangan: ${time}`,
      `Jumlah tamu / porsi: ${guests}`,
      `Catatan pesanan: ${note}`,
      "",
      "Mohon konfirmasinya. Terima kasih!"
    ].join("\n");

    const url = `https://wa.me/6289527907852?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Membuka WhatsApp dengan detail pesananmu...");
  });
}

renderCart();
initLoaderAndTransitions();
initParallax();
initGlassy3DCarousel();
initRsvpForm();
