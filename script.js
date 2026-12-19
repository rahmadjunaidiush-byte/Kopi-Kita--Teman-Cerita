const fallbackProducts = {
  "caramel-latte": { name: "Caramel Latte", price: 20000, image: "assets/images/Kopi Kita Caramel Latte Delight.png" },
  mocha: { name: "Mocha", price: 20000, image: "assets/images/Kopi Kita Mocha.png" },
  americano: { name: "Americano", price: 19000, image: "assets/images/Americano.png" },
  cappuccino: { name: "Cappuccino", price: 18000, image: "assets/images/cappuccino-latte-art.png" },
  "taro-latte": { name: "Taro Latte", price: 20000, image: "assets/images/Taro Latte.jpeg" },
  "roti-bakar-cokelat-keju": { name: "Roti Bakar Cokelat Keju", price: 10000, image: "assets/images/roti-bakar-cokelat-keju.jpeg", unit: "porsi" },
  "kentang-goreng": { name: "Kentang Goreng", price: 10000, image: "assets/images/kentang-goreng.jpeg", unit: "porsi" },
  "donat-cokelat": { name: "Donat Cokelat", price: 10000, image: "assets/images/donat-cokelat.jpeg", unit: "porsi" }
};
const products = Array.isArray(window.KopiKitaMenuItems)
  ? Object.fromEntries(window.KopiKitaMenuItems.map((item) => [item.id, {
    name: item.name,
    price: item.price,
    image: item.image.replace(/^\.\.\//, ""),
    unit: item.unit
  }]))
  : fallbackProducts;

const storageKey = "kopi-kita-cart";
const cart = loadCart();
const cartDrawer = document.querySelector(".cart-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total");
const cartSubtotal = document.querySelector(".cart-subtotal");
const cartSummary = document.querySelector(".cart-summary");
const voucherDiscountRow = document.querySelector(".voucher-discount-row");
const voucherDiscountLabel = document.querySelector(".voucher-discount-label");
const voucherDiscount = document.querySelector(".voucher-discount");
const cartCounts = [...document.querySelectorAll(".cart-count")];
const cartTriggers = [...document.querySelectorAll(".cart-trigger")];
const menuCartSummary = document.querySelector(".menu-cart-summary");
const cartTrigger = document.querySelector(".cart-trigger");
const checkoutButton = document.querySelector(".checkout-button");
const customerNameInput = document.getElementById("cart-customer-name");
const rsvpCartHandoff = document.getElementById("rsvp-cart-handoff");
const toast = document.querySelector(".toast");
const lightbox = document.querySelector(".image-lightbox");
let toastTimer;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!savedCart || typeof savedCart !== "object" || Array.isArray(savedCart)) return {};

    const normalizedCart = {};
    for (const [savedId, quantity] of Object.entries(savedCart)) {
      const id = savedId === "matcha-latte" ? "cappuccino" : savedId;
      if (!products[id] || !Number.isInteger(quantity) || quantity <= 0) continue;
      normalizedCart[id] = Math.min((normalizedCart[id] || 0) + Math.min(quantity, 99), 99);
    }
    return normalizedCart;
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

