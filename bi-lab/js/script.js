/* =====================================================
   BI Lab · Lógica (JavaScript puro, sin librerías)
   ===================================================== */
"use strict";

/* ---------- Utilidades ---------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const money = (n) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const round2 = (n) => Math.round(n * 100) / 100;

/* ---------- Datos de ejemplo (ficticios) ---------- */
const SALES = [
  ["Laptop", "Norte", "Tecnología", 1200], ["Monitor", "Sur", "Tecnología", 450],
  ["Teclado", "Centro", "Tecnología", 150], ["Tablet", "Norte", "Tecnología", 600],
  ["Impresora", "Sur", "Tecnología", 300], ["Silla", "Norte", "Muebles", 250],
  ["Escritorio", "Sur", "Muebles", 700], ["Estante", "Centro", "Muebles", 180],
  ["Sofá", "Norte", "Muebles", 900], ["Mesa", "Centro", "Muebles", 420],
  ["Cuadernos", "Norte", "Oficina", 80], ["Archivador", "Sur", "Oficina", 220],
  ["Papel", "Centro", "Oficina", 120], ["Bolígrafos", "Sur", "Oficina", 40],
  ["Pizarra", "Centro", "Oficina", 160], ["Servidor", "Centro", "Tecnología", 2100]
].map(([product, region, category, amount]) => ({ product, region, category, amount }));

/* ---------- Funciones de agregación ---------- */
const sum = (values) => values.reduce((total, v) => total + v, 0);
const AGG = {
  sum:   { label: "SUMA",     fn: sum },
  avg:   { label: "PROMEDIO", fn: (v) => (v.length ? sum(v) / v.length : 0) },
  count: { label: "CONTAR",   fn: (v) => v.length },
  min:   { label: "MÍN",      fn: (v) => (v.length ? Math.min(...v) : 0) },
  max:   { label: "MÁX",      fn: (v) => (v.length ? Math.max(...v) : 0) }
};

/* ---------- Modo claro / oscuro ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
}

// localStorage puede estar bloqueado al abrir como archivo local: se protege con try
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) { /* sin persistencia */ }
setTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

$("#themeToggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) { /* sin persistencia */ }
});

/* =====================================================
   Diagrama 1 · Embudo de filtros
   ===================================================== */
const demo = { cat: false, reg: false };

$("#dots").innerHTML = SALES.map((r) =>
  `<span class="dot" title="${r.product} · ${r.region} · ${r.category}"></span>`).join("");

function renderFunnel() {
  const passCat = (r) => !demo.cat || r.category === "Tecnología";
  const passReg = (r) => !demo.reg || r.region === "Norte";
  const afterCat = SALES.filter(passCat);
  const afterReg = afterCat.filter(passReg);

  $("#f0").textContent = SALES.length;
  $("#f1").textContent = afterCat.length;
  $("#f2").textContent = afterReg.length;

  // El ancho de cada etapa representa cuántas filas quedan (mínimo 60% para leerse)
  const width = (n) => `${60 + 40 * (n / SALES.length)}%`;
  $("#stage1").style.setProperty("--w", width(afterCat.length));
  $("#stage2").style.setProperty("--w", width(afterReg.length));

  $$(".dot").forEach((dot, i) => {
    dot.classList.toggle("off", !(passCat(SALES[i]) && passReg(SALES[i])));
  });
}

$$("[data-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.demo;
    demo[key] = !demo[key];
    button.setAttribute("aria-pressed", demo[key]);
    renderFunnel();
  });
});
renderFunnel();

/* =====================================================
   Diagrama 2 · Árbol de agrupación
   ===================================================== */
const GROUPS = { "Tecnología": [1200, 450, 150], "Muebles": [250, 700, 400], "Oficina": [80, 220, 120] };

function renderTree(aggKey) {
  $("#groupTree").innerHTML = Object.entries(GROUPS).map(([name, values]) => {
    const result = AGG[aggKey].fn(values);
    return `<div class="branch">
      <h4>${name}</h4>
      <div class="values">${values.map((v) => `<span>${v}</span>`).join("")}</div>
      <small class="hint">⬇ ${AGG[aggKey].label}</small>
      <div class="result">${aggKey === "count" ? result : money(round2(result))}</div>
    </div>`;
  }).join("");
}

