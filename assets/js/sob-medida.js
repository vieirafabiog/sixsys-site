/* ==========================================================================
   SIXSYS — Estruturador de Escopo (/sob-medida/)
   Gera um resumo organizado pronto para enviar por e-mail (mailto) ou copiar.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.getElementById("scope-builder");
  if (!root) return;

  const EMAIL = "contato@sixsys.com.br";
  const outputEl = document.getElementById("scope-output");
  const subjectEl = document.getElementById("scope-subject");
  const mailtoBtn = document.getElementById("scope-mailto");
  const copyBtn = document.getElementById("scope-copy");
  const notesEl = document.getElementById("scope-notes");
  const countEl = document.getElementById("scope-selected-count");

  function getCheckedValues(group) {
    const vals = [];
    root.querySelectorAll(`[data-scope-group="${group}"] input:checked`).forEach(function (cb) {
      vals.push(cb.value);
    });
    return vals;
  }

  function updateSummary() {
    const needs = getCheckedValues("need");
    const tools = getCheckedValues("tools");
    const notes = (notesEl.value || "").trim();

    // Update active visual state on chips
    root.querySelectorAll(".d1-col-chip").forEach(function (chip) {
      const cb = chip.querySelector("input");
      if (cb) chip.classList.toggle("is-checked", cb.checked);
    });

    if (countEl) {
      countEl.textContent = String(needs.length + tools.length);
    }

    const subject = needs.length
      ? `Projeto sob medida — ${needs.slice(0, 2).join(" e ")}`
      : "Projeto sob medida — SIXSYS";

    const lines = [
      "Olá, equipe SIXSYS.",
      "",
      "O que precisamos construir:",
      needs.length ? needs.map(function (n) { return "- " + n; }).join("\n") : "- A definir na conversa",
      "",
      "Ferramentas / ambiente atual:",
      tools.length ? tools.map(function (t) { return "- " + t; }).join("\n") : "- Não informado",
      ""
    ];

    if (notes) {
      lines.push("Contexto do cenário:");
      lines.push(notes);
      lines.push("");
    }

    lines.push("Podemos conversar sobre o melhor caminho?");

    const body = lines.join("\n");
    if (subjectEl) subjectEl.textContent = subject;
    if (outputEl) outputEl.textContent = body;
    if (mailtoBtn) {
      mailtoBtn.href =
        `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  root.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
    cb.addEventListener("change", updateSummary);
  });

  if (notesEl) {
    notesEl.addEventListener("input", updateSummary);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const text = `Assunto: ${subjectEl.textContent}\n\n${outputEl.textContent}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "Resumo copiado";
          setTimeout(function () {
            copyBtn.textContent = "Copiar resumo";
          }, 1800);
        });
      }
    });
  }

  updateSummary();
})();
