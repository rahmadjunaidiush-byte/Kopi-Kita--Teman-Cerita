(() => {
  const storageKey = "kopi-kita-active-voucher";
  const validityDuration = 3 * 24 * 60 * 60 * 1000;
  const vouchers = {
    TEMAN10: {
      code: "TEMAN10",
      title: "Teman Ngopi",
      description: "Diskon 10% untuk satu minuman pilihan.",
      terms: "Berlaku untuk satu minuman per transaksi.",
      type: "single-coffee-percent",
      value: 10
    },
    CERITA5000: {
      code: "CERITA5000",
      title: "Teman Cerita",
      description: "Potongan Rp5.000 untuk pesanan minimal Rp40.000.",
      terms: "Minimal belanja Rp40.000 dalam satu transaksi.",
      type: "fixed",
      value: 5000,
      minimum: 40000
    },
    EVENTKITA10: {
      code: "EVENTKITA10",
      title: "Momen Kopi Kita",
      description: "Diskon 10% untuk satu minuman saat event Kopi Kita, tanpa minimum belanja.",
      terms: "Berlaku untuk satu minuman per transaksi, tanpa minimum belanja.",
      type: "single-coffee-percent",
      value: 10
    }
  };
  let expiryTimer;
  let expiredVoucherCode = "";

  function getActive() {
    let storedValue;
    try {
      storedValue = localStorage.getItem(storageKey);
    } catch (error) {
      console.warn("Voucher aktif tidak dapat dibaca dari penyimpanan lokal.", error);
      return null;
    }

    if (!storedValue) return null;

    let claimRecord;
    try {
      claimRecord = JSON.parse(storedValue);
    } catch {
      if (vouchers[storedValue]) expiredVoucherCode = storedValue;
      removeStoredVoucher();
      return null;
    }

    const voucher = claimRecord && vouchers[claimRecord.code];
    if (
      !voucher
      || !Number.isFinite(claimRecord.claimedAt)
      || !Number.isFinite(claimRecord.expiresAt)
      || claimRecord.claimedAt > Date.now()
      || claimRecord.expiresAt !== claimRecord.claimedAt + validityDuration
    ) {
      console.warn("Data voucher tersimpan tidak valid; voucher dihapus.");
      removeStoredVoucher();
      return null;
    }

    if (claimRecord.expiresAt <= Date.now()) {
      expiredVoucherCode = voucher.code;
      removeStoredVoucher();
      return null;
    }

    return { ...voucher, claimedAt: claimRecord.claimedAt, expiresAt: claimRecord.expiresAt };
  }

  function removeStoredVoucher() {
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.error("Voucher kedaluwarsa tidak dapat dihapus dari penyimpanan lokal.", error);
    }
  }

  function claim(code) {
    const voucher = vouchers[code];
    if (!voucher) return { success: false, message: "Voucher tidak ditemukan." };

    const claimedAt = Date.now();
    const expiresAt = claimedAt + validityDuration;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ code: voucher.code, claimedAt, expiresAt }));
    } catch (error) {
      console.error("Voucher tidak dapat disimpan di perangkat ini.", error);
      return { success: false, message: "Voucher gagal disimpan. Coba aktifkan penyimpanan browser." };
    }

    expiredVoucherCode = "";
    const claimedVoucher = { ...voucher, claimedAt, expiresAt };
    const message = `Voucher ${voucher.code} berhasil diklaim. Berlaku 3 hari, sampai ${formatExpiry(expiresAt)}.`;
    syncVoucherUi(message);
    document.dispatchEvent(new Event("kopi-kita:voucher-change"));
    return { success: true, voucher: claimedVoucher, message };
  }

  function calculateDiscount(subtotal, highestCoffeePrice) {
    const voucher = getActive();
    if (!voucher) return { voucher: null, discount: 0, eligible: false, message: "" };

    if (voucher.type === "single-coffee-percent") {
      const eligible = highestCoffeePrice > 0;
      return {
        voucher,
        discount: eligible ? Math.round(highestCoffeePrice * voucher.value / 100) : 0,
        eligible,
        message: eligible ? "" : "Tambahkan minuman kopi ke keranjang untuk memakai voucher."
      };
    }

    const eligible = subtotal >= voucher.minimum;
    return {
      voucher,
      discount: eligible ? voucher.value : 0,
      eligible,
      message: eligible ? "" : `Belanja minimal ${formatRupiah(voucher.minimum)} untuk memakai voucher.`
    };
  }

  function formatExpiry(timestamp) {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(timestamp));
  }

  function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function updateClaimButtons(activeVoucher) {
    document.querySelectorAll("[data-claim-voucher]").forEach((button) => {
      const isActive = Boolean(activeVoucher && button.dataset.claimVoucher === activeVoucher.code);
      button.textContent = isActive ? "Voucher Aktif" : "Klaim Voucher";
      button.classList.toggle("is-claimed", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function syncVoucherUi(message) {
    const activeVoucher = getActive();
    updateClaimButtons(activeVoucher);

    const status = document.querySelector("#voucher-status");
    if (status) {
      if (message) {
        status.textContent = message;
      } else if (activeVoucher) {
        status.textContent = `Voucher ${activeVoucher.code} aktif sampai ${formatExpiry(activeVoucher.expiresAt)} (3 hari sejak klaim).`;
      } else if (expiredVoucherCode) {
        status.textContent = `Voucher ${expiredVoucherCode} sudah kedaluwarsa. Silakan klaim kembali jika promo masih tersedia.`;
      } else {
        status.textContent = "";
      }
      status.classList.toggle("is-error", false);
    }
    expiredVoucherCode = "";

    window.clearTimeout(expiryTimer);
    if (activeVoucher) {
      const delay = Math.max(0, activeVoucher.expiresAt - Date.now() + 1);
      expiryTimer = window.setTimeout(() => {
        syncVoucherUi();
        document.dispatchEvent(new Event("kopi-kita:voucher-change"));
      }, delay);
    }

    return activeVoucher;
  }

  window.KopiKitaVoucher = Object.freeze({ getActive, claim, calculateDiscount, formatExpiry });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-claim-voucher]");
    if (button) {
      const result = claim(button.dataset.claimVoucher);
      const status = document.querySelector("#voucher-status");
      if (!result.success && status) {
        status.textContent = result.message;
        status.classList.toggle("is-error", true);
      }
      return;
    }

    const checkoutButton = event.target.closest(".checkout-button, #menu-checkout");
    if (checkoutButton && checkoutButton.getAttribute("aria-disabled") !== "true" && !getActive()) {
      document.dispatchEvent(new Event("kopi-kita:voucher-change"));
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncVoucherUi();
      document.dispatchEvent(new Event("kopi-kita:voucher-change"));
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) {
      syncVoucherUi();
      document.dispatchEvent(new Event("kopi-kita:voucher-change"));
    }
  });

  syncVoucherUi();
})();