$$("#aggButtons .chip").forEach((button) => {
  button.addEventListener("click", () => {
    $$("#aggButtons .chip").forEach((b) => b.setAttribute("aria-pressed", b === button));
    renderTree(button.dataset.agg);
  });
});
renderTree("sum");

/* =====================================================
   Diagrama 3 · Medidor de KPI
   ===================================================== */
const GOAL = 50000;

function renderGauge() {
  const value = Number($("#kpiRange").value);
  const pct = Math.round((value / GOAL) * 100);
  const fill = $("#gaugeFill");

  // El arco mide 120 unidades (pathLength) = 120% de la meta
  fill.style.strokeDasharray = `${Math.min(pct, 120)} 200`;
  fill.style.opacity = pct === 0 ? 0 : 1;

  const [color, text] = pct >= 100 ? ["teal", "🟢 Meta cumplida"]
                      : pct >= 70  ? ["amber", "🟡 En camino, pero falta"]
                      :              ["rose", "🔴 En riesgo"];
  fill.style.stroke = `var(--${color})`;
  $("#gaugePct").textContent = pct + "%";
  $("#gaugeValue").textContent = money(value);
  $("#kpiStatus").textContent = text;
}
$("#kpiRange").addEventListener("input", renderGauge);
renderGauge();

/* =====================================================
   Juego 1 · Simulador de filtros y agregación
   ===================================================== */

/* --- Retos: la respuesta se calcula a partir de los datos --- */
const amounts = (test) => SALES.filter(test).map((r) => r.amount);

const CHALLENGES = [
  {
    text: "Filtra por categoría Tecnología y calcula el PROMEDIO de ventas.",
    answer: AGG.avg.fn(amounts((r) => r.category === "Tecnología")),
    tip: "Elige Categoría = Tecnología y pulsa PROMEDIO."
  },
  {
    text: "¿Cuánto SUMAN las ventas de la región Norte?",
    answer: AGG.sum.fn(amounts((r) => r.region === "Norte")),
    tip: "Deja Categoría en «Todas», elige Región = Norte y pulsa SUMA."
  },
  {
    text: "Región Sur y monto mínimo de $300: ¿cuántas ventas hay (CONTAR)?",
    answer: AGG.count.fn(amounts((r) => r.region === "Sur" && r.amount >= 300)),
    tip: "Región = Sur, Monto mínimo = 300 (incluye el 300) y pulsa CONTAR."
  }
];

const game1 = { index: 0, score: 0, attempts: 0 };

/* --- Filtros y tabla --- */
function fillSelect(select, key) {
  const options = [...new Set(SALES.map((r) => r[key]))];
  select.innerHTML = `<option value="">Todas</option>` +
    options.map((o) => `<option value="${o}">${o}</option>`).join("");
}
fillSelect($("#fRegion"), "region");
fillSelect($("#fCategory"), "category");

function filteredRows() {
  const region = $("#fRegion").value;
  const category = $("#fCategory").value;
  const min = Number($("#fMin").value) || 0;
  return SALES.filter((r) =>
    (!region || r.region === region) &&
    (!category || r.category === category) &&
    r.amount >= min);
}

function renderTable() {
  const rows = filteredRows();
  $("#tableBody").innerHTML = rows.length
    ? rows.map((r) => `<tr><td>${r.product}</td><td>${r.region}</td><td>${r.category}</td><td class="num">${money(r.amount)}</td></tr>`).join("")
    : `<tr><td colspan="4">Ninguna fila cumple los filtros.</td></tr>`;
  $("#rowCount").textContent = `Mostrando ${rows.length} de ${SALES.length} filas`;
}

["#fRegion", "#fCategory", "#fMin"].forEach((id) => $(id).addEventListener("input", renderTable));

function clearFilters() {
  $("#fRegion").value = "";
  $("#fCategory").value = "";
  $("#fMin").value = "";
  renderTable();
}
$("#clearFilters").addEventListener("click", clearFilters);

