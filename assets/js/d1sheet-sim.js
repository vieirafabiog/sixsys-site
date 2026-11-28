/* ==========================================================================
   SIXSYS — Simulador Interativo OData v4 -> SQLite (D1Sheet)
   Compila consultas OData reais em SQL parametrizado sobre os dados de
   exemplo do schema.sql (Customers, Products, Orders) e exibe SQL, resposta
   OData JSON/XML e tabela resultante em tempo real.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.getElementById("d1sheet-sim");
  if (!root) return;

  const DB = {
    Customers: {
      pk: "Id",
      columns: [
        { name: "Id", type: "Edm.Int64" },
        { name: "Name", type: "Edm.String" },
        { name: "Email", type: "Edm.String" },
        { name: "City", type: "Edm.String" },
        { name: "IsVip", type: "Edm.Boolean" },
        { name: "Balance", type: "Edm.Double" }
      ],
      rows: [
        { Id: 1, Name: "Alice Johnson", Email: "alice@corp.com", City: "New York", IsVip: true, Balance: 1450.75 },
        { Id: 2, Name: "Bob Smith", Email: "bob@example.com", City: "London", IsVip: false, Balance: 320.0 },
        { Id: 3, Name: "Charlie Brown", Email: "charlie@peanuts.com", City: "São Paulo", IsVip: true, Balance: 4890.5 },
        { Id: 4, Name: "Diana Prince", Email: "diana@amazon.com", City: "Themyscira", IsVip: false, Balance: 75.25 },
        { Id: 5, Name: "Edward Norton", Email: "edward@cinema.com", City: "Boston", IsVip: false, Balance: 500.0 }
      ]
    },
    Products: {
      pk: "ProductId",
      columns: [
        { name: "ProductId", type: "Edm.Int64" },
        { name: "Title", type: "Edm.String" },
        { name: "Category", type: "Edm.String" },
        { name: "Price", type: "Edm.Double" },
        { name: "StockQuantity", type: "Edm.Int64" },
        { name: "IsActive", type: "Edm.Boolean" }
      ],
      rows: [
        { ProductId: 1, Title: "Mechanical Keyboard", Category: "Electronics", Price: 129.99, StockQuantity: 45, IsActive: true },
        { ProductId: 2, Title: 'UltraWide Monitor 34"', Category: "Electronics", Price: 499.5, StockQuantity: 12, IsActive: true },
        { ProductId: 3, Title: "Wireless Headphones", Category: "Audio", Price: 199.0, StockQuantity: 30, IsActive: true },
        { ProductId: 4, Title: "Standing Desk Converter", Category: "Furniture", Price: 249.9, StockQuantity: 8, IsActive: true },
        { ProductId: 5, Title: "USB-C Multi-Port Hub", Category: "Accessories", Price: 39.99, StockQuantity: 120, IsActive: true }
      ]
    },
    Orders: {
      pk: "OrderId",
      columns: [
        { name: "OrderId", type: "Edm.Int64" },
        { name: "CustomerId", type: "Edm.Int64" },
        { name: "TotalAmount", type: "Edm.Double" },
        { name: "Status", type: "Edm.String" }
      ],
      rows: [
        { OrderId: 1001, CustomerId: 1, TotalAmount: 629.49, Status: "Completed" },
        { OrderId: 1002, CustomerId: 1, TotalAmount: 39.99, Status: "Shipped" },
        { OrderId: 1003, CustomerId: 2, TotalAmount: 199.0, Status: "Pending" },
        { OrderId: 1004, CustomerId: 3, TotalAmount: 749.4, Status: "Completed" },
        { OrderId: 1005, CustomerId: 4, TotalAmount: 129.99, Status: "Cancelled" }
      ]
    }
  };

  const PRESETS = {
    filter: {
      method: "GET",
      kind: "query",
      table: "Customers",
      select: ["Id", "Name", "City", "Balance"],
      filter: "Balance gt 400",
      orderby: "Balance desc",
      top: "5"
    },
    contains: {
      method: "GET",
      kind: "query",
      table: "Products",
      select: ["ProductId", "Title", "Category", "Price"],
      filter: "contains(Title,'Monitor')",
      orderby: "Price desc",
      top: "10"
    },
    metadata: {
      method: "GET",
      kind: "metadata",
      table: "Customers"
    },
    post: {
      method: "POST",
      kind: "post",
      table: "Customers",
      body: {
        Name: "Marina Costa",
        Email: "marina@empresa.com.br",
        City: "Vitória",
        IsVip: true,
        Balance: 1250.0
      }
    },
    patch: {
      method: "PATCH",
      kind: "patch",
      table: "Customers",
      key: "2",
      body: {
        Balance: 890.0,
        IsVip: true
      }
    },
    del: {
      method: "DELETE",
      kind: "delete",
      table: "Orders",
      key: "1005"
    }
  };

  let state = {
    preset: "filter",
    activeTab: "sql",
    method: "GET",
    kind: "query",
    table: "Customers",
    select: ["Id", "Name", "City", "Balance"],
    filter: "Balance gt 400",
    orderby: "Balance desc",
    top: "5"
  };

  const tableSelectEl = document.getElementById("d1-table");
  const filterInputEl = document.getElementById("d1-filter");
  const orderSelectEl = document.getElementById("d1-orderby");
  const topInputEl = document.getElementById("d1-top");
  const colChecksEl = document.getElementById("d1-col-checks");
  const queryFieldsWrap = document.getElementById("d1-query-fields");
  const mutationInfoEl = document.getElementById("d1-mutation-info");
  const urlCodeEl = document.getElementById("d1-url-code");
  const metricMethodEl = document.getElementById("d1-metric-method");
  const metricStatusEl = document.getElementById("d1-metric-status");
  const metricParamsEl = document.getElementById("d1-metric-params");
  const sqlOutEl = document.getElementById("d1-sql-out");
  const paramsOutEl = document.getElementById("d1-params-out");
  const responseOutEl = document.getElementById("d1-response-out");
  const responseLabelEl = document.getElementById("d1-response-label");
  const tablePreviewEl = document.getElementById("d1-table-preview");

  function getTableMeta(name) {
    return DB[name] || DB.Customers;
  }

  function parseLiteral(raw) {
    const trimmed = raw.trim();
    if (/^'(.*)'$/.test(trimmed)) return trimmed.slice(1, -1);
    if (trimmed === "true") return true;
    if (trimmed === "false") return false;
    if (trimmed === "null") return null;
    const num = Number(trimmed);
    return Number.isNaN(num) ? trimmed : num;
  }

  function compileFilter(expr, validCols) {
    const cleaned = (expr || "").trim();
    if (!cleaned) return { sql: "", params: [], predicate: null };

    // contains(Col,'value')
    const containsMatch = cleaned.match(/^contains\(\s*([A-Za-z0-9_]+)\s*,\s*'([^']*)'\s*\)$/i);
    if (containsMatch) {
      const col = validCols.find(function (c) {
        return c.toLowerCase() === containsMatch[1].toLowerCase();
      });
      if (col) {
        const needle = containsMatch[2];
        return {
          sql: `WHERE "${col}" LIKE ?`,
          params: [`%${needle}%`],
          predicate: function (row) {
            return String(row[col] || "")
              .toLowerCase()
              .includes(needle.toLowerCase());
          }
        };
      }
    }

    // Col op Value (eq, ne, gt, ge, lt, le)
    const binMatch = cleaned.match(/^([A-Za-z0-9_]+)\s+(eq|ne|gt|ge|lt|le)\s+(.+)$/i);
    if (binMatch) {
      const col = validCols.find(function (c) {
        return c.toLowerCase() === binMatch[1].toLowerCase();
      });
      if (col) {
        const opMap = { eq: "=", ne: "!=", gt: ">", ge: ">=", lt: "<", le: "<=" };
        const op = binMatch[2].toLowerCase();
        const val = parseLiteral(binMatch[3]);
        const sqlVal = typeof val === "boolean" ? (val ? 1 : 0) : val;
        return {
          sql: `WHERE "${col}" ${opMap[op]} ?`,
          params: [sqlVal],
          predicate: function (row) {
            const rv = row[col];
            if (op === "eq") return rv === val;
            if (op === "ne") return rv !== val;
            if (op === "gt") return rv > val;
            if (op === "ge") return rv >= val;
            if (op === "lt") return rv < val;
            if (op === "le") return rv <= val;
            return true;
          }
        };
      }
    }

    return { sql: "", params: [], predicate: null, invalid: true };
  }

  function buildEdmxXml() {
    const entityTypes = Object.keys(DB)
      .map(function (tName) {
        const meta = DB[tName];
        const props = meta.columns
          .map(function (c) {
            return `        <Property Name="${c.name}" Type="${c.type}" />`;
          })
          .join("\n");
        return `      <EntityType Name="${tName}">\n        <Key><PropertyRef Name="${meta.pk}" /></Key>\n${props}\n      </EntityType>`;
      })
      .join("\n");

    const sets = Object.keys(DB)
      .map(function (tName) {
        return `        <EntitySet Name="${tName}" EntityType="D1Sheet.${tName}" />`;
      })
      .join("\n");

    return `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
  <edmx:DataServices>
    <Schema Namespace="D1Sheet" xmlns="http://docs.oasis-open.org/odata/ns/edm">
${entityTypes}
      <EntityContainer Name="Container">
${sets}
      </EntityContainer>
    </Schema>
  </edmx:DataServices>
</edmx:Edmx>`;
  }

  function populateTableControls() {
    const meta = getTableMeta(state.table);
    const colNames = meta.columns.map(function (c) {
      return c.name;
    });

    // Orderby select options
    orderSelectEl.innerHTML = '<option value="">Sem ordenação</option>';
    colNames.forEach(function (c) {
      const optAsc = document.createElement("option");
      optAsc.value = `${c} asc`;
      optAsc.textContent = `${c} asc`;
      const optDesc = document.createElement("option");
      optDesc.value = `${c} desc`;
      optDesc.textContent = `${c} desc`;
      orderSelectEl.appendChild(optAsc);
      orderSelectEl.appendChild(optDesc);
    });
    orderSelectEl.value = state.orderby || "";

    // Column checkboxes
    colChecksEl.innerHTML = "";
    colNames.forEach(function (col) {
      const checked = state.select.includes(col);
      const lbl = document.createElement("label");
      lbl.className = "d1-col-chip" + (checked ? " is-checked" : "");

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = checked;
      cb.addEventListener("change", function () {
        if (cb.checked) {
          if (!state.select.includes(col)) state.select.push(col);
        } else {
          state.select = state.select.filter(function (item) {
            return item !== col;
          });
        }
        lbl.classList.toggle("is-checked", cb.checked);
        renderOutputs();
      });

      const txt = document.createElement("span");
      txt.textContent = col;
      lbl.appendChild(cb);
      lbl.appendChild(txt);
      colChecksEl.appendChild(lbl);
    });
  }

  function renderTablePreview(cols, rows, emptyMsg) {
    tablePreviewEl.innerHTML = "";
    if (!rows.length) {
      const box = document.createElement("div");
      box.className = "preview-empty";
      box.textContent = emptyMsg || "Nenhum registro retornado para este filtro.";
      tablePreviewEl.appendChild(box);
      return;
    }

    const card = document.createElement("div");
    card.className = "preview-card";
    const head = document.createElement("div");
    head.className = "preview-card-head";
    head.innerHTML = `<strong>${state.table}</strong><span>${rows.length} linha(s)</span>`;
    card.appendChild(head);

    const wrap = document.createElement("div");
    wrap.className = "preview-table-wrap";
    const table = document.createElement("table");
    table.className = "preview-table";

    const thead = document.createElement("thead");
    const trH = document.createElement("tr");
    cols.forEach(function (c) {
      const th = document.createElement("th");
      th.textContent = c;
      trH.appendChild(th);
    });
    thead.appendChild(trH);

    const tbody = document.createElement("tbody");
    rows.forEach(function (row) {
      const tr = document.createElement("tr");
      cols.forEach(function (c) {
        const td = document.createElement("td");
        td.textContent = row[c] === undefined || row[c] === null ? "null" : String(row[c]);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    tablePreviewEl.appendChild(card);
  }

  function renderOutputs() {
    const meta = getTableMeta(state.table);
    const allCols = meta.columns.map(function (c) {
      return c.name;
    });

    const isQuery = state.kind === "query";
    queryFieldsWrap.hidden = !isQuery;
    mutationInfoEl.hidden = isQuery;

    if (state.kind === "metadata") {
      mutationInfoEl.textContent =
        "O D1Sheet consulta sqlite_master e PRAGMA table_info automaticamente para gerar o XML EDMX v4 aceito pelo AppSheet, Power BI e Excel.";
      urlCodeEl.textContent = "GET /odata/$metadata";
      metricMethodEl.textContent = "GET";
      metricStatusEl.textContent = "200 OK";
      metricParamsEl.textContent = "0";
      sqlOutEl.textContent =
        "SELECT name FROM sqlite_master\nWHERE type = 'table' AND name NOT LIKE 'sqlite_%';\n\nPRAGMA table_info(\"Customers\");\nPRAGMA table_info(\"Products\");\nPRAGMA table_info(\"Orders\");";
      paramsOutEl.textContent = "[]";
      responseLabelEl.textContent = "application/xml ($metadata)";
      responseOutEl.textContent = buildEdmxXml();
      renderTablePreview(
        ["Tabela descoberta", "Chave primária", "Colunas"],
        Object.keys(DB).map(function (t) {
          return {
            "Tabela descoberta": t,
            "Chave primária": DB[t].pk,
            Colunas: DB[t].columns.length
          };
        })
      );
      return;
    }

    if (state.kind === "post") {
      const p = PRESETS.post;
      const keys = Object.keys(p.body);
      const vals = keys.map(function (k) {
        return typeof p.body[k] === "boolean" ? (p.body[k] ? 1 : 0) : p.body[k];
      });
      const quotedCols = keys.map(function (k) {
        return `"${k}"`;
      });
      const placeholders = keys.map(function () {
        return "?";
      });
      const created = Object.assign({ Id: 6 }, p.body);

      mutationInfoEl.textContent =
        "Insere o novo registro no Cloudflare D1 usando RETURNING * e devolve o item criado com status 201 Created.";
      urlCodeEl.textContent = `POST /odata/${p.table}`;
      metricMethodEl.textContent = "POST";
      metricStatusEl.textContent = "201 Created";
      metricParamsEl.textContent = String(vals.length);
      sqlOutEl.textContent = `INSERT INTO "${p.table}" (${quotedCols.join(", ")})\nVALUES (${placeholders.join(", ")})\nRETURNING *;`;
      paramsOutEl.textContent = JSON.stringify(vals, null, 2);
      responseLabelEl.textContent = "application/json (201 Created)";
      responseOutEl.textContent = JSON.stringify(
        Object.assign(
          { "@odata.context": `https://d1sheet.workers.dev/odata/$metadata#${p.table}/$entity` },
          created
        ),
        null,
        2
      );
      renderTablePreview(Object.keys(created), [created]);
      return;
    }

    if (state.kind === "patch") {
      const p = PRESETS.patch;
      const keys = Object.keys(p.body);
      const sets = keys.map(function (k) {
        return `"${k}" = ?`;
      });
      const vals = keys
        .map(function (k) {
          return typeof p.body[k] === "boolean" ? (p.body[k] ? 1 : 0) : p.body[k];
        })
        .concat([Number(p.key)]);
      const updated = Object.assign({}, DB.Customers.rows[1], p.body);

      mutationInfoEl.textContent =
        "Atualiza apenas os campos enviados no corpo da requisição (suporta Customers(2), Customers(Id=2) ou Customers/2).";
      urlCodeEl.textContent = `PATCH /odata/${p.table}(${p.key})`;
      metricMethodEl.textContent = "PATCH";
      metricStatusEl.textContent = "200 OK";
      metricParamsEl.textContent = String(vals.length);
      sqlOutEl.textContent = `UPDATE "${p.table}"\nSET ${sets.join(", ")}\nWHERE "${meta.pk}" = ?\nRETURNING *;`;
      paramsOutEl.textContent = JSON.stringify(vals, null, 2);
      responseLabelEl.textContent = "application/json (200 OK)";
      responseOutEl.textContent = JSON.stringify(
        Object.assign(
          { "@odata.context": `https://d1sheet.workers.dev/odata/$metadata#${p.table}/$entity` },
          updated
        ),
        null,
        2
      );
      renderTablePreview(Object.keys(updated), [updated]);
      return;
    }

    if (state.kind === "delete") {
      const p = PRESETS.del;
      mutationInfoEl.textContent =
        "Verifica a chave primária no D1, remove o registro com parâmetro vinculado e retorna 204 No Content.";
      urlCodeEl.textContent = `DELETE /odata/${p.table}(${p.key})`;
      metricMethodEl.textContent = "DELETE";
      metricStatusEl.textContent = "204 No Content";
      metricParamsEl.textContent = "1";
      sqlOutEl.textContent = `DELETE FROM "${p.table}"\nWHERE "${meta.pk}" = ?;`;
      paramsOutEl.textContent = JSON.stringify([Number(p.key)], null, 2);
      responseLabelEl.textContent = "204 No Content";
      responseOutEl.textContent = "// 204 No Content — registro removido com sucesso.";
      renderTablePreview(
        ["Operação", "Tabela", "Chave removida", "Status"],
        [{ Operação: "DELETE", Tabela: p.table, "Chave removida": p.key, Status: "204 No Content" }]
      );
      return;
    }

    // Interactive GET query
    const selectedCols = state.select.length ? state.select : allCols;
    const filterInfo = compileFilter(state.filter, allCols);

    const qp = [];
    if (state.select.length && state.select.length < allCols.length) {
      qp.push(`$select=${state.select.join(",")}`);
    }
    if ((state.filter || "").trim()) {
      qp.push(`$filter=${state.filter.trim()}`);
    }
    if (state.orderby) {
      qp.push(`$orderby=${state.orderby}`);
    }
    const topNum = Math.max(1, Math.min(1000, parseInt(state.top, 10) || 100));
    if (state.top) {
      qp.push(`$top=${topNum}`);
    }

    const queryStr = qp.length ? `?${qp.join("&")}` : "";
    urlCodeEl.textContent = `GET /odata/${state.table}${queryStr}`;
    metricMethodEl.textContent = "GET";
    metricStatusEl.textContent = filterInfo.invalid ? "400 Bad Request" : "200 OK";

    // Build SQL + params
    const selectClause = selectedCols
      .map(function (c) {
        return `"${c}"`;
      })
      .join(", ");

    const sqlLines = [`SELECT ${selectClause}`, `FROM "${state.table}"`];
    const params = [];

    if (filterInfo.sql) {
      sqlLines.push(filterInfo.sql);
      filterInfo.params.forEach(function (v) {
        params.push(v);
      });
    }

    if (state.orderby) {
      const parts = state.orderby.split(" ");
      sqlLines.push(`ORDER BY "${parts[0]}" ${(parts[1] || "asc").toUpperCase()}`);
    }

    sqlLines.push("LIMIT ? OFFSET ?;");
    params.push(topNum, 0);

    metricParamsEl.textContent = String(params.length);

    if (filterInfo.invalid) {
      sqlOutEl.textContent =
        '-- Filtro não reconhecido no simulador.\n-- Exemplos válidos: Balance gt 400 | IsVip eq true | contains(Title,\'Monitor\')';
      paramsOutEl.textContent = "[]";
      responseLabelEl.textContent = "application/json (400 Bad Request)";
      responseOutEl.textContent = JSON.stringify(
        {
          error: {
            code: "InvalidFilter",
            message: "Use expressões como: Balance gt 400, IsVip eq true ou contains(Title,'Monitor')."
          }
        },
        null,
        2
      );
      renderTablePreview([], [], "Ajuste a expressão de $filter para visualizar os registros.");
      return;
    }

    sqlOutEl.textContent = sqlLines.join("\n");
    paramsOutEl.textContent = JSON.stringify(params, null, 2);

    // Execute against in-memory sample DB
    let rows = meta.rows.slice();
    if (filterInfo.predicate) {
      rows = rows.filter(filterInfo.predicate);
    }
    if (state.orderby) {
      const parts = state.orderby.split(" ");
      const oCol = parts[0];
      const dir = parts[1] === "desc" ? -1 : 1;
      rows.sort(function (a, b) {
        if (a[oCol] < b[oCol]) return -1 * dir;
        if (a[oCol] > b[oCol]) return 1 * dir;
        return 0;
      });
    }
    rows = rows.slice(0, topNum).map(function (row) {
      const projected = {};
      selectedCols.forEach(function (c) {
        projected[c] = row[c];
      });
      return projected;
    });

    responseLabelEl.textContent = "application/json (OData v4)";
    responseOutEl.textContent = JSON.stringify(
      {
        "@odata.context": `https://d1sheet.workers.dev/odata/$metadata#${state.table}`,
        value: rows
      },
      null,
      2
    );

    renderTablePreview(selectedCols, rows);
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    state.preset = key;
    state.method = p.method;
    state.kind = p.kind;
    state.table = p.table;
    if (p.kind === "query") {
      state.select = p.select.slice();
      state.filter = p.filter;
      state.orderby = p.orderby;
      state.top = p.top;
      tableSelectEl.value = state.table;
      filterInputEl.value = state.filter;
      topInputEl.value = state.top;
      populateTableControls();
    }

    root.querySelectorAll("[data-d1-preset]").forEach(function (btn) {
      const active = btn.getAttribute("data-d1-preset") === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderOutputs();
  }

  // Preset buttons
  root.querySelectorAll("[data-d1-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyPreset(btn.getAttribute("data-d1-preset"));
    });
  });

  // Query builder live controls
  tableSelectEl.addEventListener("change", function () {
    state.kind = "query";
    state.table = tableSelectEl.value;
    const meta = getTableMeta(state.table);
    state.select = meta.columns.slice(0, 4).map(function (c) {
      return c.name;
    });
    state.filter = "";
    state.orderby = "";
    filterInputEl.value = "";
    populateTableControls();
    renderOutputs();
  });

  filterInputEl.addEventListener("input", function () {
    state.filter = filterInputEl.value;
    renderOutputs();
  });

  orderSelectEl.addEventListener("change", function () {
    state.orderby = orderSelectEl.value;
    renderOutputs();
  });

  topInputEl.addEventListener("input", function () {
    state.top = topInputEl.value;
    renderOutputs();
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

  // Client connection tabs (AppSheet vs Power BI / Excel)
  document.querySelectorAll("[data-client-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.getAttribute("data-client-tab");
      document.querySelectorAll("[data-client-tab]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      document.querySelectorAll("[data-client-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-client-panel") !== target;
      });
    });
  });

  // Copy buttons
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

  applyPreset("filter");
})();
