const contactMenuItems = window.KopiKitaMenuItems;
const contactMenuGrid = document.getElementById("contact-menu-grid");
const contactMenuSearch = document.getElementById("contact-menu-search");
const contactMenuEmpty = document.getElementById("contact-menu-empty");
const contactMenuSelection = document.getElementById("contact-menu-selection");
const contactMenuClear = document.getElementById("contact-menu-clear");
const contactMenuFilterButtons = [...document.querySelectorAll("[data-contact-menu-filter]")];

if (!Array.isArray(contactMenuItems) || !contactMenuGrid || !contactMenuSearch ||
    !contactMenuEmpty || !contactMenuSelection || !contactMenuClear) {
  throw new Error("Daftar menu untuk formulir kontak tidak dapat dimuat.");
}

const contactMenuCurrency = new Intl.NumberFormat("id-ID");

function updateContactMenuSelection() {
  const selected = [...contactMenuGrid.querySelectorAll('input[name="menu"]:checked')]
    .map((input) => input.value);
  contactMenuSelection.textContent = selected.length
    ? `${selected.length} menu dipilih: ${selected.join(", ")}`
    : "Belum ada menu dipilih.";
  contactMenuClear.hidden = selected.length === 0;
}

function filterContactMenuItems() {
  const activeFilter = contactMenuFilterButtons.find((button) => button.getAttribute("aria-pressed") === "true")
    ?.dataset.contactMenuFilter || "all";
  const query = contactMenuSearch.value.trim().toLocaleLowerCase("id-ID");
  let visibleCount = 0;

  for (const card of contactMenuGrid.children) {
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = !query || card.dataset.name.toLocaleLowerCase("id-ID").includes(query);
    card.hidden = !matchesFilter || !matchesSearch;
    if (!card.hidden) visibleCount += 1;
  }
  contactMenuEmpty.hidden = visibleCount > 0;
}

function createContactMenuCard(item) {
  const card = document.createElement("label");
  card.className = "contact-product-card";
  card.dataset.category = item.category;
  card.dataset.name = item.name;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "menu";
  checkbox.value = item.name;
  checkbox.setAttribute("aria-label", item.name);
  checkbox.addEventListener("change", () => {
    card.classList.toggle("is-selected", checkbox.checked);
    updateContactMenuSelection();
  });

  const image = document.createElement("img");
  image.src = item.image;
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";

  const details = document.createElement("span");
  details.className = "contact-product-details";
  const name = document.createElement("span");
  name.className = "contact-product-name";
  name.textContent = item.name;
  const price = document.createElement("span");
  price.className = "contact-product-price";
  price.textContent = `Rp${contactMenuCurrency.format(item.price)} / ${item.unit}`;
  details.append(name, price);

  const checkmark = document.createElement("span");
  checkmark.className = "contact-product-check";
  checkmark.setAttribute("aria-hidden", "true");
  checkmark.textContent = "✓";

  card.append(checkbox, image, details, checkmark);
  return card;
}

const contactMenuFragment = document.createDocumentFragment();
contactMenuItems.forEach((item) => contactMenuFragment.append(createContactMenuCard(item)));
contactMenuGrid.append(contactMenuFragment);

contactMenuFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    contactMenuFilterButtons.forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.setAttribute("aria-pressed", String(active));
      filterButton.classList.toggle("is-active", active);
    });
    filterContactMenuItems();
  });
});

contactMenuSearch.addEventListener("input", filterContactMenuItems);
contactMenuClear.addEventListener("click", () => {
  contactMenuGrid.querySelectorAll('input[name="menu"]:checked')
    .forEach((input) => { input.checked = false; });
  updateContactMenuSelection();
});

filterContactMenuItems();