/* --- Mini calculadora (sin eval) --- */
let expression = "";
let justCalculated = false;

const showCalc = (text) => { $("#calcDisplay").textContent = text || "0"; };

/** Evalúa una expresión con + − × ÷ respetando la prioridad de operadores. */
function evaluate(expr) {
  const tokens = expr.match(/\d*\.?\d+|[+\-×÷]/g);
  if (!tokens) return 0;

  let i = 0;
  const readNumber = () => {
    let sign = 1;
    while (tokens[i] === "-") { sign *= -1; i++; }
    return sign * Number(tokens[i++]);
  };
  const readTerm = () => {
    let value = readNumber();
    while (tokens[i] === "×" || tokens[i] === "÷") {
      const op = tokens[i++];
      const next = readNumber();
      value = op === "×" ? value * next : value / next;
    }
    return value;
  };

  let total = readTerm();
  while (i < tokens.length) {
    const op = tokens[i++];
    const term = readTerm();
    total = op === "+" ? total + term : total - term;
  }
  return total;
}

function pressKey(key) {
  const isOperator = "+-×÷".includes(key);

  if (key === "C") {
    expression = "";
  } else if (key === "⌫") {
    expression = expression.slice(0, -1);
  } else if (key === "=") {
    const result = evaluate(expression);
    if (!Number.isFinite(result)) {      // división entre cero o expresión incompleta
      expression = "";
      showCalc("Error");
      return;
    }
    expression = String(round2(result));
    justCalculated = true;
    showCalc(expression);
    return;
  } else if (isOperator) {
    // Sustituye el operador anterior en lugar de encadenar dos
    if (/[+\-×÷]$/.test(expression)) expression = expression.slice(0, -1);
    if (expression || key === "-") expression += key;
  } else {
    if (justCalculated) expression = "";   // un número nuevo reemplaza el resultado
    const currentNumber = expression.split(/[+\-×÷]/).pop();
    if (key === "." && currentNumber.includes(".")) return;
    expression += key === "." && !currentNumber ? "0." : key;
  }
  justCalculated = false;
  showCalc(expression);
}

$("#keypad").innerHTML = ["C", "⌫", "÷", "×", "7", "8", "9", "-", "4", "5", "6", "+", "1", "2", "3", "=", "0", "."]
  .map((k) => `<button type="button" class="${"÷×-+=".includes(k) ? "op" : ""}" data-key="${k}">${k}</button>`)
  .join("");

$("#keypad").addEventListener("click", (event) => {
  const key = event.target.dataset.key;
  if (key) pressKey(key);
});

$("#calcAgg").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.id === "useResult") {         // copia la pantalla a la respuesta
    const shown = $("#calcDisplay").textContent;
    if (!$("#answerInput").disabled && shown !== "Error") {
      const result = evaluate(shown);
      if (Number.isFinite(result)) $("#answerInput").value = String(round2(result));
    }
    return;
  }
  const values = filteredRows().map((r) => r.amount);
  expression = String(round2(AGG[button.dataset.agg].fn(values)));
  justCalculated = true;
  showCalc(expression);
});

/* --- Retos y puntaje --- */
/** Acepta "960", "$2,950", "2950.00" o "960,5". */
function parseAnswer(text) {
  let clean = text.replace(/[$\s]/g, "");
  if (/^\d{1,3}([.,]\d{3})+$/.test(clean)) clean = clean.replace(/[.,]/g, ""); // separador de miles
  else if (clean.includes(",") && clean.includes(".")) clean = clean.replace(/,/g, "");
  else clean = clean.replace(",", ".");
  return clean === "" ? NaN : Number(clean);
}

function setFeedback(element, text, type) {
  element.textContent = text;
  element.className = "feedback " + type;
}

function setAnswerEnabled(enabled) {
  $("#answerInput").disabled = !enabled;
  $("#checkBtn").disabled = !enabled;
}

function loadChallenge() {
  game1.attempts = 0;
  $("#challengeStep").textContent = `Reto ${game1.index + 1} de ${CHALLENGES.length}`;
  $("#challengeText").textContent = CHALLENGES[game1.index].text;
  $("#answerForm").reset();
  setAnswerEnabled(true);
  $("#nextBtn").hidden = true;
  setFeedback($("#feedback1"), "", "");
  clearFilters();
  expression = "";
  showCalc("");
}

