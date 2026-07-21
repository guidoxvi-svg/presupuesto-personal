(function () {
  "use strict";

  const STORAGE_KEY = "libro-cuentas-v1";

  const CATS_GASTOS = ["Vivienda", "Alimentación", "Educación", "Cargas Familiares", "Transporte", "Otros"];
  const CATS_INGRESOS = ["Préstamos", "Sueldos", "Comisiones", "Servicios Prestados", "Otros"];

  const defaultState = {
    mes: "",
    gastos: [],
    ingresos: [],
    parametros: {
      tasa: 4000,
      cbToken: 0.05,
      cbComision: 50,
      cbSplit: 50,
      scToken: 0.05,
      scComision: 50,
    },
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredCloneSafe(defaultState), parsed);
    } catch (e) {
      console.error("No se pudo leer el almacenamiento local:", e);
      return structuredCloneSafe(defaultState);
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("No se pudo guardar en el almacenamiento local:", e);
    }
  }

  let state = loadState();

  // ---------- Utilidades de formato ----------
  const copFormatter = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const usdFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  const numFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

  function fmtCOP(n) { return copFormatter.format(Math.round(n || 0)); }
  function fmtUSD(n) { return usdFormatter.format(n || 0); }
  function fmtNum(n) { return numFormatter.format(Math.round(n || 0)); }

  function uid() { return Math.random().toString(36).slice(2, 10); }

  // ---------- Pestañas ----------
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
      if (btn.dataset.tab === "resumen") renderResumen();
    });
  });

  // ---------- Mes ----------
  const mesInput = document.getElementById("mes-actual");
  if (state.mes) mesInput.value = state.mes;
  else {
    const now = new Date();
    state.mes = now.toISOString().slice(0, 7);
    mesInput.value = state.mes;
  }
  mesInput.addEventListener("change", () => {
    state.mes = mesInput.value;
    saveState();
  });

  // ---------- Gastos ----------
  const formGastos = document.getElementById("form-gastos");
  formGastos.addEventListener("submit", (e) => {
    e.preventDefault();
    state.gastos.push({
      id: uid(),
      fecha: document.getElementById("g-fecha").value,
      categoria: document.getElementById("g-categoria").value,
      descripcion: document.getElementById("g-desc").value.trim(),
      valor: Number(document.getElementById("g-valor").value) || 0,
    });
    saveState();
    formGastos.reset();
    document.getElementById("g-fecha").value = todayISO();
    renderGastos();
  });

  function renderGastos() {
    const tbody = document.querySelector("#tabla-gastos tbody");
    tbody.innerHTML = "";
    state.gastos
      .slice()
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
      .forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${row.fecha || "—"}</td>
          <td>${escapeHtml(row.categoria)}</td>
          <td>${escapeHtml(row.descripcion) || "—"}</td>
          <td class="num">${fmtCOP(row.valor)}</td>
          <td><button class="row-delete" data-id="${row.id}">Eliminar</button></td>
        `;
        tbody.appendChild(tr);
      });
    tbody.querySelectorAll(".row-delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.gastos = state.gastos.filter((r) => r.id !== btn.dataset.id);
        saveState();
        renderGastos();
      });
    });

    document.getElementById("gastos-empty").style.display = state.gastos.length ? "none" : "block";

    const strip = document.getElementById("resumen-gastos-categoria");
    strip.innerHTML = CATS_GASTOS.map((cat) => {
      const total = state.gastos.filter((r) => r.categoria === cat).reduce((s, r) => s + r.valor, 0);
      return `<span class="chip">${cat}: <b>${fmtCOP(total)}</b></span>`;
    }).join("");

    const total = state.gastos.reduce((s, r) => s + r.valor, 0);
    document.getElementById("total-gastos").textContent = fmtCOP(total);
  }

  // ---------- Ingresos ----------
  const formIngresos = document.getElementById("form-ingresos");
  formIngresos.addEventListener("submit", (e) => {
    e.preventDefault();
    state.ingresos.push({
      id: uid(),
      fecha: document.getElementById("i-fecha").value,
      categoria: document.getElementById("i-categoria").value,
      descripcion: document.getElementById("i-desc").value.trim(),
      valor: Number(document.getElementById("i-valor").value) || 0,
    });
    saveState();
    formIngresos.reset();
    document.getElementById("i-fecha").value = todayISO();
    renderIngresos();
  });

  function renderIngresos() {
    const tbody = document.querySelector("#tabla-ingresos tbody");
    tbody.innerHTML = "";
    state.ingresos
      .slice()
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
      .forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${row.fecha || "—"}</td>
          <td>${escapeHtml(row.categoria)}</td>
          <td>${escapeHtml(row.descripcion) || "—"}</td>
          <td class="num">${fmtCOP(row.valor)}</td>
          <td><button class="row-delete" data-id="${row.id}">Eliminar</button></td>
        `;
        tbody.appendChild(tr);
      });
    tbody.querySelectorAll(".row-delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ingresos = state.ingresos.filter((r) => r.id !== btn.dataset.id);
        saveState();
        renderIngresos();
      });
    });

    document.getElementById("ingresos-empty").style.display = state.ingresos.length ? "none" : "block";

    const strip = document.getElementById("resumen-ingresos-categoria");
    strip.innerHTML = CATS_INGRESOS.map((cat) => {
      const total = state.ingresos.filter((r) => r.categoria === cat).reduce((s, r) => s + r.valor, 0);
      return `<span class="chip">${cat}: <b>${fmtCOP(total)}</b></span>`;
    }).join("");

    const total = state.ingresos.reduce((s, r) => s + r.valor, 0);
    document.getElementById("total-ingresos").textContent = fmtCOP(total);
  }

  // ---------- Plataformas ----------
  const paramFields = {
    tasa: document.getElementById("p-tasa"),
    cbToken: document.getElementById("p-cb-token"),
    cbComision: document.getElementById("p-cb-comision"),
    cbSplit: document.getElementById("p-cb-split"),
    scToken: document.getElementById("p-sc-token"),
    scComision: document.getElementById("p-sc-comision"),
  };
  const scSplitField = document.getElementById("p-sc-split");

  function loadParamFields() {
    paramFields.tasa.value = state.parametros.tasa;
    paramFields.cbToken.value = state.parametros.cbToken;
    paramFields.cbComision.value = state.parametros.cbComision;
    paramFields.cbSplit.value = state.parametros.cbSplit;
    paramFields.scToken.value = state.parametros.scToken;
    paramFields.scComision.value = state.parametros.scComision;
    scSplitField.value = 100 - state.parametros.cbSplit;
  }

  Object.entries(paramFields).forEach(([key, input]) => {
    input.addEventListener("input", () => {
      let val = Number(input.value) || 0;
      if (key === "cbSplit") val = Math.min(100, Math.max(0, val));
      state.parametros[key] = val;
      if (key === "cbSplit") scSplitField.value = 100 - val;
      saveState();
      renderResumen();
    });
  });

  // ---------- Resumen ----------
  function renderResumen() {
    const totalGastos = state.gastos.reduce((s, r) => s + r.valor, 0);
    const totalIngresos = state.ingresos.reduce((s, r) => s + r.valor, 0);

    const p = state.parametros;
    const tasa = p.tasa || 1;
    const cbSplit = p.cbSplit / 100;
    const scSplit = 1 - cbSplit;
    const cbCom = p.cbComision / 100;
    const scCom = p.scComision / 100;

    // Punto de equilibrio
    const beCOP = Math.max(totalGastos - totalIngresos, 0);
    const beUSD = beCOP / tasa;
    const beTokensCB = safeDiv(beUSD * cbSplit, p.cbToken * (1 - cbCom));
    const beTokensSC = safeDiv(beUSD * scSplit, p.scToken * (1 - scCom));

    // Meta 50%
    const metaTotal = totalGastos * 2; // gastos / (1 - 0.5)
    const metaPlatCOP = Math.max(metaTotal - totalIngresos, 0);
    const metaUSD = metaPlatCOP / tasa;
    const metaTokensCB = safeDiv(metaUSD * cbSplit, p.cbToken * (1 - cbCom));
    const metaTokensSC = safeDiv(metaUSD * scSplit, p.scToken * (1 - scCom));
    const ganancia = metaTotal - totalGastos;

    document.getElementById("r-total-gastos").textContent = fmtCOP(totalGastos);
    document.getElementById("r-total-ingresos").textContent = fmtCOP(totalIngresos);

    document.getElementById("be-cop").textContent = fmtCOP(beCOP);
    document.getElementById("be-usd").textContent = fmtUSD(beUSD);
    document.getElementById("be-tokens-cb").textContent = fmtNum(beTokensCB);
    document.getElementById("be-tokens-sc").textContent = fmtNum(beTokensSC);

    document.getElementById("meta-total").textContent = fmtCOP(metaTotal);
    document.getElementById("meta-cop").textContent = fmtCOP(metaPlatCOP);
    document.getElementById("meta-usd").textContent = fmtUSD(metaUSD);
    document.getElementById("meta-ganancia").textContent = fmtCOP(ganancia);
    document.getElementById("meta-tokens-cb").textContent = fmtNum(metaTokensCB);
    document.getElementById("meta-tokens-sc").textContent = fmtNum(metaTokensSC);
  }

  function safeDiv(a, b) {
    if (!b) return 0;
    return a / b;
  }

  // ---------- Reset ----------
  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("¿Borrar todos los gastos, ingresos y parámetros guardados en este navegador? Esta acción no se puede deshacer.")) return;
    state = structuredCloneSafe(defaultState);
    state.mes = todayISO().slice(0, 7);
    saveState();
    mesInput.value = state.mes;
    loadParamFields();
    renderGastos();
    renderIngresos();
    renderResumen();
  });

  // ---------- Helpers ----------
  function todayISO() { return new Date().toISOString().slice(0, 10); }

  function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  // ---------- Inicio ----------
  document.getElementById("g-fecha").value = todayISO();
  document.getElementById("i-fecha").value = todayISO();
  loadParamFields();
  renderGastos();
  renderIngresos();
  renderResumen();
})();
