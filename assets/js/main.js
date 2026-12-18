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

    function formatIdeMarkup(fullWord, partialText) {
      if (fullWord === "D1Sheet") {
        const badgePart = partialText.slice(0, 2);
        const restPart = partialText.slice(2);
        let html = badgePart ? '<span class="prod-d1-badge">' + badgePart + "</span>" : "";
        if (restPart) html += '<span class="prod-d1-sheet">' + restPart + "</span>";
        return html;
      }
      if (fullWord === "SheetVerse") {
        const sheetPart = partialText.slice(0, 5);
        const versePart = partialText.slice(5);
        let html = sheetPart ? '<span class="prod-sv-sheet">' + sheetPart + "</span>" : "";
        if (versePart) html += '<span class="prod-sv-verse">' + versePart + "</span>";
        return html;
      }
      return partialText;
    }

    function setIdeText(fullWord, partialText) {
      if (fullWord === "D1Sheet" || fullWord === "SheetVerse") {
        ideWordEl.innerHTML = formatIdeMarkup(fullWord, partialText);
      } else {
        ideWordEl.textContent = partialText;
      }
    }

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
        formatIdeMarkup(longestWord, longestWord) +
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
        setIdeText(word, word.slice(0, charIdx));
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

  // 6. Product Showcase Gallery (Logos + Decreasing Progress Bar + Detailed Panel)
  const productGallery = document.querySelector("[data-product-gallery]");
  if (productGallery) {
    const tabsWrap = productGallery.querySelector(".prod-gallery-tabs");
    const tabs = Array.from(productGallery.querySelectorAll("[data-product-tab]"));
    const panels = Array.from(productGallery.querySelectorAll("[data-product-panel]"));
    const prevBtn = productGallery.querySelector("[data-product-prev]");
    const nextBtn = productGallery.querySelector("[data-product-next]");
    const toggleBtn = productGallery.querySelector("[data-product-pause]");
    const stageEl = productGallery.querySelector("[data-product-stage]");
    const durationMs = Number(productGallery.getAttribute("data-interval")) || 8000;

    if (tabs.length && panels.length) {
      let currentIdx = 0;
      let elapsedMs = 0;
      let lastTick = performance.now();
      let isHoverPaused = false;
      let isUserPaused = false;
      let isInViewport = !("IntersectionObserver" in window);
      let rafId = null;

      function getActiveFill() {
        return tabs[currentIdx]
          ? tabs[currentIdx].querySelector(".prod-tab-progress-fill")
          : null;
      }

      function updateProgressBars(ratio) {
        tabs.forEach(function (tab, idx) {
          const fill = tab.querySelector(".prod-tab-progress-fill");
          if (!fill) return;
          if (idx === currentIdx) {
            fill.style.transform = "scaleX(" + Math.max(0, Math.min(1, ratio)).toFixed(4) + ")";
          } else {
            fill.style.transform = "scaleX(0)";
          }
        });
      }

      function centerActiveTab() {
        const activeTab = tabs[currentIdx];
        if (!tabsWrap || !activeTab) return;
        if (tabsWrap.scrollWidth <= tabsWrap.clientWidth) return;
        const targetLeft =
          activeTab.offsetLeft - (tabsWrap.clientWidth - activeTab.offsetWidth) / 2;
        tabsWrap.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }

      function selectProduct(idx, resetTimer, scrollTab) {
        currentIdx = (idx + tabs.length) % tabs.length;
        const targetId = tabs[currentIdx].getAttribute("data-product-tab");

        tabs.forEach(function (tab, i) {
          const active = i === currentIdx;
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", String(active));
          tab.setAttribute("tabindex", active ? "0" : "-1");
        });

        panels.forEach(function (panel) {
          const match = panel.getAttribute("data-product-panel") === targetId;
          panel.hidden = !match;
        });

        if (scrollTab !== false) {
          centerActiveTab();
        }

        if (resetTimer !== false) {
          elapsedMs = 0;
          lastTick = performance.now();
          updateProgressBars(1);
        }
      }

      if (tabsWrap) {
        tabsWrap.addEventListener(
          "wheel",
          function (ev) {
            if (tabsWrap.scrollWidth <= tabsWrap.clientWidth) return;
            if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
              ev.preventDefault();
              tabsWrap.scrollLeft += ev.deltaY;
            }
          },
          { passive: false }
        );
      }

      function updatePauseBtnUI() {
        if (!toggleBtn) return;
        const icon = toggleBtn.querySelector(".material-symbols-rounded");
        if (icon) icon.textContent = isUserPaused ? "play_arrow" : "pause";
        toggleBtn.setAttribute(
          "aria-label",
          isUserPaused ? "Retomar troca automática" : "Pausar troca automática"
        );
        toggleBtn.setAttribute(
          "title",
          isUserPaused ? "Retomar troca automática" : "Pausar troca automática"
        );
      }

      function tick(now) {
        const lightbox = document.getElementById("sixsys-lightbox");
        const lightboxOpen = lightbox && !lightbox.hidden;
        if (isHoverPaused && stageEl && !stageEl.matches(":hover")) {
          isHoverPaused = false;
        }
        const paused =
          !isInViewport || isHoverPaused || isUserPaused || document.hidden || lightboxOpen;

        if (!paused) {
          const delta = Math.min(120, Math.max(0, now - lastTick));
          elapsedMs += delta;
          if (elapsedMs >= durationMs) {
            selectProduct(currentIdx + 1, true);
          } else {
            const remainingRatio = 1 - elapsedMs / durationMs;
            const fill = getActiveFill();
            if (fill) {
              fill.style.transform = "scaleX(" + Math.max(0, remainingRatio).toFixed(4) + ")";
            }
          }
        }
        lastTick = now;
        rafId = window.requestAnimationFrame(tick);
      }

      tabs.forEach(function (tab, idx) {
        tab.addEventListener("click", function () {
          selectProduct(idx, true);
        });
        tab.addEventListener("keydown", function (ev) {
          if (ev.key === "ArrowRight") {
            ev.preventDefault();
            const next = (idx + 1) % tabs.length;
            selectProduct(next, true);
            tabs[next].focus();
          } else if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            const prev = (idx - 1 + tabs.length) % tabs.length;
            selectProduct(prev, true);
            tabs[prev].focus();
          }
        });
      });

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          selectProduct(currentIdx - 1, true);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          selectProduct(currentIdx + 1, true);
        });
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
          isUserPaused = !isUserPaused;
          lastTick = performance.now();
          updatePauseBtnUI();
        });
      }

      if (stageEl) {
        stageEl.addEventListener("mouseenter", function () {
          isHoverPaused = true;
        });
        stageEl.addEventListener("mouseleave", function () {
          isHoverPaused = false;
          lastTick = performance.now();
        });
        window.addEventListener("blur", function () {
          isHoverPaused = false;
          lastTick = performance.now();
        });
        document.addEventListener("visibilitychange", function () {
          if (!document.hidden) {
            isHoverPaused = false;
            lastTick = performance.now();
          }
        });
      }

      if ("IntersectionObserver" in window) {
        const galleryObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              const visible = entry.isIntersecting;
              if (visible && !isInViewport) {
                lastTick = performance.now();
              }
              isInViewport = visible;
            });
          },
          { threshold: 0.12 }
        );
        galleryObserver.observe(productGallery);
      }

      selectProduct(0, true, false);
      updatePauseBtnUI();
      rafId = window.requestAnimationFrame(tick);

      window.addEventListener("beforeunload", function () {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      });
    }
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