$("#answerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("#checkBtn").disabled) return;

  const given = parseAnswer($("#answerInput").value);
  if (!Number.isFinite(given)) {
    setFeedback($("#feedback1"), "Escribe un número, por ejemplo 250.", "bad");
    return;
  }

  const challenge = CHALLENGES[game1.index];
  game1.attempts++;

  if (Math.abs(given - challenge.answer) < 0.01) {
    const points = game1.attempts === 1 ? 10 : 5;
    game1.score += points;
    $("#score1").textContent = game1.score;
    setFeedback($("#feedback1"), `✅ ¡Correcto! +${points} puntos`, "ok");
    setAnswerEnabled(false);
    const last = game1.index === CHALLENGES.length - 1;
    $("#nextBtn").textContent = last ? "Jugar de nuevo ↺" : "Siguiente ➜";
    $("#nextBtn").hidden = false;
    if (last) $("#feedback1").textContent += ` · Puntaje final: ${game1.score}/30 🏆`;
  } else {
    setFeedback($("#feedback1"), `❌ Aún no. Pista: ${challenge.tip}`, "bad");
  }
});

$("#nextBtn").addEventListener("click", () => {
  game1.index = (game1.index + 1) % CHALLENGES.length;
  if (game1.index === 0) {
    game1.score = 0;
    $("#score1").textContent = 0;
  }
  loadChallenge();
});

renderTable();
loadChallenge();

/* =====================================================
   Juego 2 · Constructor de indicadores
   ===================================================== */
const KPI_OPTIONS = ["Ingresos totales", "Ticket promedio", "Clientes activos", "Tiempo máximo de entrega", "Tasa de conversión", "Stock mínimo"];
const FN_OPTIONS = ["SUMA", "PROMEDIO", "CONTAR DISTINTOS", "MÁX", "MÍN", "(compras ÷ visitas) × 100"];

const SCENARIOS = [
  { text: "La gerente quiere saber cuánto dinero entró por ventas este mes.", kpi: "Ingresos totales", fn: "SUMA",
    why: "Los ingresos se obtienen sumando el monto de todas las ventas." },
  { text: "Se quiere conocer cuánto gasta, en promedio, un cliente en cada compra.", kpi: "Ticket promedio", fn: "PROMEDIO",
    why: "Con una fila por compra, el promedio del monto da el ticket promedio." },
  { text: "¿Cuántas personas diferentes compraron este trimestre? (algunas compraron varias veces)", kpi: "Clientes activos", fn: "CONTAR DISTINTOS",
    why: "Contar distintos evita contar dos veces al mismo cliente." },
  { text: "Logística necesita detectar el peor caso: la entrega que más tardó.", kpi: "Tiempo máximo de entrega", fn: "MÁX",
    why: "MÁX devuelve el valor más alto de la columna de días." },
  { text: "La tienda web quiere saber qué porcentaje de visitas termina en compra.", kpi: "Tasa de conversión", fn: "(compras ÷ visitas) × 100",
    why: "Es un campo calculado: divide dos conteos y lo expresa en porcentaje." },
  { text: "Bodega quiere identificar la menor cantidad en existencia entre todos sus productos.", kpi: "Stock mínimo", fn: "MÍN",
    why: "MÍN encuentra el valor más bajo y alerta de un posible quiebre de stock." }
];

const game2 = { order: [], index: 0, score: 0, picks: { kpi: null, fn: null }, locked: false };
const slots = { kpi: $('.slot[data-type="kpi"]'), fn: $('.slot[data-type="fn"]') };
const SLOT_HINT = { kpi: "Suelta aquí el indicador", fn: "Suelta aquí la función" };

/** Mezcla Fisher-Yates (no modifica el original). */
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderSlots() {
  Object.entries(slots).forEach(([type, slot]) => {
    const value = game2.picks[type];
    slot.textContent = value || SLOT_HINT[type];
    slot.className = "slot" + (value ? " filled" : "");
  });
  $("#validateBtn").disabled = game2.locked || !(game2.picks.kpi && game2.picks.fn);
}

