/* ==========================================================================
   SIXSYS — Interacoes Essenciais (Zero animacoes)
   - Menu mobile
   - Filtro instantaneo de produtos na Home
   - Copia direta do endereco de e-mail
   ========================================================================== */

(function () {
  "use strict";

  // IDE-style headline: hold -> select -> delete -> type next word
  // Works on Home (.hero-title--ide) and product pages (.prod-title--ide)
  document.querySelectorAll("[data-ide-words]").forEach(function (ideWordEl) {
    const ideTitleEl = ideWordEl.closest(".hero-title--ide, .prod-title--ide");
    const ideCaretEl = ideTitleEl ? ideTitleEl.querySelector("[data-ide-caret]") : null;
    const words = (ideWordEl.getAttribute("data-ide-words") || "")
      .split("|")
      .map(function (w) {
        return w.trim();
      })
      .filter(Boolean);

    if (words.length <= 1) return;

    const primaryHold = Number(ideWordEl.getAttribute("data-ide-primary-hold")) || 1150;
    const secondaryHold = Number(ideWordEl.getAttribute("data-ide-hold")) || 1150;
    const initialHold = ideWordEl.hasAttribute("data-ide-primary-hold") ? primaryHold : 850;
    const maxFontPx = 96;

    const containerEl = ideTitleEl
      ? ideTitleEl.closest(".hero-main, .prod-hero-main, .stub-panel")
      : null;
    const longestWord = words.reduce(function (a, b) {
      return b.length > a.length ? b : a;
    }, words[0]);

    function fitIdeTitle() {
      if (!ideTitleEl || !containerEl) return;
      const cs = window.getComputedStyle(containerEl);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const availW = containerEl.clientWidth - padX;
      if (availW <= 0) return;

      const probe = document.createElement("span");
      probe.style.position = "fixed";
      probe.style.left = "-9999px";
      probe.style.top = "0";
      probe.style.visibility = "hidden";
      probe.style.whiteSpace = "nowrap";
      probe.style.display = "inline-flex";
      probe.style.alignItems = "center";
      probe.style.gap = "0.18em";
      probe.style.fontFamily = window.getComputedStyle(ideTitleEl).fontFamily;
      probe.style.fontWeight = "700";
      probe.style.letterSpacing = "-0.03em";
      probe.style.fontSize = "100px";
      probe.innerHTML =
        '<span>&lt;</span><span>' +
        longestWord +
        '<span style="display:inline-block;width:0.1em;margin-left:2px;"></span></span><span>/&gt;</span>';

      document.body.appendChild(probe);
      const probeW = probe.getBoundingClientRect().width;
      document.body.removeChild(probe);

      if (probeW > 0) {
        const fitted = Math.floor((availW * 0.98 * 100) / probeW);
        ideTitleEl.style.fontSize = Math.max(22, Math.min(maxFontPx, fitted)) + "px";
      }
    }

    fitIdeTitle();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitIdeTitle);
    }
    if (window.ResizeObserver && containerEl) {
      new ResizeObserver(fitIdeTitle).observe(containerEl);
    } else {
      window.addEventListener("resize", fitIdeTitle, { passive: true });
    }

    let wordIdx = 0;
    let caretTimer = null;
    let isTyping = false;

    function setCaretVisible(visible) {
      if (!ideCaretEl) return;
      ideCaretEl.classList.toggle("is-off", !visible);
    }

    function startBlink() {
      stopBlink();
      setCaretVisible(true);
      caretTimer = setInterval(function () {
        if (!ideCaretEl || isTyping) return;
        ideCaretEl.classList.toggle("is-off");
      }, 520);
    }

    function stopBlink() {
      if (caretTimer !== null) {
        clearInterval(caretTimer);
        caretTimer = null;
      }
    }

    function typeWord(word, done) {
      isTyping = true;
      stopBlink();
      setCaretVisible(true);
      let charIdx = 0;

      function nextChar() {
        charIdx += 1;
        ideWordEl.textContent = word.slice(0, charIdx);
        if (charIdx < word.length) {
          const delay = 38 + Math.floor(Math.random() * 30);
          setTimeout(nextChar, delay);
        } else {
          isTyping = false;
          startBlink();
          done();
        }
      }

      nextChar();
    }

    function runCycle(holdMs) {
      // 1. Hold current word with blinking cursor
      setTimeout(function () {
        // 2. Select entire word like Ctrl+D / highlight in IDE
        stopBlink();
        setCaretVisible(false);
        ideWordEl.classList.add("is-selected");

        setTimeout(function () {
          // 3. Delete selected text in one snap
          ideWordEl.classList.remove("is-selected");
          ideWordEl.textContent = "";
          setCaretVisible(true);

          setTimeout(function () {
            // 4. Type next word character by character
            wordIdx = (wordIdx + 1) % words.length;
            const nextHold = wordIdx === 0 ? primaryHold : secondaryHold;
            typeWord(words[wordIdx], function () {
              runCycle(nextHold);
            });
          }, 140);
        }, 320);
      }, holdMs);
    }

    startBlink();
    runCycle(initialHold);
  });

  // Fallback static blinking caret if any element uses data-blink-caret
  const staticCarets = document.querySelectorAll("[data-blink-caret]");
  if (staticCarets.length) {
    setInterval(function () {
      staticCarets.forEach(function (caret) {
        caret.classList.toggle("is-off");
      });
    }, 520);
  }

  // Product switcher click/touch toggle + Escape close (desktop hover works via CSS)
  document.querySelectorAll("[data-product-switcher]").forEach(function (switcher) {
    const trigger = switcher.querySelector(".product-switcher-btn");
    if (!trigger) return;

    trigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      const isOpen = switcher.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", function (ev) {
      if (!switcher.contains(ev.target)) {
        switcher.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        switcher.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  // Mobile navigation toggle
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("site-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? window.sixsysT("menuClose") : window.sixsysT("menuOpen");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.textContent = window.sixsysT("menuOpen");
        }
      });
    });
  }

  // Instant product category filter (keeping alternating left/right order)
  const filterBtns = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll("[data-category]");
  if (filterBtns.length && productCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        let visibleIdx = 0;
        productCards.forEach(function (card) {
          const cat = card.getAttribute("data-category");
          const isHidden = target !== "all" && cat !== target;
          card.hidden = isHidden;
          if (!isHidden) {
            card.classList.toggle("is-reversed", visibleIdx % 2 === 1);
            visibleIdx += 1;
          }
        });
      });
    });
  }

  // Active section indicator next to brand logo (hidden while in hero/top)
  const sectionIndicator = document.querySelector("[data-section-indicator]");
  const trackedSections = Array.from(document.querySelectorAll("section[data-section-label]"));
  if (sectionIndicator && trackedSections.length) {
    const headerEl = document.querySelector(".site-header");

    function updateSectionIndicator() {
      const headerHeight = headerEl ? headerEl.offsetHeight : 60;
      const triggerY = headerHeight + 24;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

      let activeLabel = "";

      if (atBottom) {
        activeLabel = trackedSections[trackedSections.length - 1].getAttribute("data-section-label") || "";
      } else {
        for (let i = 0; i < trackedSections.length; i += 1) {
          const rect = trackedSections[i].getBoundingClientRect();
          if (rect.top <= triggerY) {
            activeLabel = trackedSections[i].getAttribute("data-section-label") || "";
          }
        }
      }

      if (activeLabel) {
        if (sectionIndicator.textContent !== activeLabel) {
          sectionIndicator.textContent = activeLabel;
        }
        sectionIndicator.hidden = false;
      } else {
        sectionIndicator.textContent = "";
        sectionIndicator.hidden = true;
      }
    }

    window.addEventListener("scroll", updateSectionIndicator, { passive: true });
    window.addEventListener("resize", updateSectionIndicator, { passive: true });
    updateSectionIndicator();
  }

  // Copy email button
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const email = copyBtn.getAttribute("data-copy-email");
      if (!email) return;

      function confirmCopied() {
        copyBtn.textContent = window.sixsysT("copied");
        setTimeout(function () {
          copyBtn.textContent = window.sixsysT("copyEmail");
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(confirmCopied).catch(function () {});
      } else {
        const input = document.createElement("input");
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        confirmCopied();
      }
    });
  }
})();
