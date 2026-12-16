const menuItems = [
  {
    id: "caramel-latte",
    name: "Caramel Latte",
    category: "coffee",
    categoryLabel: "LATTE",
    badge: "Favorit",
    price: 20000,
    unit: "gelas",
    description: "Espresso lembut berpadu susu segar dan sirup karamel hangat dengan rasa manis yang seimbang.",
    image: "../assets/images/Kopi Kita Caramel Latte Delight.png",
    featured: true
  },
  {
    id: "mocha",
    name: "Mocha",
    category: "coffee",
    categoryLabel: "CHOCOLATE COFFEE",
    badge: "Manis & kaya",
    price: 20000,
    unit: "gelas",
    description: "Harmoni espresso pekat dan cokelat klasik dengan krim lembut di atasnya, pas untuk pencinta rasa kaya.",
    image: "../assets/images/Kopi Kita Mocha.png",
    featured: true
  },
  {
    id: "americano",
    name: "Americano",
    category: "coffee",
    categoryLabel: "KOPI HITAM",
    badge: "Kopi hitam",
    price: 19000,
    unit: "gelas",
    description: "Seduhan espresso murni yang bersih dan tegas, menonjolkan aroma biji kopi panggang tanpa tambahan gula.",
    image: "../assets/images/Americano.png",
    featured: true
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    category: "coffee",
    categoryLabel: "MILK COFFEE",
    badge: "Klasik",
    price: 18000,
    unit: "gelas",
    description: "Keseimbangan klasik antara espresso berkarakter, susu hangat, dan microfoam tebal bertabur cokelat.",
    image: "../assets/images/cappuccino-latte-art.png",
    featured: false
  },
  {
    id: "taro-latte",
    name: "Taro Latte",
    category: "non-coffee",
    categoryLabel: "TARO LATTE",
    badge: "Non-kopi",
    price: 20000,
    unit: "gelas",
    description: "Rasa talas lembut dengan tekstur creamy dan manis ringan, menyegarkan untuk dinikmati kapan saja.",
    image: "../assets/images/Taro Latte.jpeg",
    featured: false
  },
  {
    id: "pandan-latte",
    name: "Pandan Latte",
    category: "non-coffee",
    categoryLabel: "SIGNATURE NON-COFFEE",
    badge: "Baru",
    price: 20000,
    unit: "gelas",
    description: "Wangi pandan alami berpadu susu creamy yang ringan, menghadirkan sensasi manis tropis yang menenangkan.",
    image: "../assets/images/pandan-latte.jpg",
    featured: false
  },
  {
    id: "milk-oreo",
    name: "Milk Oreo",
    category: "non-coffee",
    categoryLabel: "CREAMY MILK",
    badge: "Baru",
    price: 20000,
    unit: "gelas",
    description: "Susu dingin segar dengan remahan biskuit Oreo melimpah, renyah dan manis di setiap tegukan.",
    image: "../assets/images/milk-oreo.jpg",
    featured: false
  },
  {
    id: "red-velvet",
    name: "Red Velvet",
    category: "non-coffee",
    categoryLabel: "VELVET SERIES",
    badge: "Baru",
    price: 20000,
    unit: "gelas",
    description: "Perpaduan cokelat ringan dan sentuhan vanila lembut dengan warna merah elegan yang memikat.",
    image: "../assets/images/red-velvet.jpg",
    featured: false
  },
  {
    id: "es-cokelat-susu",
    name: "Chocolate Milk",
    category: "non-coffee",
    categoryLabel: "CHOCOLATE MILK",
    badge: "Baru",
    price: 15000,
    unit: "gelas",
    description: "Susu cokelat dingin dengan rasa cokelat pekat dan es batu, manisnya seimbang.",
    image: "../assets/images/es-cokelat-susu.png",
    featured: false
  },
  {
    id: "es-teh-original",
    name: "Es Teh Original",
    category: "tea",
    categoryLabel: "TEH",
    badge: "Segar",
    price: 8000,
    unit: "gelas",
    description: "Teh hitam dingin dengan es batu, segar dan ringan untuk menemani obrolan.",
    image: "../assets/images/es-teh-original.png",
    featured: false
  },
  {
    id: "es-lemon-tea",
    name: "Es Lemon Tea",
    category: "tea",
    categoryLabel: "LEMON TEA",
    badge: "Citrus",
    price: 12000,
    unit: "gelas",
    description: "Teh hitam dingin dengan lemon segar, menghadirkan rasa manis-asam yang menyegarkan.",
    image: "../assets/images/es-lemon-tea.png",
    featured: false
  },
  {
    id: "es-milk-tea",
    name: "Es Milk Tea",
    category: "tea",
    categoryLabel: "MILK TEA",
    badge: "Creamy",
    price: 15000,
    unit: "gelas",
    description: "Teh hitam berpadu susu creamy dengan rasa manis seimbang dan es batu.",
    image: "../assets/images/es-milk-tea.png",
    featured: false
  },
  {
    id: "roti-bakar-cokelat-keju",
    name: "Roti Bakar Cokelat Keju",
    category: "snack",
    categoryLabel: "MAKANAN",
    badge: "Camilan",
    price: 10000,
    unit: "porsi",
    description: "Roti panggang renyah di luar dan empuk di dalam, dilumuri saus cokelat manis serta parutan keju gurih.",
    image: "../assets/images/roti-bakar-cokelat-keju.jpeg",
    featured: false
  },
  {
    id: "kentang-goreng",
    name: "Kentang Goreng",
    category: "snack",
    categoryLabel: "MAKANAN",
    badge: "Camilan",
    price: 10000,
    unit: "porsi",
    description: "Potongan kentang goreng keemasan yang garing di luar dan lembut di dalam, lengkap dengan saus cocol.",
    image: "../assets/images/kentang-goreng.jpeg",
    featured: false
  },
  {
    id: "pisang-cokelat-lumer",
    name: "Pisang Cokelat Lumer",
    category: "snack",
    categoryLabel: "CAMILAN MANIS",
    badge: "Manis",
    price: 12000,
    unit: "porsi",
    description: "Pisang goreng renyah dengan isian cokelat lumer dan siraman cokelat.",
    image: "../assets/images/pisang-cokelat-lumer.png",
    featured: false
  },
  {
    id: "mozzarella-sticks",
    name: "Mozzarella Sticks",
    category: "snack",
    categoryLabel: "CAMILAN GURIH",
    badge: "Gurih",
    price: 15000,
    unit: "porsi",
    description: "Stik mozzarella berbalut tepung renyah, disajikan dengan saus cocol.",
    image: "../assets/images/mozzarella-sticks.png",
    featured: false
  },
  {
    id: "donat-cokelat",
    name: "Donat Cokelat",
    category: "dessert",
    categoryLabel: "DESSERT",
    badge: "Camilan manis",
    price: 10000,
    unit: "porsi",
    description: "Donat klasik bertekstur empuk dengan lapisan glasir cokelat pekat, teman serasi untuk kopi hitam.",
    image: "../assets/images/donat-cokelat.jpeg",
    featured: false
  },
  {
    id: "brownie-cokelat",
    name: "Brownies Cokelat",
    category: "dessert",
    categoryLabel: "BROWNIES",
    badge: "Cokelat",
    price: 10000,
    unit: "porsi",
    description: "Brownies cokelat lembut dengan taburan meses dan lapisan cokelat yang manis.",
    image: "../assets/images/brownie-cokelat.png",
    featured: false
  },
  {
    id: "croissant-cokelat",
    name: "Croissant Cokelat",
    category: "dessert",
    categoryLabel: "PASTRY",
    badge: "Baru",
    price: 12000,
    unit: "porsi",
    description: "Croissant berlapis renyah dengan siraman cokelat dan taburan meses.",
    image: "../assets/images/croissant-cokelat.png",
    featured: false
  },
  {
    id: "lava-cake-cokelat",
    name: "Lava Cake Cokelat",
    category: "dessert",
    categoryLabel: "LAVA CAKE",
    badge: "Lumer",
    price: 15000,
    unit: "porsi",
    description: "Kue cokelat lembut dengan bagian tengah cokelat lumer yang nikmat disantap hangat.",
    image: "../assets/images/lava-cake-cokelat.png",
    featured: false
  }
];

