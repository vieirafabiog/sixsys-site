/* ==========================================================================
   SIXSYS — Interacoes Essenciais (Estetica /Core)
   - Tema claro (padrao) / escuro persistido em localStorage
   - Topbar com blur gradual ao rolar
   - Seletor de modulos / produtos
   - Drawer mobile off-canvas
   - Titulo IDE com digitacao
   - Filtro instantaneo de produtos na Home
   - Copia direta do endereco de e-mail
   ========================================================================== */

(function () {
  "use strict";

  // 1. Theme toggle (Light default matching /Core screenshots, Dark optional)
  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    try {
      localStorage.setItem("sixsys_theme", resolved);
    } catch (_e) {}

    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) {
      tc.setAttribute("content", resolved === "light" ? "#eef2f6" : "#0b111a");
    }

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      const iconEl = btn.querySelector("[data-theme-icon]");
      const labelEl = btn.querySelector("[data-theme-label]");
      const isDark = resolved === "dark";
      if (iconEl) iconEl.textContent = isDark ? "light_mode" : "dark_mode";
      if (labelEl) labelEl.textContent = isDark ? "Tema claro" : "Tema escuro";
      btn.setAttribute("title", isDark ? "Mudar para tema claro" : "Mudar para tema escuro");
      btn.setAttribute("aria-label", isDark ? "Mudar para tema claro" : "Mudar para tema escuro");
    });
  }

  const initialTheme = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(initialTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });

  // 2. Sticky topbar blur state on scroll (identical to /Core AppShell)
  const topbar = document.querySelector(".sx-topbar");
  if (topbar) {
    function updateTopbarScroll() {
      topbar.classList.toggle("is-scrolled", window.scrollY > 4);
    }
    updateTopbarScroll();
    window.addEventListener("scroll", updateTopbarScroll, { passive: true });
  }

  // 3. IDE-style headline: hold -> select -> delete -> type next word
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
    const maxFontPx = 88;

    const containerEl = ideTitleEl
      ? ideTitleEl.closest(".hero-main, .prod-hero-main, .stub-card, .stub-panel")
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
      probe.style.gap = "0.16em";
      probe.style.fontFamily = window.getComputedStyle(ideTitleEl).fontFamily;
      probe.style.fontWeight = "700";
      probe.style.letterSpacing = "-0.03em";
      probe.style.fontSize = "100px";
      probe.innerHTML =
        "<span>&lt;</span><span>" +
        longestWord +
        '<span style="display:inline-block;width:0.09em;margin-left:2px;"></span></span><span>/&gt;</span>';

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
      setTimeout(function () {
        stopBlink();
        setCaretVisible(false);
        ideWordEl.classList.add("is-selected");

        setTimeout(function () {
          ideWordEl.classList.remove("is-selected");
          ideWordEl.textContent = "";
          setCaretVisible(true);

          setTimeout(function () {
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

  // 4. Module / Product switcher dropdown
  document.querySelectorAll("[data-product-switcher]").forEach(function (switcher) {
    const trigger = switcher.querySelector(".sx-mod-switcher-btn, .product-switcher-btn");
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

  // 5. Mobile navigation off-canvas drawer
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-backdrop");
  const closeDrawerBtn = document.querySelector("[data-mobile-close]");

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("is-mobile-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    if (backdrop) backdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      const open = !drawer.classList.contains("is-mobile-open");
      setDrawerOpen(open);
    });

    if (closeDrawerBtn) {
      closeDrawerBtn.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && drawer.classList.contains("is-mobile-open")) {
        setDrawerOpen(false);
      }
    });
  }

  // 6. Instant product category filter (keeping alternating left/right order)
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

  // 7. Copy email button
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    const labelSpan = copyBtn.querySelector("[data-copy-label]");
    copyBtn.addEventListener("click", function () {
      const email = copyBtn.getAttribute("data-copy-email");
      if (!email) return;

      function confirmCopied() {
        const copiedText = window.sixsysT ? window.sixsysT("copied") : "E-mail copiado";
        const defaultText = window.sixsysT ? window.sixsysT("copyEmail") : "Copiar e-mail";
        if (labelSpan) {
          labelSpan.textContent = copiedText;
        } else {
          copyBtn.textContent = copiedText;
        }
        setTimeout(function () {
          if (labelSpan) {
            labelSpan.textContent = defaultText;
          } else {
            copyBtn.textContent = defaultText;
          }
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
