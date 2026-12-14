const steps = [
  {
    id: 'select',
    title: '1 · SELECT',
    question: '¿Qué columnas o indicadores mostrar?',
    answer: 'SELECT ciudad, COUNT(*) AS pedidos',
    block: 'SELECT ciudad, COUNT(*) AS pedidos'
  },
  {
    id: 'from',
    title: '2 · FROM',
    question: '¿De qué tabla salen los datos?',
    answer: 'FROM pedidos',
    block: 'FROM pedidos'
  },
  {
    id: 'where',
    title: '3 · WHERE',
    question: '¿Qué filas pasan los filtros?',
    answer: "WHERE estado = 'Pagado' AND ciudad IN ('Quito','Loja') AND cliente LIKE 'A%' AND fecha_entrega IS NULL",
    block: "WHERE estado = 'Pagado' AND ciudad IN ('Quito','Loja') AND cliente LIKE 'A%' AND fecha_entrega IS NULL"
  },
  {
    id: 'group',
    title: '4 · GROUP BY',
    question: '¿Por qué campo se forman los grupos?',
    answer: 'GROUP BY ciudad',
    block: 'GROUP BY ciudad'
  },
  {
    id: 'having',
    title: '5 · HAVING',
    question: '¿Qué grupos cumplen el total?',
    answer: 'HAVING COUNT(*) >= 2',
    block: 'HAVING COUNT(*) >= 2'
  },
  {
    id: 'order',
    title: '6 · ORDER BY + LIMIT',
    question: '¿Cómo ordenar y cuántas filas mostrar?',
    answer: 'ORDER BY pedidos DESC\nLIMIT 5;',
    block: 'ORDER BY pedidos DESC · LIMIT 5'
  }
];

const targets = document.querySelector('#targets');
const tiles = document.querySelector('#tiles');
const feedback = document.querySelector('#feedback');
const answer = document.querySelector('#answer');
const score = document.querySelector('#score');

let selected = null;
let checked = false;

const shuffled = (array) => [...array].sort(() => Math.random() - 0.5);

function setup() {
  selected = null;
  checked = false;
  feedback.textContent = '';
  feedback.className = 'feedback';
  answer.classList.remove('show');
  score.textContent = '0 / 6 correctos';
  targets.innerHTML = '';
  tiles.innerHTML = '';

  steps.forEach((step) => {
    const target = document.createElement('div');
    target.className = 'target';
    target.dataset.id = step.id;
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute(
      'aria-label',
      `${step.title}. ${step.question} Toca para colocar un bloque seleccionado.`
    );

    target.innerHTML = `
      <div class="target-title">${step.title}</div>
      <div class="target-question">${step.question}</div>
      <div class="drop-content"></div>
    `;

    target.addEventListener('dragover', (event) => {
      event.preventDefault();
      target.classList.add('over');
    });

    target.addEventListener('dragleave', () => {
      target.classList.remove('over');
    });

    target.addEventListener('drop', (event) => {
      event.preventDefault();
      target.classList.remove('over');
      place(event.dataTransfer.getData('text/plain'), target);
    });

    target.addEventListener('click', () => {
      if (selected) place(selected, target);
    });

    target.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (selected) place(selected, target);
      }
    });

    targets.append(target);
  });

  shuffled(steps).forEach((step) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.textContent = step.block;
    tile.dataset.id = step.id;
    tile.draggable = true;
    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-label', `Bloque ${step.block}. Toca para seleccionar.`);

    tile.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/plain', step.id);
      event.dataTransfer.effectAllowed = 'move';
    });

    tile.addEventListener('click', () => selectTile(tile));

    tile.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectTile(tile);
      }
    });

    tiles.append(tile);
  });
}

function selectTile(tile) {
  if (checked) return;

  document.querySelectorAll('.tile').forEach((item) => {
    item.classList.remove('selected');
  });

  tile.classList.add('selected');
  selected = tile.dataset.id;
  feedback.textContent = 'Bloque seleccionado: toca un espacio para colocarlo.';
  feedback.className = 'feedback';
}

function place(id, target) {
  if (checked || !id) return;

  const tile = tiles.querySelector(`.tile[data-id="${id}"]`);
  if (!tile) return;

  const oldTarget = targets.querySelector(`.target[data-id="${id}"]`);

  if (oldTarget) {
    const oldTile = tiles.querySelector(
      `.tile[data-id="${oldTarget.dataset.placed}"]`
    );

    if (oldTile) oldTile.hidden = false;

    oldTarget.querySelector('.drop-content').innerHTML = '';
    oldTarget.classList.remove('filled');
    delete oldTarget.dataset.placed;
  }

  if (target.dataset.placed) {
    const previousTile = tiles.querySelector(
      `.tile[data-id="${target.dataset.placed}"]`
    );

    if (previousTile) previousTile.hidden = false;
  }

  target.dataset.placed = id;
  target.classList.add('filled');
  target.querySelector('.drop-content').innerHTML =
    `<span class="placed">${steps.find((step) => step.id === id).block}</span>`;

  tile.hidden = true;
  selected = null;

  document.querySelectorAll('.tile').forEach((item) => {
    item.classList.remove('selected');
  });

  feedback.textContent = '';
}