const itemMap = Object.fromEntries(menuItems.map((item) => [item.id, item]));
const storageKey = "kopi-kita-cart";
const cart = loadMenuCart();

const featuredGrid = document.getElementById("featured-products");
const productGrid = document.getElementById("menu-product-grid");
const emptyState = document.getElementById("menu-empty-state");
const catalogCount = document.getElementById("catalog-count");
const showMoreBtn = document.getElementById("show-more");
const filterButtons = [...document.querySelectorAll(".menu-filter")];

const cartDrawer = document.getElementById("menu-cart-drawer");
const cartBackdrop = document.getElementById("menu-cart-backdrop");
const cartItemsEl = document.getElementById("menu-cart-items");
const cartEmptyEl = document.getElementById("menu-cart-empty");
const cartTotalEl = document.getElementById("menu-cart-total");
const cartSubtotalEl = document.getElementById("menu-cart-subtotal");
const cartSummaryEl = document.querySelector(".menu-cart-summary");
const cartVoucherEl = document.getElementById("menu-cart-voucher");
const cartVoucherLabelEl = document.getElementById("menu-voucher-label");
const cartVoucherDiscountEl = document.getElementById("menu-voucher-discount");
const cartQrisEl = document.getElementById("menu-cart-qris");
const checkoutEl = document.getElementById("menu-checkout");
const customerNameInput = document.getElementById("menu-customer-name");
const drawerCountEl = document.getElementById("drawer-item-count");
const cartCountEl = document.querySelector(".menu-cart-count");
const cartTriggerEl = document.querySelector(".menu-cart-trigger");
const toastEl = document.getElementById("menu-toast");