function renderCart(renderItems = true) {
  const entries = Object.entries(cart);
  const isRsvpPage = document.body.classList.contains("rsvp-page");
  const customerName = customerNameInput?.value.trim() || "";
  const totalItems = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const totalPrice = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  const highestDrinkPrice = entries.reduce((highest, [id]) => {
    const product = products[id];
    return product.unit === "porsi" ? highest : Math.max(highest, product.price);
  }, 0);
  const voucherResult = window.KopiKitaVoucher
    ? window.KopiKitaVoucher.calculateDiscount(totalPrice, highestDrinkPrice)
    : { voucher: null, discount: 0, eligible: false, message: "" };
  const finalTotal = totalPrice - voucherResult.discount;

  cartCounts.forEach((count) => { count.textContent = totalItems; });
  cartTriggers.forEach((trigger) => trigger.setAttribute("aria-label", `Buka keranjang, ${totalItems} produk`));
  if (rsvpCartHandoff) {
    rsvpCartHandoff.hidden = entries.length === 0;
    rsvpCartHandoff.textContent = entries.length
      ? `${totalItems} item menu dari keranjang akan ikut dikirim bersama permintaanmu.`
      : "";
  }

  if (menuCartSummary) {
    menuCartSummary.textContent = `${totalItems} item · ${formatRupiah(finalTotal)}`;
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

  if (renderItems) {
    cartItems.innerHTML = entries.length ? `
    <figure class="cart-brand-banner">
      <img src="${imagePrefix}assets/images/kopi-kita-coffee-cart-banner.png" alt="Keranjang berisi racikan Kopi Kita di atas meja kayu" loading="lazy">
      <figcaption>
        <span class="eyebrow">KOPI KITA · TEMAN CERITA</span>
        <h3>Hangatkan ceritamu.</h3>
        <p>Racikan pilihanmu siap menemani waktu yang berarti.</p>
      </figcaption>
    </figure>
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
  }

  const drawerCount = document.querySelector(".drawer-count");
  if (drawerCount) drawerCount.textContent = `${totalItems} item`;
  if (cartEmpty) cartEmpty.classList.toggle("is-visible", entries.length === 0);
  cartItems.hidden = entries.length === 0;
  if (cartSummary) cartSummary.hidden = entries.length === 0;
  if (cartSubtotal) cartSubtotal.textContent = formatRupiah(totalPrice);
  if (cartTotal) cartTotal.textContent = formatRupiah(finalTotal);
  if (voucherDiscountRow) {
    voucherDiscountRow.hidden = !voucherResult.voucher;
    if (voucherDiscountLabel && voucherResult.voucher) {
      const expiry = window.KopiKitaVoucher.formatExpiry(voucherResult.voucher.expiresAt);
      voucherDiscountLabel.textContent = voucherResult.eligible
        ? `Voucher ${voucherResult.voucher.code} · sampai ${expiry}`
        : `Voucher ${voucherResult.voucher.code} · syarat belum terpenuhi · sampai ${expiry}`;
    }
    if (voucherDiscount) voucherDiscount.textContent = `−${formatRupiah(voucherResult.discount)}`;
  }
  if (checkoutButton) {
    const canCheckout = entries.length > 0 && (isRsvpPage || Boolean(customerName));
    checkoutButton.classList.toggle("is-disabled", !canCheckout);
    checkoutButton.setAttribute("aria-disabled", String(!canCheckout));
    checkoutButton.href = isRsvpPage
      ? (canCheckout ? "#rsvp-form" : "#")
      : (canCheckout ? createCheckoutUrl(entries, totalPrice, voucherResult, customerName) : "#");
  }
  document.dispatchEvent(new Event("kopi-kita:cart-updated"));
}

function createCheckoutUrl(entries, subtotal, voucherResult, customerName) {
  const lines = entries.map(([id, quantity]) => {
    const product = products[id];
    return `- ${product.name} x${quantity} — ${formatRupiah(product.price * quantity)}`;
  });
  const voucherLines = voucherResult.voucher
    ? [
      `Voucher: ${voucherResult.voucher.code} — ${voucherResult.voucher.title}`,
      `Berlaku sampai: ${window.KopiKitaVoucher.formatExpiry(voucherResult.voucher.expiresAt)}`,
      voucherResult.eligible
        ? `Diskon: -${formatRupiah(voucherResult.discount)}`
        : `Diskon belum diterapkan: ${voucherResult.message}`
    ]
    : [];
  const message = [
    "Halo Kopi Kita! Saya ingin memesan:",
    `Atas nama: ${customerName}`,
    "",
    ...lines,
    "",
    `Subtotal: ${formatRupiah(subtotal)}`,
    ...voucherLines,
    `Total: ${formatRupiah(subtotal - voucherResult.discount)}`,
    "Mohon konfirmasi ketersediaan menu dan biaya pengantaran."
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
    if (searchPanel && searchToggle && !searchPanel.hidden) {
      searchPanel.hidden = true;
      searchToggle.setAttribute("aria-expanded", "false");
      searchToggle.setAttribute("aria-label", "Buka pencarian");
    }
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

const hero = document.querySelector(".hero-cinematic");
const heroBackground = document.querySelector(".hero-cinematic-bg");
if (hero && heroBackground && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let pointerX = 0;
  let pointerY = 0;
  let scrollOffset = 0;
  let parallaxFrame = 0;

  const renderHeroParallax = () => {
    const y = Math.min(scrollOffset * 0.08, 28);
    heroBackground.style.transform = `translate3d(${pointerX}px, ${pointerY + y}px, 0) scale(1.035)`;
    parallaxFrame = 0;
  };

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * -10;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(renderHeroParallax);
  });

  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(renderHeroParallax);
  });

  window.addEventListener("scroll", () => {
    scrollOffset = Math.max(0, window.scrollY);
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(renderHeroParallax);
  }, { passive: true });
}

const searchPanel = document.querySelector("#header-search-panel");
const searchToggle = document.querySelector(".search-toggle");
const searchInput = document.querySelector("#site-search-input");
const searchResults = document.querySelector("#site-search-results");
const searchCount = document.querySelector("#site-search-count");
const searchResultList = document.querySelector("#site-search-result-list");
const siteSearchEntries = [
  { title: "Caramel Latte", category: "Menu · Kopi", description: "Rp20.000/gelas. Espresso lembut dengan susu segar dan karamel.", terms: "latte espresso susu karamel kopi manis", href: "pages/menu.html#daftar-menu" },
  { title: "Mocha", category: "Menu · Kopi", description: "Rp20.000/gelas. Espresso pekat, cokelat klasik, dan krim lembut.", terms: "kopi cokelat chocolate espresso", href: "pages/menu.html#daftar-menu" },
  { title: "Americano", category: "Menu · Kopi", description: "Rp19.000/gelas. Espresso murni dengan rasa kopi yang tegas.", terms: "kopi hitam espresso tanpa gula", href: "pages/menu.html#daftar-menu" },
  { title: "Cappuccino", category: "Menu · Kopi", description: "Rp18.000/gelas. Espresso, susu hangat, dan microfoam bertabur cokelat.", terms: "kopi susu klasik foam", href: "pages/menu.html#daftar-menu" },
  { title: "Taro Latte", category: "Menu · Non-kopi", description: "Rp20.000/gelas. Talas lembut dengan susu creamy dan manis ringan.", terms: "taro talas non kopi susu", href: "pages/menu.html#daftar-menu" },
  { title: "Pandan Latte", category: "Menu · Non-kopi", description: "Rp20.000/gelas. Pandan harum dengan susu creamy dan manis tropis.", terms: "non kopi susu pandan", href: "pages/menu.html#daftar-menu" },
  { title: "Milk Oreo", category: "Menu · Non-kopi", description: "Rp20.000/gelas. Susu dingin segar dengan remahan biskuit Oreo.", terms: "non kopi susu biskuit creamy", href: "pages/menu.html#daftar-menu" },
  { title: "Red Velvet", category: "Menu · Non-kopi", description: "Rp20.000/gelas. Cokelat ringan dengan sentuhan vanila.", terms: "non kopi cokelat chocolate vanila", href: "pages/menu.html#daftar-menu" },
  { title: "Chocolate Milk", category: "Menu · Non-kopi", description: "Rp15.000/gelas. Susu cokelat dingin dengan rasa cokelat pekat.", terms: "es cokelat susu coklat minuman dingin", href: "pages/menu.html#daftar-menu" },
  { title: "Es Teh Original", category: "Menu · Teh", description: "Rp8.000/gelas. Teh hitam dingin yang segar dan ringan.", terms: "tea teh minuman dingin", href: "pages/menu.html#daftar-menu" },
  { title: "Es Lemon Tea", category: "Menu · Teh", description: "Rp12.000/gelas. Teh hitam dan lemon segar dengan rasa manis-asam.", terms: "tea teh lemon jeruk citrus", href: "pages/menu.html#daftar-menu" },
  { title: "Es Milk Tea", category: "Menu · Teh", description: "Rp15.000/gelas. Teh hitam berpadu susu creamy.", terms: "tea teh susu minuman dingin", href: "pages/menu.html#daftar-menu" },
  { title: "Roti Bakar Cokelat Keju", category: "Menu · Camilan", description: "Rp10.000/porsi. Roti panggang dengan cokelat manis dan keju gurih.", terms: "roti makanan snack camilan coklat", href: "pages/menu.html#daftar-menu" },
  { title: "Kentang Goreng", category: "Menu · Camilan", description: "Rp10.000/porsi. Kentang keemasan yang garing dengan saus cocol.", terms: "kentang makanan snack gurih", href: "pages/menu.html#daftar-menu" },
  { title: "Pisang Cokelat Lumer", category: "Menu · Camilan", description: "Rp12.000/porsi. Pisang goreng renyah dengan isian cokelat lumer.", terms: "pisang makanan snack coklat manis", href: "pages/menu.html#daftar-menu" },
  { title: "Mozzarella Sticks", category: "Menu · Camilan", description: "Rp15.000/porsi. Stik mozzarella renyah dengan saus cocol.", terms: "keju makanan snack gurih", href: "pages/menu.html#daftar-menu" },
  { title: "Donat Cokelat", category: "Menu · Dessert", description: "Rp10.000/porsi. Donat empuk berlapis glasir cokelat.", terms: "donut makanan kue manis dessert", href: "pages/menu.html#daftar-menu" },
  { title: "Brownies Cokelat", category: "Menu · Dessert", description: "Rp10.000/porsi. Brownies cokelat lembut dengan taburan meses.", terms: "brownie makanan kue manis dessert", href: "pages/menu.html#daftar-menu" },
  { title: "Croissant Cokelat", category: "Menu · Dessert", description: "Rp12.000/porsi. Croissant renyah dengan cokelat dan meses.", terms: "pastry makanan kue manis dessert", href: "pages/menu.html#daftar-menu" },
  { title: "Lava Cake Cokelat", category: "Menu · Dessert", description: "Rp15.000/porsi. Kue cokelat lembut dengan bagian tengah yang lumer.", terms: "cake makanan kue manis dessert", href: "pages/menu.html#daftar-menu" },
  { title: "Voucher Teman Ngopi · TEMAN10", category: "Promo · Voucher", description: "Diskon 10% untuk satu minuman favorit. Berlaku 3 hari sejak diklaim.", terms: "promo diskon sepuluh persen kopi minuman", href: "pages/promo.html" },
  { title: "Voucher Teman Cerita · CERITA5000", category: "Promo · Voucher", description: "Potongan Rp5.000 dengan minimal belanja Rp40.000. Berlaku 3 hari.", terms: "promo diskon lima ribu 5000 pesanan bersama", href: "pages/promo.html" },
  { title: "Voucher Momen Kopi Kita · EVENTKITA10", category: "Promo · Voucher", description: "Diskon 10% untuk satu minuman, tanpa minimum belanja.", terms: "promo diskon event sepuluh persen", href: "pages/promo.html" },
  { title: "Beranda Kopi Kita", category: "Halaman", description: "Menu favorit, suasana kedai, promo, jam operasional, dan ulasan pelanggan.", terms: "home halaman utama cerita kopi", href: "#beranda" },
  { title: "Menu Kopi Kita", category: "Halaman", description: "Jelajahi kopi, minuman non-kopi, teh, camilan, dan dessert beserta harganya.", terms: "daftar menu makanan minuman harga", href: "pages/menu.html#daftar-menu" },
  { title: "Promo & Voucher", category: "Halaman", description: "Lihat promo, kode voucher, diskon minuman, dan potongan pesanan.", terms: "hemat spesial diskon teman ngopi teman cerita", href: "pages/promo.html" },
  { title: "Pesan & Reservasi", category: "Halaman", description: "Pesan menu, reservasi meja, dan konfirmasi pesanan melalui WhatsApp.", terms: "order pemesanan meja pembayaran whatsapp", href: "pages/rsvp.html" },
  { title: "Ruang & Suasana", category: "Halaman", description: "Kenali ruang untuk bekerja, berkumpul, mengobrol, atau beristirahat.", terms: "tempat kedai area nyaman kerja kumpul", href: "pages/space.html" },
  { title: "Tentang Kopi Kita", category: "Halaman", description: "Cerita, identitas, dan suasana kedai Kopi Kita di Sukoharjo.", terms: "about cerita kedai identitas sukoharjo", href: "pages/about.html" },
  { title: "Kontak & Lokasi", category: "Informasi", description: "WhatsApp: +62 895-2790-7852, peta, dan lokasi Kopi Kita di Sukoharjo.", terms: "alamat hubungi telepon maps google 6289527907852 89527907852", href: "pages/contact.html" },
  { title: "Jam Operasional", category: "Informasi", description: "Kedai buka setiap hari pukul 15.00–23.00 WIB.", terms: "jam buka operasional kapan hari", href: "pages/contact.html" },
  { title: "Ketentuan & Kebijakan", category: "Informasi", description: "Informasi pesanan, reservasi, voucher, privasi, dan layanan pihak ketiga.", terms: "syarat aturan kebijakan privasi layanan", href: "pages/panduan.html" },
  { title: "Ulasan Pelanggan", category: "Halaman", description: "Baca cerita dan pengalaman teman-teman Kopi Kita.", terms: "review testimoni pengalaman pelanggan", href: "#reviews-title" }
];

function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id")
    .replace(/(\d)[.,](?=\d)/g, "$1")
    .replace(/coklat/g, "cokelat")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function renderSiteSearchResults(query) {
  if (!searchResults || !searchCount || !searchResultList) return [];
  const rawQuery = query.trim();
  const normalizedQuery = normalizeSearchText(rawQuery);
  searchPanel?.classList.toggle("has-results", normalizedQuery.length > 0);
  searchResults.hidden = normalizedQuery.length === 0;
  searchResultList.replaceChildren();

  if (!normalizedQuery) {
    searchCount.textContent = "";
    return [];
  }

  const terms = normalizedQuery.split(/\s+/);
  if (terms.join("").length < 2) {
    searchCount.textContent = "Ketik minimal 2 karakter untuk mencari.";
    return [];
  }

  const matches = siteSearchEntries
    .map((entry) => {
      const title = normalizeSearchText(entry.title);
      const searchableText = normalizeSearchText(`${entry.title} ${entry.category} ${entry.description} ${entry.terms}`);
      return {
        entry,
        score: title === normalizedQuery ? 0 : title.startsWith(normalizedQuery) ? 1 : title.includes(normalizedQuery) ? 2 : 3,
        matches: terms.every((term) => searchableText.includes(term))
      };
    })
    .filter((result) => result.matches)
    .sort((first, second) => first.score - second.score);
  const visibleMatches = matches.slice(0, 8);

  searchCount.textContent = matches.length
    ? `Menampilkan ${visibleMatches.length} dari ${matches.length} hasil.`
    : `Belum ada hasil untuk “${rawQuery}”. Coba kata kunci lain.`;

  visibleMatches.forEach(({ entry }) => {
    const link = document.createElement("a");
    link.className = "site-search-result";
    link.href = entry.href.startsWith("pages/")
      ? entry.href.slice("pages/".length)
      : entry.href;

    const category = document.createElement("span");
    category.textContent = entry.category;
    const title = document.createElement("strong");
    title.textContent = entry.title;
    const description = document.createElement("small");
    description.textContent = entry.description;

    link.append(category, title, description);
    searchResultList.append(link);
  });

  return visibleMatches;
}

if (searchPanel && searchToggle && searchInput) {
  const closeSearch = () => {
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
    searchToggle.setAttribute("aria-label", "Buka pencarian");
    searchInput.value = "";
    renderSiteSearchResults("");
  };

  searchToggle.addEventListener("click", () => {
    const shouldOpen = searchPanel.hidden;
    searchPanel.hidden = !shouldOpen;
    searchToggle.setAttribute("aria-expanded", String(shouldOpen));
    searchToggle.setAttribute("aria-label", shouldOpen ? "Tutup pencarian" : "Buka pencarian");
    if (shouldOpen) requestAnimationFrame(() => searchInput.focus());
    else closeSearch();
  });

  searchInput.addEventListener("input", () => renderSiteSearchResults(searchInput.value));
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      const firstResult = searchResultList?.querySelector("a");
      if (firstResult) {
        event.preventDefault();
        firstResult.focus();
      }
    } else if (event.key === "Escape") {
      closeSearch();
      searchToggle.focus();
    }
  });
  searchPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    searchResultList?.querySelector("a")?.click();
  });

  document.addEventListener("click", (event) => {
    if (!searchPanel.hidden && !searchPanel.contains(event.target) && !searchToggle.contains(event.target)) {
      closeSearch();
    }
  });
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

  let activeIndex = 0;
  let suppressClickUntil = 0;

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

  }

  function goTo(index) {
    const total = cards.length;
    activeIndex = ((index % total) + total) % total;
    updateCarousel();
  }

  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      if (index !== activeIndex) {
        event.preventDefault();
        event.stopPropagation();
        goTo(index);
      }
    });
  });

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let dragOffset = 0;
  let isDragging = false;
  let dragTarget = null;
  let suppressClickTarget = null;

  function clearDrag() {
    favoriteWrap.classList.remove("is-dragging");
    track.style.setProperty("--drag-offset", "0px");
    pointerId = null;
    dragOffset = 0;
    isDragging = false;
    dragTarget = null;
  }

  function getSnapThreshold() {
    const cardWidth = cards[activeIndex].getBoundingClientRect().width;
    return Math.max(42, cardWidth * getSpacing().step1 / 200);
  }

  track.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;

    suppressClickUntil = 0;
    suppressClickTarget = null;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    dragOffset = 0;
    isDragging = false;

    dragTarget = event.target instanceof Element ? event.target : track;
    if (dragTarget.setPointerCapture) {
      dragTarget.setPointerCapture(event.pointerId);
    }
  });

  track.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (!isDragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        pointerId = null;
        dragTarget = null;
        return;
      }
      isDragging = true;
      favoriteWrap.classList.add("is-dragging");
    }

    dragOffset = Math.max(-track.clientWidth, Math.min(track.clientWidth, dx));
    track.style.setProperty("--drag-offset", `${dragOffset}px`);
    event.preventDefault();
  });

  track.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointerId) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!isDragging && Math.max(Math.abs(dx), Math.abs(dy)) >= 8 && Math.abs(dx) > Math.abs(dy)) {
      isDragging = true;
      favoriteWrap.classList.add("is-dragging");
    }

    if (isDragging) {
      dragOffset = Math.max(-track.clientWidth, Math.min(track.clientWidth, dx));
      track.style.setProperty("--drag-offset", `${dragOffset}px`);
      suppressClickUntil = Date.now() + 400;
      suppressClickTarget = dragTarget;
      const snap = Math.abs(dragOffset) >= getSnapThreshold();
      favoriteWrap.classList.remove("is-dragging");
      if (snap) goTo(activeIndex + (dragOffset < 0 ? 1 : -1));
      track.style.setProperty("--drag-offset", "0px");
    }

    pointerId = null;
    dragOffset = 0;
    isDragging = false;
  });

  function cancelDrag(event) {
    if (event.pointerId !== pointerId) return;
    clearDrag();
  }

  track.addEventListener("pointercancel", cancelDrag);
  track.addEventListener("lostpointercapture", cancelDrag);

  track.addEventListener("click", (event) => {
    const clickTarget = event.target instanceof Element ? event.target : null;
    if (
      Date.now() >= suppressClickUntil
      || !suppressClickTarget
      || !clickTarget
      || (
        !event.composedPath().includes(suppressClickTarget)
        && !clickTarget.contains(suppressClickTarget)
        && !suppressClickTarget.contains(clickTarget)
      )
    ) return;
    suppressClickUntil = 0;
    suppressClickTarget = null;
    event.preventDefault();
    event.stopPropagation();
  }, true);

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

  const serviceSelect = form.querySelector("#rsvp-type");
  const typeHint = form.querySelector("#rsvp-type-hint");
  const dateLabel = form.querySelector("#rsvp-date-label");
  const dateInput = form.querySelector("#rsvp-date");
  const timeLabel = form.querySelector("#rsvp-time-label");
  const quantityLabel = form.querySelector("#rsvp-guests-label");
  const noteLabel = form.querySelector("#rsvp-note-label");
  const timeInput = form.querySelector("#rsvp-time");
  const quantityInput = form.querySelector("#rsvp-guests");
  const noteInput = form.querySelector("#rsvp-note");
  const deliveryFields = form.querySelector("#rsvp-delivery-fields");
  const deliveryPhoneInput = form.querySelector("#rsvp-delivery-phone");
  const deliveryAddressInput = form.querySelector("#rsvp-delivery-address");
  const deliveryLandmarkInput = form.querySelector("#rsvp-delivery-landmark");
  const tableFields = form.querySelector("#rsvp-table-fields");
  const roomSelect = form.querySelector("#rsvp-room");
  const tableSelect = form.querySelector("#rsvp-table");
  const nameInput = form.querySelector("#rsvp-name");
  const fieldCopy = {
    "Pesan Minuman": {
      date: "Tanggal pengambilan",
      time: "Jam pengambilan",
      quantity: "Jumlah gelas / porsi",
      quantityPlaceholder: "Contoh: 2 gelas atau 1 porsi",
      note: "Catatan pesanan",
      notePlaceholder: "Preferensi rasa atau catatan pesanan lainnya...",
      hint: "Pesanan disiapkan untuk diambil langsung di kedai."
    },
    "Reservasi Meja": {
      date: "Tanggal kedatangan",
      time: "Jam kedatangan",
      quantity: "Jumlah tamu",
      quantityPlaceholder: "Contoh: 4 orang",
      note: "Catatan tambahan",
      notePlaceholder: "Catatan lain terkait kunjungan (opsional)...",
      hint: "Pilih area dan nomor meja, lalu tunggu konfirmasi ketersediaan.",
      quantityRequired: true
    },
    "Pesan & Reservasi": {
      date: "Tanggal kedatangan",
      time: "Jam kedatangan",
      quantity: "Jumlah tamu",
      quantityPlaceholder: "Contoh: 4 orang",
      note: "Catatan menu",
      notePlaceholder: "Preferensi menu atau catatan kunjungan lainnya...",
      hint: "Pilih menu sekaligus area dan nomor meja untuk kunjungan langsung.",
      quantityRequired: true
    },
    "Pesan Antar": {
      date: "Tanggal pengantaran",
      time: "Perkiraan waktu pengantaran",
      quantity: "Jumlah gelas / porsi",
      quantityPlaceholder: "Contoh: 2 gelas atau 1 porsi",
      note: "Catatan pesanan",
      notePlaceholder: "Preferensi rasa atau catatan untuk pesanan...",
      hint: "Masukkan alamat penerima. Jangkauan dan biaya antar akan dikonfirmasi melalui WhatsApp."
    }
  };

  const updateRsvpFieldCopy = () => {
    const copy = fieldCopy[serviceSelect?.value] || fieldCopy["Pesan Minuman"];
    const isDelivery = serviceSelect?.value === "Pesan Antar";
    const isReservation = serviceSelect?.value === "Reservasi Meja" || serviceSelect?.value === "Pesan & Reservasi";
    const isMenuOnly = serviceSelect?.value === "Pesan Minuman" || isDelivery;
    const hasCartItems = Object.keys(cart).length > 0;
    if (dateLabel) dateLabel.textContent = copy.date;
    if (timeLabel) timeLabel.textContent = copy.time;
    if (quantityLabel) {
      quantityLabel.textContent = hasCartItems && isMenuOnly
        ? "Jumlah menu tambahan (opsional)"
        : copy.quantity;
    }
    if (quantityInput) {
      quantityInput.placeholder = hasCartItems && isMenuOnly
        ? "Menu dari keranjang sudah tercatat"
        : copy.quantityPlaceholder;
    }
    if (quantityInput) quantityInput.required = Boolean(copy.quantityRequired || !hasCartItems);
    if (noteLabel) noteLabel.textContent = copy.note;
    if (noteInput) noteInput.placeholder = copy.notePlaceholder;
    if (typeHint) typeHint.textContent = copy.hint;
    if (deliveryFields) deliveryFields.hidden = !isDelivery;
    if (tableFields) tableFields.hidden = !isReservation;
    [deliveryPhoneInput, deliveryAddressInput].forEach((input) => {
      if (!input) return;
      input.disabled = !isDelivery;
      input.required = isDelivery;
    });
    [roomSelect, tableSelect].forEach((input) => {
      if (!input) return;
      input.disabled = !isReservation;
      input.required = isReservation;
    });
  };

  if (dateInput) {
    const today = new Date();
    dateInput.min = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
  }
  serviceSelect?.addEventListener("change", updateRsvpFieldCopy);
  document.addEventListener("kopi-kita:cart-updated", updateRsvpFieldCopy);
  updateRsvpFieldCopy();

  if (new URLSearchParams(window.location.search).get("from") === "menu") {
    try {
      const transferredName = sessionStorage.getItem("kopi-kita-order-name");
      if (transferredName && nameInput) nameInput.value = transferredName;
      sessionStorage.removeItem("kopi-kita-order-name");
    } catch (error) {
      console.warn("Nama pemesan dari halaman Menu tidak dapat dipindahkan.", error);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#rsvp-name")?.value.trim() || "Tamu Kopi Kita";
    const service = form.querySelector("#rsvp-type")?.value || "Pesan Minuman";
    const serviceLabel = form.querySelector("#rsvp-type option:checked")?.textContent.trim() || service;
    const time = timeInput?.value.trim() || "Belum ditentukan";
    const quantity = quantityInput?.value.trim() || "Belum ditentukan";
    const quantityDescription = quantityLabel?.textContent.trim() || "Jumlah tamu / gelas";
    const noteDescription = noteLabel?.textContent.trim() || "Catatan";
    const note = noteInput?.value.trim() || "Tidak ada catatan tambahan";
    const isDelivery = service === "Pesan Antar";
    const isReservation = service === "Reservasi Meja" || service === "Pesan & Reservasi";
    const room = roomSelect?.value || "";
    const table = tableSelect?.value || "";
    const selectedItems = Object.entries(cart).filter(([id]) => products[id]);
    const deliveryPhone = deliveryPhoneInput?.value.trim() || "";
    const deliveryAddress = deliveryAddressInput?.value.trim() || "";
    const deliveryLandmark = deliveryLandmarkInput?.value.trim() || "";
    const menuSubtotal = selectedItems.reduce((sum, [id, count]) => sum + products[id].price * count, 0);
    const highestDrinkPrice = selectedItems.reduce((highest, [id]) => {
      const product = products[id];
      return product.unit === "porsi" ? highest : Math.max(highest, product.price);
    }, 0);
    const voucherResult = window.KopiKitaVoucher
      ? window.KopiKitaVoucher.calculateDiscount(menuSubtotal, highestDrinkPrice)
      : { voucher: null, discount: 0, eligible: false, message: "" };
    const voucherLines = voucherResult.voucher
      ? [
        `Voucher: ${voucherResult.voucher.code} — ${voucherResult.voucher.title}`,
        voucherResult.eligible
          ? `Diskon: -${formatRupiah(voucherResult.discount)}`
          : `Diskon belum diterapkan: ${voucherResult.message}`
      ]
      : [];

    const message = [
      "Halo Kopi Kita! Saya ingin mengajukan:",
      "",
      `Keperluan: ${serviceLabel}`,
      `Nama: ${name}`,
      `${dateLabel?.textContent.trim() || "Tanggal"}: ${dateInput?.value || "Belum ditentukan"}`,
      ...(isReservation ? [`Ruangan: ${room}`, `Nomor meja: ${table}`] : []),
      ...(isDelivery ? [
        `Nomor telepon penerima: ${deliveryPhone}`,
        `Alamat pengantaran: ${deliveryAddress}`,
        ...(deliveryLandmark ? [`Patokan: ${deliveryLandmark}`] : []),
        "Jangkauan dan biaya antar: mohon dikonfirmasi"
      ] : []),
      `${timeLabel?.textContent.trim() || "Perkiraan waktu"}: ${time}`,
      ...(quantity !== "Belum ditentukan" ? [`${quantityDescription}: ${quantity}`] : []),
      ...(selectedItems.length ? [
        "Menu dari keranjang:",
        ...selectedItems.map(([id, count]) => `- ${products[id].name} x${count} — ${formatRupiah(products[id].price * count)}`),
        `Subtotal menu: ${formatRupiah(menuSubtotal)}`,
        ...voucherLines,
        `Total menu: ${formatRupiah(menuSubtotal - voucherResult.discount)}`
      ] : []),
      `${noteDescription}: ${note}`,
      "",
      "Mohon konfirmasi ketersediaan dan detailnya. Terima kasih!"
    ].join("\n");

    const url = `https://wa.me/6289527907852?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Tinjau pesannya, lalu tekan Kirim di WhatsApp.");
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const topicPanels = [...form.querySelectorAll("[data-contact-topic-panel]")];
  const menuSelector = form.querySelector("[data-contact-menu-selector]");
  const messageInput = form.querySelector("#contact-message");
  const menuTopics = new Set([
    "Keluhan Pelanggan",
    "Masukan tentang Menu",
    "Pesanan atau Menu"
  ]);
  const messagePlaceholders = {
    "Keluhan Pelanggan": "Ceritakan keluhan yang kamu alami dan tindak lanjut yang diharapkan...",
    "Masukan tentang Menu": "Ceritakan menu yang ingin kamu beri masukan...",
    "Masukan tentang Pelayanan": "Ceritakan pelayanan yang ingin kamu sampaikan...",
    "Kepuasan Pelanggan": "Bagikan hal yang membuatmu puas atau masukan lainnya...",
    "Pertanyaan Umum": "Tuliskan pertanyaanmu agar tim kami dapat membantu...",
    "Reservasi Meja": "Tambahkan catatan reservasi lainnya bila perlu. Tanggal, waktu, jumlah tamu, ruangan, dan nomor meja diisi pada detail di atas...",
    "Pesanan atau Menu": "Tuliskan pesanan atau detail menu yang ingin ditanyakan...",
    "Kerja Sama": "Tambahkan hal lain yang perlu tim kami ketahui tentang rencana kerja sama...",
    "Acara Khusus": "Ceritakan rencana acara, tanggal, dan kebutuhanmu..."
  };
  const reservationFields = [
    form.querySelector("#contact-reservation-date"),
    form.querySelector("#contact-reservation-time"),
    form.querySelector("#contact-reservation-guests"),
    form.querySelector("#contact-reservation-room"),
    form.querySelector("#contact-reservation-table")
  ].filter(Boolean);
  const updateContactTopic = () => {
    const topic = form.querySelector('input[name="feedbackType"]:checked')?.value || "Pertanyaan Umum";
    const isReservation = topic === "Reservasi Meja";
    topicPanels.forEach((panel) => {
      panel.hidden = panel.dataset.contactTopicPanel !== topic;
    });
    reservationFields.forEach((field) => {
      field.disabled = !isReservation;
      field.required = isReservation;
    });
    if (menuSelector) {
      menuSelector.hidden = !menuTopics.has(topic);
    }

    if (messageInput) {
      messageInput.placeholder = messagePlaceholders[topic] || "Tuliskan pesan dan kebutuhanmu...";
    }
  };
  form.querySelectorAll('input[name="feedbackType"]').forEach((input) => {
    input.addEventListener("change", updateContactTopic);
  });
  updateContactTopic();

  const progressLinks = [...form.querySelectorAll(".contact-form-progress a")];
  const progressTargets = progressLinks
    .map((link) => form.querySelector(link.hash))
    .filter(Boolean);

  const setCurrentProgressLink = (activeLink) => {
    progressLinks.forEach((link) => {
      const isActive = link === activeLink;
      link.classList.toggle("is-current", isActive);
      if (isActive) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
  };

  progressLinks.forEach((link) => {
    link.addEventListener("click", () => setCurrentProgressLink(link));
  });

  if ("IntersectionObserver" in window && progressTargets.length === progressLinks.length) {
    const progressObserver = new IntersectionObserver((entries) => {
      const activeTarget = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]?.target;
      if (!activeTarget) return;
      const activeLink = progressLinks.find((link) => link.hash === `#${activeTarget.id}`);
      if (activeLink) setCurrentProgressLink(activeLink);
    }, { rootMargin: "-140px 0px -60% 0px" });
    progressTargets.forEach((target) => progressObserver.observe(target));
  }

  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  ["contact-complaint-date", "contact-service-date", "contact-satisfaction-date"]
    .forEach((id) => {
      const input = form.querySelector(`#${id}`);
      if (input) input.max = localDate;
    });
  ["contact-reservation-date", "contact-order-date", "contact-event-date"]
    .forEach((id) => {
      const input = form.querySelector(`#${id}`);
      if (input) input.min = localDate;
    });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#contact-name")?.value.trim() || "Pengunjung Kopi Kita";
    const email = form.querySelector("#contact-email")?.value.trim() || "-";
    const feedbackType = form.querySelector('input[name="feedbackType"]:checked')?.value || "Pertanyaan Umum";
    const activePanel = topicPanels.find((panel) => panel.dataset.contactTopicPanel === feedbackType);
    const topicDetails = activePanel
      ? [...activePanel.querySelectorAll(".contact-field")].flatMap((field) => {
        const label = field.querySelector("label, .contact-label")?.textContent.trim();
        return [...field.querySelectorAll("input, select, textarea")]
          .filter((input) => input.type !== "file" && input.type !== "checkbox" && (input.type !== "radio" || input.checked))
          .map((input) => ({ label, value: input.value.trim() }))
          .filter((item) => item.label && item.value);
      })
      : [];
    const menu = menuTopics.has(feedbackType)
      ? [...form.querySelectorAll('input[name="menu"]:checked')].map((input) => input.value)
      : [];
    const message = form.querySelector("#contact-message")?.value.trim() || "-";

    const text = [
      "Halo Kopi Kita!",
      "",
      `Nama: ${name}`,
      `Email / kontak: ${email}`,
      `Jenis pesan: ${feedbackType}`,
      ...topicDetails.map((item) => `${item.label}: ${item.value}`),
      ...(menu.length ? [`Menu terkait: ${menu.join(", ")}`] : []),
      "",
      `Detail: ${message}`,
      "",
      "Mohon dibantu tindak lanjutnya. Terima kasih!"
    ].join("\n");

    window.open(`https://wa.me/6289527907852?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    showToast("Pesanmu sedang dibuka di WhatsApp...");
  });
}

document.addEventListener("kopi-kita:voucher-change", renderCart);
customerNameInput?.addEventListener("input", () => {
  customerNameInput.setCustomValidity(customerNameInput.value.trim() ? "" : "Masukkan nama pemesan.");
  renderCart(false);
});
checkoutButton?.addEventListener("click", (event) => {
  if (document.body.classList.contains("rsvp-page")) {
    event.preventDefault();
    closeCart();
    document.getElementById("rsvp-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (customerNameInput?.value.trim()) return;
  event.preventDefault();
  customerNameInput?.reportValidity();
  customerNameInput?.focus();
});
renderCart();
initLoaderAndTransitions();
initParallax();
initGlassy3DCarousel();
initRsvpForm();
initContactForm();
