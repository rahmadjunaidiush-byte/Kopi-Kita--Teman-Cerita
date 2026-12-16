const promoTrack = document.querySelector("[data-promo-track]");

if (promoTrack) {
  const promoSlides = Array.from(promoTrack.querySelectorAll("[data-promo-slide]"));
  const promoButtons = Array.from(document.querySelectorAll("[data-promo-slide-to]"));
  let updateFrame = 0;

  function updatePromoCarousel() {
    const trackCenter = promoTrack.scrollLeft + promoTrack.clientWidth / 2;
    const activeIndex = promoSlides.reduce((closestIndex, slide, index) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const closestCenter = promoSlides[closestIndex].offsetLeft + promoSlides[closestIndex].offsetWidth / 2;
      return Math.abs(slideCenter - trackCenter) < Math.abs(closestCenter - trackCenter)
        ? index
        : closestIndex;
    }, 0);

    promoSlides.forEach((slide, index) => {
      slide.classList.toggle("is-current", index === activeIndex);
    });

    promoButtons.forEach((button, index) => {
      const isCurrent = index === activeIndex;
      button.classList.toggle("is-current", isCurrent);
      button.setAttribute("aria-current", String(isCurrent));
    });
  }

  promoTrack.addEventListener("scroll", () => {
    cancelAnimationFrame(updateFrame);
    updateFrame = requestAnimationFrame(updatePromoCarousel);
  }, { passive: true });

  promoButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.promoSlideTo);
      const slide = promoSlides[index];
      if (!slide) return;

      const left = slide.offsetLeft - (promoTrack.clientWidth - slide.offsetWidth) / 2;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      promoTrack.scrollTo({ left, behavior });
    });
  });

  window.addEventListener("resize", updatePromoCarousel);
  updatePromoCarousel();
}