let activeCategory = "all";
let expanded = false;
let toastTimer;

function loadMenuCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const normalizedCart = {};
    for (const [savedId, qty] of Object.entries(raw)) {
      const id = savedId === "matcha-latte" ? "cappuccino" : savedId;
      if (!itemMap[id] || !Number.isInteger(qty) || qty <= 0) continue;
      normalizedCart[id] = Math.min((normalizedCart[id] || 0) + Math.min(qty, 99), 99);
    }
    return normalizedCart;
  } catch {
    return {};
  }
}

function saveMenuCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    showMenuToast("Keranjang gagal disimpan di perangkat ini.");
  }
}

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

function showMenuToast(message) {
  if (!toastEl) return;
  window.clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
}

function renderFeatured() {
  if (!featuredGrid) return;
  const featured = menuItems.filter((item) => item.featured).slice(0, 3);
  featuredGrid.innerHTML = featured.map((item) => `
    <article class="featured-card">
      <div class="featured-photo">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="featured-info">
        <div>
          <p class="menu-eyebrow">${item.categoryLabel}</p>
          <h2>${item.name}</h2>
          <p>${item.description}</p>
        </div>
        <div class="featured-bottom">
          <strong>${formatRupiah(item.price)}</strong>
          <button class="featured-order" type="button" data-add="${item.id}">+ Keranjang</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCatalog() {
  if (!productGrid) return;
  const filtered = activeCategory === "all"
    ? menuItems
    : menuItems.filter((item) => item.category === activeCategory);

  const visibleLimit = 8;
  const visibleItems = expanded ? filtered : filtered.slice(0, visibleLimit);

  if (catalogCount) {
    catalogCount.textContent = `Menampilkan ${visibleItems.length} dari ${filtered.length} menu`;
  }

  if (emptyState) {
    emptyState.hidden = filtered.length > 0;
  }

  productGrid.innerHTML = visibleItems.map((item) => `
    <article class="menu-product-card" data-id="${item.id}">
      <button class="menu-product-photo" type="button" aria-label="Foto ${item.name}">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <span class="menu-product-badge">${item.badge}</span>
      </button>
      <div class="menu-product-info">
        <p class="menu-product-category">${item.categoryLabel}</p>
        <div class="menu-product-title-row">
          <h3>${item.name}</h3>
          <span class="menu-product-price">${formatRupiah(item.price)}</span>
        </div>
        <p class="menu-product-description">${item.description}</p>
        <div class="menu-product-actions">
          <button class="menu-quick-order" type="button" data-add="${item.id}">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="10" cy="19" r="1.3" fill="currentColor"/>
              <circle cx="18" cy="19" r="1.3" fill="currentColor"/>
            </svg>
            <span>Tambah ke Keranjang</span>
          </button>
        </div>
      </div>
    </article>
  `).join("");

  if (showMoreBtn) {
    const hasMore = filtered.length > visibleLimit;
    showMoreBtn.hidden = !hasMore;
    showMoreBtn.setAttribute("aria-expanded", String(expanded));
    showMoreBtn.innerHTML = expanded
      ? 'Tampilkan Lebih Sedikit <span aria-hidden="true">↑</span>'
      : 'Lihat Menu Lainnya <span aria-hidden="true">↓</span>';
  }
}

function createCheckoutUrl(entries, subtotal, voucherResult, customerName) {
  const lines = entries.map(([id, qty]) => {
    const item = itemMap[id];
    return `- ${item.name} x${qty} — ${formatRupiah(item.price * qty)}`;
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
    "Mohon konfirmasi ketersediaan menu dan biaya pengantaran.",
    "Setelah pesanan dikonfirmasi, mohon kirimkan QRIS untuk pembayaran. Terima kasih!"
  ].join("\n");
  return `https://wa.me/6289527907852?text=${encodeURIComponent(message)}`;
}

function renderMenuCart(renderItems = true) {
  const entries = Object.entries(cart);
  const customerName = customerNameInput?.value.trim() || "";
  const totalItems = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const totalPrice = entries.reduce((sum, [id, qty]) => sum + itemMap[id].price * qty, 0);
  const highestDrinkPrice = entries.reduce((highest, [id]) => {
    const item = itemMap[id];
    return item.unit === "porsi" ? highest : Math.max(highest, item.price);
  }, 0);
  const voucherResult = window.KopiKitaVoucher
    ? window.KopiKitaVoucher.calculateDiscount(totalPrice, highestDrinkPrice)
    : { voucher: null, discount: 0, eligible: false, message: "" };

  if (cartCountEl) cartCountEl.textContent = String(totalItems);
  if (cartTriggerEl) cartTriggerEl.setAttribute("aria-label", `Buka keranjang, ${totalItems} produk`);
  if (drawerCountEl) drawerCountEl.textContent = `${totalItems} item`;
  if (cartSubtotalEl) cartSubtotalEl.textContent = formatRupiah(totalPrice);
  if (cartTotalEl) cartTotalEl.textContent = formatRupiah(totalPrice - voucherResult.discount);
  if (cartVoucherEl) {
    cartVoucherEl.hidden = !voucherResult.voucher;
    if (cartVoucherLabelEl && voucherResult.voucher) {
      const expiry = window.KopiKitaVoucher.formatExpiry(voucherResult.voucher.expiresAt);
      cartVoucherLabelEl.textContent = voucherResult.eligible
        ? `Voucher ${voucherResult.voucher.code} · sampai ${expiry}`
        : `Voucher ${voucherResult.voucher.code} · syarat belum terpenuhi · sampai ${expiry}`;
    }
    if (cartVoucherDiscountEl) cartVoucherDiscountEl.textContent = `−${formatRupiah(voucherResult.discount)}`;
  }
  if (cartEmptyEl) cartEmptyEl.hidden = entries.length > 0;
  if (cartSummaryEl) cartSummaryEl.hidden = entries.length === 0;
  if (cartQrisEl) cartQrisEl.hidden = entries.length === 0;
  if (cartItemsEl) cartItemsEl.hidden = entries.length === 0;
  if (cartItemsEl && renderItems) {
    const itemsHeading = entries.length
      ? `<div class="menu-cart-items-heading"><span>Daftar pesanan</span><span>${totalItems} item</span></div>`
      : "";
    const cartBanner = entries.length
      ? `<figure class="cart-brand-banner">
          <img src="../assets/images/kopi-kita-coffee-cart-banner.png" alt="Keranjang berisi racikan Kopi Kita di atas meja kayu" loading="lazy">
          <figcaption>
            <span class="menu-eyebrow">KOPI KITA · TEMAN CERITA</span>
            <h3>Hangatkan ceritamu.</h3>
            <p>Racikan pilihanmu siap menemani waktu yang berarti.</p>
          </figcaption>
        </figure>`
      : "";
    cartItemsEl.innerHTML = `${cartBanner}${itemsHeading}${entries.map(([id, qty]) => {
      const item = itemMap[id];
      return `
        <article class="menu-cart-line">
          <img class="menu-cart-thumb" src="${item.image}" alt="${item.name}" loading="lazy">
          <div class="menu-cart-line-content">
            <div class="menu-cart-line-top">
              <div>
                <h3>${item.name}</h3>
                <p>${formatRupiah(item.price)} / ${item.unit}</p>
              </div>
              <strong class="menu-cart-line-total">${formatRupiah(item.price * qty)}</strong>
            </div>
            <div class="menu-cart-line-bottom">
              <div class="menu-quantity-control">
                <button type="button" data-cart-action="decrease" data-id="${id}" aria-label="Kurangi ${item.name}">−</button>
                <span>${qty}</span>
                <button type="button" data-cart-action="increase" data-id="${id}" aria-label="Tambah ${item.name}">+</button>
              </div>
              <button class="menu-remove-item" type="button" data-cart-action="remove" data-id="${id}">Hapus</button>
            </div>
          </div>
        </article>
      `;
    }).join("")}`;
  }

  if (checkoutEl) {
    const canCheckout = entries.length > 0 && Boolean(customerName);
    checkoutEl.classList.toggle("is-disabled", !canCheckout);
    checkoutEl.setAttribute("aria-disabled", String(!canCheckout));
    checkoutEl.href = canCheckout
      ? createCheckoutUrl(entries, totalPrice, voucherResult, customerName)
      : "#";
  }
}

function addItemToCart(id) {
  if (!itemMap[id]) return;
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveMenuCart();
  renderMenuCart();
  const card = productGrid?.querySelector(`.menu-product-card[data-id="${id}"]`);
  if (card) {
    card.classList.remove("is-added");
    requestAnimationFrame(() => card.classList.add("is-added"));
  }
  showMenuToast(`${itemMap[id].name} ditambahkan ke keranjang!`);
}

function openMenuCart() {
  if (!cartDrawer || !cartBackdrop) return;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop.hidden = false;
  requestAnimationFrame(() => cartBackdrop.classList.add("is-visible"));
  document.body.classList.add("menu-drawer-open");
}

function closeMenuCart() {
  if (!cartDrawer || !cartBackdrop) return;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.classList.remove("is-visible");
  document.body.classList.remove("menu-drawer-open");
  window.setTimeout(() => {
    if (!cartDrawer.classList.contains("is-open")) cartBackdrop.hidden = true;
  }, 260);
}

function initPageTransitions() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const markReady = () => {
    document.body.classList.remove("page-leaving");
    document.body.classList.add("page-ready");
  };
  requestAnimationFrame(markReady);
  window.addEventListener("pageshow", markReady);
  if (prefersReducedMotion) return;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    const rawHref = link.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("#")) return;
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

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category || "all";
    expanded = false;
    filterButtons.forEach((other) => {
      const isActive = other === btn;
      other.classList.toggle("is-active", isActive);
      other.setAttribute("aria-pressed", String(isActive));
    });
    renderCatalog();
  });
});