document.querySelector('#check').addEventListener('click', () => {
  let correct = 0;

  document.querySelectorAll('.target').forEach((target) => {
    const isCorrect = target.dataset.placed === target.dataset.id;

    if (isCorrect) correct++;

    target.style.borderColor = isCorrect ? '#4a9a70' : '#d87867';
    target.style.borderStyle = 'solid';
  });

  score.textContent = `${correct} / 6 correctos`;
  checked = true;

  feedback.textContent = correct === 6
    ? '¡Excelente! La consulta está armada correctamente.'
    : `Tienes ${correct} de 6 correctos. Revisa el orden y vuelve a intentarlo.`;

  feedback.className = `feedback${correct === 6 ? '' : ' bad'}`;

  answer.textContent = `SELECT ciudad, COUNT(*) AS pedidos
FROM pedidos
WHERE estado = 'Pagado'
  AND ciudad IN ('Quito','Loja')
  AND cliente LIKE 'A%'
  AND fecha_entrega IS NULL
GROUP BY ciudad
HAVING COUNT(*) >= 2
ORDER BY pedidos DESC
LIMIT 5;`;

  answer.classList.add('show');
});

document.querySelector('#reset').addEventListener('click', setup);

setup();

const labData = [
  { id: 101, city: 'Quito', status: 'Pagado', total: 35 },
  { id: 102, city: 'Quito', status: 'Pendiente', total: 18 },
  { id: 103, city: 'Quito', status: 'Pagado', total: 42 },
  { id: 104, city: 'Loja', status: 'Pagado', total: 27 },
  { id: 105, city: 'Loja', status: 'Pagado', total: 31 },
  { id: 106, city: 'Loja', status: 'Cancelado', total: 12 },
  { id: 107, city: 'Cuenca', status: 'Pagado', total: 50 }
];
const labRows = document.querySelector('#lab-rows');
const labResult = document.querySelector('#lab-result');
const labWhere = document.querySelector('#lab-where');
const labHaving = document.querySelector('#lab-having');

function runLab() {
  const afterWhere = labData.filter((row) => {
    if (labWhere.value === 'pagados') return row.status === 'Pagado';
    if (labWhere.value === 'quito') return row.city === 'Quito';
    return true;
  });
  const groups = afterWhere.reduce((result, row) => {
    result[row.city] = (result[row.city] || 0) + 1;
    return result;
  }, {});
  const minCount = labHaving.value === 'dos' ? 2 : labHaving.value === 'tres' ? 3 : 0;
  const kept = Object.entries(groups).filter(([, count]) => count >= minCount);
  labRows.innerHTML = labData.map((row) => {
    const passed = afterWhere.includes(row);
    const cityKept = kept.some(([city]) => city === row.city);
    return `<tr class="${passed && cityKept ? 'row-kept' : 'row-filtered'}"><td>${row.id}</td><td>${row.city}</td><td>${row.status}</td><td>$${row.total}</td></tr>`;
  }).join('');
  const whereLabel = labWhere.options[labWhere.selectedIndex].text;
  const havingLabel = labHaving.value === 'dos' ? 'COUNT(*) >= 2' : labHaving.value === 'tres' ? 'COUNT(*) >= 3' : 'sin filtro';
  labResult.innerHTML = `<b>WHERE:</b> quedan ${afterWhere.length} de ${labData.length} filas antes de agrupar.<br><b>GROUP BY:</b> ${Object.entries(groups).map(([city, count]) => `${city}: ${count}`).join(' · ') || 'no hay grupos'}.<br><b>HAVING:</b> ${kept.length ? kept.map(([city, count]) => `${city} (${count})`).join(', ') : 'ningún grupo'} pasa <code>${havingLabel}</code>.<br><small>Verde = fila incluida en un grupo final; atenuada = eliminada por WHERE o porque su grupo no pasó HAVING.</small>`;
  document.querySelector('#lab-query').innerHTML = `SELECT ciudad, COUNT(*) AS pedidos<br>FROM pedidos<br>WHERE ${labWhere.value === 'pagados' ? "estado = 'Pagado'" : labWhere.value === 'quito' ? "ciudad = 'Quito'" : 'TRUE'}<br>GROUP BY ciudad<br>HAVING ${labHaving.value === 'todos' ? 'TRUE' : havingLabel};`;
}
document.querySelector('#lab-run').addEventListener('click', runLab);
runLab();
