// Снимок учебной выборки из example.csv.
const rows = [
  {
    "period": "2026-12-01..2026-12-07",
    "source": "instagram",
    "campaign": "backend_guide",
    "ga4_sessions": 120,
    "ga4_lead_events": 11,
    "leads_unique": 9,
    "leads_done": 6
  },
  {
    "period": "2026-12-01..2026-12-07",
    "source": "telegram",
    "campaign": "lesson07",
    "ga4_sessions": 80,
    "ga4_lead_events": 7,
    "leads_unique": 7,
    "leads_done": 5
  },
  {
    "period": "2026-12-01..2026-12-07",
    "source": "vk",
    "campaign": "winter",
    "ga4_sessions": 54,
    "ga4_lead_events": 4,
    "leads_unique": 3,
    "leads_done": 2
  }
];

const filters = ['period', 'source', 'campaign'].map(key => document.getElementById(key));
const metrics = ['ga4_sessions', 'ga4_lead_events', 'leads_unique', 'leads_done'];
const tbody = document.querySelector('tbody');
const tfoot = document.querySelector('tfoot');
const query = new URLSearchParams(location.search);
const percent = new Intl.NumberFormat('ru', {
  style: 'percent', maximumFractionDigits: 2,
});

function addRow(parent, values) {
  const row = parent.insertRow();
  for (const value of values) row.insertCell().textContent = value;
}

function conversion(values) {
  const [sessions, , leads] = values;
  return sessions ? percent.format(leads / sessions) : '—';
}

function render() {
  const selected = rows.filter(row => filters.every(filter => !filter.value || row[filter.id] === filter.value));
  tbody.replaceChildren();
  tfoot.replaceChildren();
  if (!selected.length) {
    const cell = tbody.insertRow().insertCell();
    cell.colSpan = 7;
    cell.textContent = 'Для выбранных фильтров данных нет.';
    return;
  }
  for (const row of selected) {
    const values = metrics.map(key => row[key]);
    addRow(tbody, [row.source, row.campaign, ...values, conversion(values)]);
  }
  const totals = metrics.map(key => selected.reduce((sum, row) => sum + row[key], 0));
  addRow(tfoot, ['Итого', '', ...totals, conversion(totals)]);
}

for (const filter of filters) {
  filter.add(new Option('Все', ''));
  for (const value of new Set(rows.map(row => row[filter.id]))) filter.add(new Option(value));
  const initial = query.get(filter.id);
  if (Array.from(filter.options).some(option => option.value === initial)) filter.value = initial;
  filter.addEventListener('change', render);
}
render();