if (showMoreBtn) {
  showMoreBtn.addEventListener("click", () => {
    expanded = !expanded;
    renderCatalog();
  });
}

document.addEventListener("click", (event) => {
  const addTarget = event.target.closest("[data-add]");
  if (addTarget) addItemToCart(addTarget.dataset.add);

  const actionTarget = event.target.closest("[data-cart-action]");
  if (actionTarget) {
    const { cartAction, id } = actionTarget.dataset;
    if (!itemMap[id]) return;
    if (cartAction === "increase") cart[id] = Math.min((cart[id] || 0) + 1, 99);
    if (cartAction === "decrease") {
      if (cart[id] > 1) cart[id] -= 1;
      else delete cart[id];
    }
    if (cartAction === "remove") delete cart[id];
    saveMenuCart();
    renderMenuCart();
  }

  if (event.target.closest(".menu-cart-trigger")) openMenuCart();
  if (event.target.closest(".menu-drawer-close") || event.target === cartBackdrop || event.target.closest(".menu-continue")) {
    closeMenuCart();
  }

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
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenuCart();
});

const yearEl = document.getElementById("menu-year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

document.addEventListener("kopi-kita:voucher-change", renderMenuCart);
customerNameInput?.addEventListener("input", () => {
  customerNameInput.setCustomValidity(customerNameInput.value.trim() ? "" : "Masukkan nama pemesan.");
  renderMenuCart(false);
});
checkoutEl?.addEventListener("click", (event) => {
  if (customerNameInput?.value.trim()) return;
  event.preventDefault();
  customerNameInput?.reportValidity();
  customerNameInput?.focus();
});
initPageTransitions();
renderFeatured();
renderCatalog();
renderMenuCart();