function place(type, value) {
  if (game2.locked) return;
  game2.picks[type] = value;
  renderSlots();
}

function renderBank(container, type, options) {
  container.innerHTML = "";
  shuffle(options).forEach((value) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = value;
    chip.draggable = true;
    chip.addEventListener("click", () => place(type, value));   // táctil y teclado
    chip.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", JSON.stringify({ type, value }));
    });
    container.appendChild(chip);
  });
}

Object.entries(slots).forEach(([type, slot]) => {
  slot.addEventListener("dragover", (event) => { event.preventDefault(); slot.classList.add("over"); });
  slot.addEventListener("dragleave", () => slot.classList.remove("over"));
  slot.addEventListener("drop", (event) => {
    event.preventDefault();
    slot.classList.remove("over");
    try {
      const data = JSON.parse(event.dataTransfer.getData("text/plain"));
      if (data.type === type) place(type, data.value);   // solo acepta su propio tipo
    } catch (e) { /* se soltó algo ajeno al juego */ }
  });
  slot.addEventListener("click", () => place(type, null));               // vaciar casilla
  slot.addEventListener("keydown", (event) => { if (event.key === "Enter") place(type, null); });
});

function loadScenario() {
  game2.picks = { kpi: null, fn: null };
  game2.locked = false;
  $("#scenario").textContent = `Escenario ${game2.index + 1}/${SCENARIOS.length}: ${game2.order[game2.index].text}`;
  $("#progressBar").style.width = `${(game2.index / SCENARIOS.length) * 100}%`;
  renderBank($("#kpiBank"), "kpi", KPI_OPTIONS);
  renderBank($("#fnBank"), "fn", FN_OPTIONS);
  setFeedback($("#feedback2"), "", "");
  $("#validateBtn").hidden = false;
  $("#nextScenario").hidden = true;
  renderSlots();
}

$("#validateBtn").addEventListener("click", () => {
  const scenario = game2.order[game2.index];
  game2.locked = true;

  let hits = 0;
  Object.entries(slots).forEach(([type, slot]) => {
    const ok = game2.picks[type] === scenario[type];
    slot.classList.add(ok ? "ok" : "bad");
    if (ok) hits++;
  });
  game2.score += hits;
  $("#score2").textContent = game2.score;

  const message = hits === 2
    ? `✅ ¡Perfecto! ${scenario.why}`
    : `❌ ${hits}/2. Correcto: ${scenario.kpi} + ${scenario.fn}. ${scenario.why}`;
  setFeedback($("#feedback2"), message, hits === 2 ? "ok" : "bad");

  $("#progressBar").style.width = `${((game2.index + 1) / SCENARIOS.length) * 100}%`;
  $("#validateBtn").hidden = true;
  $("#nextScenario").hidden = false;
  $("#nextScenario").textContent = game2.index === SCENARIOS.length - 1 ? "Ver marcador final 🏁" : "Siguiente ➜";
});

$("#nextScenario").addEventListener("click", () => {
  game2.index++;
  if (game2.index < SCENARIOS.length) {
    loadScenario();
    return;
  }
  const max = SCENARIOS.length * 2;
  const ratio = game2.score / max;
  $("#finalScore").textContent = `${game2.score}/${max}`;
  $("#finalMessage").textContent =
    ratio === 1 ? "🏆 ¡Experto en KPIs!" : ratio >= 0.7 ? "👏 ¡Muy bien! Repasa los fallos." : "📚 Repasa los temas e inténtalo otra vez.";
  $("#builder").hidden = true;
  $("#finalBoard").hidden = false;
});

function startGame2() {
  Object.assign(game2, { order: shuffle(SCENARIOS), index: 0, score: 0 });
  $("#score2").textContent = 0;
  $("#max2").textContent = SCENARIOS.length * 2;
  $("#builder").hidden = false;
  $("#finalBoard").hidden = true;
  loadScenario();
}
$("#restart2").addEventListener("click", startGame2);
startGame2();