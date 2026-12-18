/* ==========================================================================
   SIXSYS — Galeria de Prints por Produto
   Fica limpa/vazia enquanto não houver prints configurados.
   Com prints cadastrados em screenshots-config.js, exibe as telas com troca
   instantânea (sem animação), navegação manual e lightbox.
   ========================================================================== */

(function () {
  "use strict";

  const config = window.SIXSYS_GALLERY_CONFIG || { intervalMs: 4500, products: {} };
  const intervalMs = Number(config.intervalMs) || 4500;

  const lightbox = document.getElementById("sixsys-lightbox");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeLightbox = null;

  function renderLightbox() {
    if (!activeLightbox || !lightbox) return;
    const { name, items, index } = activeLightbox;
    const current = items[index];
    lightboxTitle.textContent = name;
    lightboxCounter.textContent = `${index + 1} / ${items.length}`;
    lightboxImg.src = current.src;
    lightboxImg.alt = current.alt || name;
    lightboxCaption.textContent = current.caption || "";
  }

  function openLightbox(name, items, index) {
    if (!lightbox || !items.length) return;
    activeLightbox = { name, items, index };
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    activeLightbox = null;
  }

  if (lightbox) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
    lightboxPrev.addEventListener("click", function () {
      if (!activeLightbox) return;
      activeLightbox.index =
        (activeLightbox.index - 1 + activeLightbox.items.length) % activeLightbox.items.length;
      renderLightbox();
    });
    lightboxNext.addEventListener("click", function () {
      if (!activeLightbox) return;
      activeLightbox.index = (activeLightbox.index + 1) % activeLightbox.items.length;
      renderLightbox();
    });

    document.addEventListener("keydown", function (ev) {
      if (!activeLightbox || lightbox.hidden) return;
      if (ev.key === "Escape") closeLightbox();
      if (ev.key === "ArrowLeft") lightboxPrev.click();
      if (ev.key === "ArrowRight") lightboxNext.click();
    });
  }

  function initGallery(container) {
    const slug = container.getAttribute("data-gallery");
    const productName = container.getAttribute("data-product-name") || slug;
    const items = (config.products && config.products[slug]) || [];

    const stage = container.querySelector("[data-gallery-stage]");
    const controls = container.querySelector("[data-gallery-controls]");
    const counterEl = container.querySelector("[data-gallery-counter]");
    const indicesEl = container.querySelector("[data-gallery-indices]");
    const prevBtn = container.querySelector("[data-gallery-prev]");
    const nextBtn = container.querySelector("[data-gallery-next]");
    const expandBtn = container.querySelector("[data-gallery-expand]");

    if (!items.length) {
      stage.innerHTML = "";
      stage.classList.remove("has-image");
      if (controls) controls.hidden = true;
      return;
    }

    let currentIndex = 0;
    let timerId = null;

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (items.length <= 1) return;
      timerId = setInterval(function () {
        if (document.hidden || (lightbox && !lightbox.hidden)) return;
        currentIndex = (currentIndex + 1) % items.length;
        render();
      }, intervalMs);
    }

    function render() {
      const item = items[currentIndex];
      counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
      stage.classList.add("has-image");

      let img = stage.querySelector("img.gallery-img");
      if (!img) {
        stage.innerHTML = "";
        img = document.createElement("img");
        img.className = "gallery-img";
        img.loading = "lazy";
        img.decoding = "async";
        stage.appendChild(img);
      }

      img.src = item.src;
      img.alt = item.alt || `${productName} ${currentIndex + 1}`;
      img.style.objectPosition = item.position || "";

      const buttons = indicesEl.querySelectorAll(".gallery-index-btn");
      buttons.forEach(function (btn, idx) {
        const isCurrent = idx === currentIndex;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-current", isCurrent ? "true" : "false");
      });
    }

    controls.hidden = false;
    indicesEl.innerHTML = "";
    items.forEach(function (_item, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-index-btn";
      btn.textContent = String(idx + 1);
      btn.setAttribute("aria-label", `${productName} ${idx + 1}`);
      btn.addEventListener("click", function () {
        currentIndex = idx;
        render();
        startTimer();
      });
      indicesEl.appendChild(btn);
    });

    const hasMultiple = items.length > 1;
    prevBtn.disabled = !hasMultiple;
    nextBtn.disabled = !hasMultiple;

    prevBtn.addEventListener("click", function () {
      currentIndex = (currentIndex - 1 + items.length) % items.length;
      render();
      startTimer();
    });

    nextBtn.addEventListener("click", function () {
      currentIndex = (currentIndex + 1) % items.length;
      render();
      startTimer();
    });

    expandBtn.addEventListener("click", function () {
      openLightbox(productName, items, currentIndex);
    });

    container.addEventListener("mouseenter", stopTimer);
    container.addEventListener("mouseleave", startTimer);
    window.addEventListener("blur", startTimer);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) startTimer();
    });

    render();
    startTimer();
  }

  document.querySelectorAll("[data-gallery]").forEach(initGallery);
})();
