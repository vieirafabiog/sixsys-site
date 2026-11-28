/* ==========================================================================
   SIXSYS — Simulador Interativo & Gerador de schema.json do SheetVerse
   Permite experimentar a filtragem do Dataverse, renomear campos ao vivo,
   comparar payload bruto vs limpo e exportar um schema.json real.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.getElementById("sheetverse-sim");
  if (!root) return;

  const initialTables = [
    {
      id: "pedidos",
      table: "cr8ae_pedidos",
      enabled: true,
      columns: [
        { name: "cr8ae_pedidoid", displayName: "id", enabled: true, sample: "9a4f-81c2" },
        { name: "cr8ae_numero", displayName: "numero", enabled: true, sample: "PED-2026-041" },
        { name: "cr8ae_valor_total", displayName: "valor", enabled: true, sample: "14850.00" },
        { name: "cr8ae_status", displayName: "status", enabled: true, sample: "Aprovado" },
        { name: "versionnumber", displayName: "versao", enabled: false, sample: "18492031" },
        { name: "importsequencenumber", displayName: "seq", enabled: false, sample: "null" }
      ]
    },
    {
      id: "clientes",
      table: "cr8ae_clientes",
      enabled: true,
      columns: [
        { name: "cr8ae_clienteid", displayName: "id", enabled: true, sample: "3b1e-44d0" },
        { name: "cr8ae_razao_social", displayName: "empresa", enabled: true, sample: "Norte Logística Ltda" },
        { name: "cr8ae_cidade", displayName: "cidade", enabled: true, sample: "Vitória" },
        { name: "timezoneruleversionnumber", displayName: "tz", enabled: false, sample: "0" }
      ]
    },
    {
      id: "systemusers",
      table: "systemusers",
      enabled: false,
      columns: [
        { name: "systemuserid", displayName: "usuarioId", enabled: true, sample: "7c2a-90b1" },
        { name: "fullname", displayName: "nome", enabled: true, sample: "Carlos Mendes" },
        { name: "internalemailaddress", displayName: "email", enabled: true, sample: "carlos@empresa.com" }
      ]
    }
  ];

  let state = {
    mode: "virtual", // "virtual" | "passthrough"
    activeTab: "preview", // "preview" | "schema" | "payload"
    tables: JSON.parse(JSON.stringify(initialTables))
  };

  const tablesEl = document.getElementById("sim-tables");
  const countTablesEl = document.getElementById("sim-count-tables");
  const countColsEl = document.getElementById("sim-count-cols");
  const metaSizeEl = document.getElementById("sim-meta-size");
  const barOutEl = document.getElementById("sim-bar-out");
  const barOutLabelEl = document.getElementById("sim-bar-out-label");
  const previewListEl = document.getElementById("sim-preview-list");
  const schemaOutEl = document.getElementById("sim-schema-output");
  const payloadRawEl = document.getElementById("sim-payload-raw");
  const payloadCleanEl = document.getElementById("sim-payload-clean");
  const addTableInput = document.getElementById("sim-add-table");
  const addColInput = document.getElementById("sim-add-cols");
  const addBtn = document.getElementById("sim-add-btn");
  const copySchemaBtn = document.getElementById("sim-copy-schema");
  const downloadSchemaBtn = document.getElementById("sim-download-schema");

  function buildSchemaArray() {
    if (state.mode === "passthrough") return [];
    const output = [];
    state.tables.forEach(function (tbl) {
      if (!tbl.enabled) return;
      const activeCols = tbl.columns.filter(function (c) {
        return c.enabled;
      });
      if (!activeCols.length) return;
      output.push({
        table: tbl.table,
        columns: activeCols.map(function (c) {
          return {
            name: c.name,
            displayName: (c.displayName || c.name).trim()
          };
        })
      });
    });
    return output;
  }

  function renderControls() {
    tablesEl.innerHTML = "";
    const isPassThrough = state.mode === "passthrough";

    state.tables.forEach(function (tbl, tIdx) {
      const block = document.createElement("div");
      block.className = "sim-table-block";

      const head = document.createElement("div");
      head.className = "sim-table-head";

      const label = document.createElement("label");
      label.className = "sim-check-label";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = isPassThrough ? true : tbl.enabled;
      cb.disabled = isPassThrough;
      cb.addEventListener("change", function () {
        tbl.enabled = cb.checked;
        renderAll();
      });

      const nameSpan = document.createElement("span");
      nameSpan.textContent = tbl.table;
      label.appendChild(cb);
      label.appendChild(nameSpan);

      const meta = document.createElement("span");
      const activeCount = tbl.columns.filter(function (c) {
        return isPassThrough || c.enabled;
      }).length;
      meta.className = "sim-table-meta";
      meta.textContent = `${activeCount}/${tbl.columns.length} colunas`;

      head.appendChild(label);
      head.appendChild(meta);
      block.appendChild(head);

      const colsWrap = document.createElement("div");
      colsWrap.className = "sim-cols";

      tbl.columns.forEach(function (col) {
        const row = document.createElement("div");
        const active = isPassThrough ? true : tbl.enabled && col.enabled;
        row.className = "sim-col-row" + (active ? "" : " is-disabled");

        const colCb = document.createElement("input");
        colCb.type = "checkbox";
        colCb.checked = isPassThrough ? true : col.enabled;
        colCb.disabled = isPassThrough || !tbl.enabled;
        colCb.setAttribute("aria-label", `Incluir coluna ${col.name}`);
        colCb.addEventListener("change", function () {
          col.enabled = colCb.checked;
          renderAll();
        });

        const orig = document.createElement("span");
        orig.className = "sim-col-orig";
        orig.textContent = col.name;
        orig.title = col.name;

        const arrow = document.createElement("span");
        arrow.className = "sim-col-arrow";
        arrow.textContent = "->";

        const input = document.createElement("input");
        input.type = "text";
        input.className = "sim-col-input";
        input.value = isPassThrough ? col.name : col.displayName;
        input.disabled = isPassThrough || !tbl.enabled || !col.enabled;
        input.setAttribute("aria-label", `Nome amigável para ${col.name}`);
        input.addEventListener("input", function () {
          col.displayName = input.value;
          renderOutputs();
        });

        row.appendChild(colCb);
        row.appendChild(orig);
        row.appendChild(arrow);
        row.appendChild(input);
        colsWrap.appendChild(row);
      });

      block.appendChild(colsWrap);
      tablesEl.appendChild(block);

      // Keep tIdx referenced cleanly
      block.setAttribute("data-table-index", String(tIdx));
    });
  }

  function renderOutputs() {
    const isPassThrough = state.mode === "passthrough";
    const schema = buildSchemaArray();

    let totalTables = 0;
    let totalCols = 0;
    let estKb = 0;

    if (isPassThrough) {
      totalTables = 420;
      totalCols = 6800;
      estKb = 30720;
    } else {
      totalTables = schema.length;
      schema.forEach(function (t) {
        totalCols += t.columns.length;
      });
      estKb = totalTables === 0 ? 0 : Math.max(2, totalTables * 2 + totalCols * 0.4);
    }

    countTablesEl.textContent = isPassThrough ? "Todas (420+)" : String(totalTables);
    countColsEl.textContent = isPassThrough ? "Todas" : String(totalCols);

    const formattedSize = isPassThrough
      ? "~30 MB"
      : estKb === 0
        ? "0 KB"
        : `~${estKb.toFixed(1).replace(".0", "")} KB`;
    metaSizeEl.textContent = formattedSize;
    barOutLabelEl.textContent = formattedSize;

    const pct = isPassThrough ? 100 : estKb === 0 ? 0 : Math.max(2, Math.min(100, (estKb / 30720) * 100));
    barOutEl.style.width = `${pct}%`;

    // Tab 1: AppSheet preview
    previewListEl.innerHTML = "";
    if (isPassThrough) {
      const box = document.createElement("div");
      box.className = "preview-empty";
      box.textContent =
        "No modo Pass-Through, o SheetVerse não filtra o esquema e entrega todas as tabelas e colunas do Dataverse com os nomes originais (útil quando você não precisa renomear nem reduzir o XML).";
      previewListEl.appendChild(box);
    } else if (!schema.length) {
      const box = document.createElement("div");
      box.className = "preview-empty";
      box.textContent =
        "Marque pelo menos uma tabela e uma coluna à esquerda para ver o resultado entregue ao AppSheet.";
      previewListEl.appendChild(box);
    } else {
      schema.forEach(function (entry) {
        const sourceTbl = state.tables.find(function (t) {
          return t.table === entry.table;
        });

        const card = document.createElement("div");
        card.className = "preview-card";

        const head = document.createElement("div");
        head.className = "preview-card-head";
        const strong = document.createElement("strong");
        strong.textContent = entry.table;
        const count = document.createElement("span");
        count.textContent = `${entry.columns.length} coluna(s)`;
        head.appendChild(strong);
        head.appendChild(count);
        card.appendChild(head);

        const wrap = document.createElement("div");
        wrap.className = "preview-table-wrap";
        const table = document.createElement("table");
        table.className = "preview-table";

        const thead = document.createElement("thead");
        const trH = document.createElement("tr");
        entry.columns.forEach(function (c) {
          const th = document.createElement("th");
          th.textContent = c.displayName;
          trH.appendChild(th);
        });
        thead.appendChild(trH);

        const tbody = document.createElement("tbody");
        const trB = document.createElement("tr");
        entry.columns.forEach(function (c) {
          const td = document.createElement("td");
          const srcCol =
            sourceTbl &&
            sourceTbl.columns.find(function (sc) {
              return sc.name === c.name;
            });
          td.textContent = (srcCol && srcCol.sample) || "exemplo";
          trB.appendChild(td);
        });
        tbody.appendChild(trB);

        table.appendChild(thead);
        table.appendChild(tbody);
        wrap.appendChild(table);
        card.appendChild(wrap);
        previewListEl.appendChild(card);
      });
    }

    // Tab 2: Real schema.json
    if (isPassThrough) {
      schemaOutEl.textContent =
        "// Modo Pass-Through selecionado.\n// Não é necessário criar schema.json nem KV Namespace.";
    } else {
      schemaOutEl.textContent = JSON.stringify(schema, null, 2);
    }

    // Tab 3: Raw Dataverse vs SheetVerse JSON payload
    const firstTbl = state.tables[0];
    const rawSample = {
      "@odata.etag": 'W/"18492031"',
      cr8ae_pedidoid: "9a4f-81c2",
      cr8ae_numero: "PED-2026-041",
      cr8ae_valor_total: 14850.0,
      cr8ae_status: "Aprovado",
      _ownerid_value: "7c2a-90b1-48f0",
      _owningbusinessunit_value: "110f-aa92",
      versionnumber: 18492031,
      importsequencenumber: null,
      overriddencreatedon: null,
      timezoneruleversionnumber: 0
    };
    payloadRawEl.textContent = JSON.stringify(rawSample, null, 2);

    if (isPassThrough) {
      payloadCleanEl.textContent = JSON.stringify(rawSample, null, 2);
    } else if (!firstTbl.enabled) {
      payloadCleanEl.textContent = "// Tabela cr8ae_pedidos ocultada do AppSheet";
    } else {
      const cleanObj = {};
      firstTbl.columns.forEach(function (col) {
        if (!col.enabled) return;
        const key = (col.displayName || col.name).trim();
        cleanObj[key] = rawSample[col.name] !== undefined ? rawSample[col.name] : col.sample;
      });
      payloadCleanEl.textContent = JSON.stringify(cleanObj, null, 2);
    }
  }

  function renderAll() {
    renderControls();
    renderOutputs();
  }

  // Mode buttons (Virtual vs Pass-Through)
  root.querySelectorAll("[data-sim-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.mode = btn.getAttribute("data-sim-mode");
      root.querySelectorAll("[data-sim-mode]").forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderAll();
    });
  });

  // Output tabs
  root.querySelectorAll("[data-sim-tab]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.activeTab = tab.getAttribute("data-sim-tab");
      root.querySelectorAll("[data-sim-tab]").forEach(function (t) {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      root.querySelectorAll("[data-sim-panel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-sim-panel") !== state.activeTab;
      });
    });
  });

  // Add custom table
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      const tableName = (addTableInput.value || "").trim();
      const rawCols = (addColInput.value || "").trim();
      if (!tableName) {
        addTableInput.focus();
        return;
      }
      const colsList = rawCols
        ? rawCols
            .split(",")
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean)
        : [`${tableName}id`, "nome"];

      state.mode = "virtual";
      root.querySelectorAll("[data-sim-mode]").forEach(function (b) {
        const active = b.getAttribute("data-sim-mode") === "virtual";
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      state.tables.push({
        id: "custom-" + Date.now(),
        table: tableName,
        enabled: true,
        columns: colsList.map(function (c) {
          const cleanName = c.replace(/^[a-z0-9]+_/i, "");
          return {
            name: c,
            displayName: cleanName || c,
            enabled: true,
            sample: "valor"
          };
        })
      });

      addTableInput.value = "";
      addColInput.value = "";
      renderAll();
    });
  }

  // Copy schema.json
  if (copySchemaBtn) {
    copySchemaBtn.addEventListener("click", function () {
      const text = schemaOutEl.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copySchemaBtn.textContent = "Copiado";
          setTimeout(function () {
            copySchemaBtn.textContent = "Copiar JSON";
          }, 1800);
        });
      }
    });
  }

  // Download schema.json
  if (downloadSchemaBtn) {
    downloadSchemaBtn.addEventListener("click", function () {
      const schema = buildSchemaArray();
      const blob = new Blob([JSON.stringify(schema, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "schema.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // Deploy mode tabs (Windows script vs Manual wrangler)
  document.querySelectorAll("[data-deploy-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.getAttribute("data-deploy-tab");
      document.querySelectorAll("[data-deploy-tab]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      document.querySelectorAll("[data-deploy-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-deploy-panel") !== target;
      });
    });
  });

  // Generic copy buttons for code blocks
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("data-copy-target");
      const el = document.getElementById(targetId);
      if (!el) return;
      const original = btn.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(el.textContent || "").then(function () {
          btn.textContent = "Copiado";
          setTimeout(function () {
            btn.textContent = original;
          }, 1800);
        });
      }
    });
  });

  renderAll();
})();
