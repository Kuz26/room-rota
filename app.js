const days = ['mon','tue','wed','thu','fri'];
const labels = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const sessions = ['am','pm'];
const rooms = Array.from({ length: 16 }, (_, i) => i + 1);

const sample = {
  '2-mon-am': 'HK(D)', '2-mon-pm': 'HK',
  '3-mon-am': 'KDB', '3-mon-pm': 'KDB',
  '4-mon-am': 'KC', '5-mon-am': 'KG', '5-mon-pm': 'KG',
  '6-mon-am': 'DS', '8-mon-am': 'EG', '8-mon-pm': 'EG',
  '9-mon-am': 'VH', '9-mon-pm': 'VH(D)', '11-mon-am': 'EH', '11-mon-pm': 'EH',
  '12-mon-am': 'SH', '15-mon-am': 'KK', '15-mon-pm': 'KK',

  '1-tue-am': 'RS', '1-tue-pm': 'RS',
  '3-tue-am': 'KDB', '3-tue-pm': 'KDB',
  '4-tue-am': 'KC(D)', '5-tue-am': 'DA', '5-tue-pm': 'DA',
  '6-tue-pm': 'DS(D)', '7-tue-am': 'KP', '7-tue-pm': 'KP',
  '8-tue-am': 'EG', '8-tue-pm': 'EG', '9-tue-am': 'VH', '9-tue-pm': 'VH',
  '10-tue-am': 'DSp', '10-tue-pm': 'DSp', '11-tue-am': 'EH', '11-tue-pm': 'EH',
  '12-tue-am': 'SH', '15-tue-am': 'KK', '15-tue-pm': 'KK', '16-tue-am': 'LC', '16-tue-pm': 'LC',

  '1-wed-am': 'MK(I)', '1-wed-pm': 'RS(D)', '2-wed-am': 'HK', '2-wed-pm': 'HK',
  '3-wed-am': 'YY(D)', '3-wed-pm': 'YY', '4-wed-am': 'KC', '4-wed-pm': 'MK(I)',
  '5-wed-pm': 'KG', '6-wed-am': 'DS', '7-wed-am': 'SB', '7-wed-pm': 'SB',
  '8-wed-am': 'PD', '8-wed-pm': 'PD', '9-wed-am': 'VH', '9-wed-pm': 'VH',
  '10-wed-am': 'DSp', '10-wed-pm': 'DSp', '11-wed-am': 'EH', '11-wed-pm': 'EH',
  '12-wed-am': 'SH', '13-wed-am': 'RS', '15-wed-am': 'KK', '15-wed-pm': 'KK', '16-wed-am': 'LC', '16-wed-pm': 'LC',

  '1-thu-am': 'BA', '1-thu-pm': 'BA(D)', '2-thu-am': 'HK(D)', '2-thu-pm': 'HK',
  '3-thu-am': 'YY', '3-thu-pm': 'YY', '4-thu-am': 'KC', '4-thu-pm': 'DA',
  '5-thu-am': 'JB', '5-thu-pm': 'JB', '6-thu-pm': 'DS', '7-thu-pm': 'PD',
  '8-thu-am': 'EG', '8-thu-pm': 'EG', '9-thu-am': 'MK(I)', '9-thu-pm': 'MK(I)',
  '10-thu-am': 'DSp', '10-thu-pm': 'DSp', '11-thu-am': 'SH',
  '13-thu-pm': 'KG', '15-thu-am': 'LC', '15-thu-pm': 'LC',

  '1-fri-am': 'BA', '1-fri-pm': 'BA', '2-fri-am': 'HK', '2-fri-pm': 'HK',
  '3-fri-am': 'YY(D)', '3-fri-pm': 'YY', '4-fri-am': 'KC', '5-fri-am': 'JB',
  '6-fri-pm': 'DS(D)', '7-fri-am': 'SB', '7-fri-pm': 'SB', '8-fri-am': 'EG', '8-fri-pm': 'EG',
  '9-fri-am': 'DA', '9-fri-pm': 'DA(D)', '10-fri-am': 'DSp', '10-fri-pm': 'DSp',
  '11-fri-am': 'SH', '13-fri-am': 'GPims', '15-fri-pm': 'PD'
};

const tbody = document.getElementById('rotaBody');
const weekPicker = document.getElementById('weekPicker');
const searchBox = document.getElementById('searchBox');
const saveStatus = document.getElementById('saveStatus');
const notes = document.getElementById('notes');

function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  return d.toISOString().slice(0, 10);
}
function keyPrefix() { return `gp-rota:${weekPicker.value}`; }
function cellKey(room, day, session) { return `${room}-${day}-${session}`; }
function loadData() {
  const saved = localStorage.getItem(keyPrefix());
  return saved ? JSON.parse(saved) : { entries: { ...sample }, notes: '' };
}
function saveData(data) {
  localStorage.setItem(keyPrefix(), JSON.stringify(data));
  saveStatus.textContent = `Saved ${new Date().toLocaleTimeString()}`;
}

function render() {
  const data = loadData();
  tbody.innerHTML = '';
  for (const room of rooms) {
    const tr = document.createElement('tr');
    const roomCell = document.createElement('td');
    roomCell.textContent = room;
    roomCell.className = 'room';
    tr.appendChild(roomCell);
    for (const day of days) {
      for (const session of sessions) {
        const td = document.createElement('td');
        td.contentEditable = 'true';
        td.dataset.key = cellKey(room, day, session);
        td.dataset.slot = `${day}-${session}`;
        td.textContent = data.entries[td.dataset.key] || '';
        td.addEventListener('input', () => {
          const fresh = loadData();
          fresh.entries[td.dataset.key] = td.textContent.trim();
          saveData(fresh);
          highlight();
        });
        tr.appendChild(td);
      }
    }
    tbody.appendChild(tr);
  }
  notes.value = data.notes || '';
  highlight();
}

function highlight() {
  const q = searchBox.value.trim().toLowerCase();
  const bySlot = {};
  document.querySelectorAll('td[contenteditable="true"]').forEach(td => {
    td.classList.remove('match', 'duplicate');
    const value = td.textContent.trim().toLowerCase();
    if (q && value.includes(q)) td.classList.add('match');
    const clean = value.replace(/\(.*?\)/g, '').trim();
    if (!clean) return;
    const k = `${td.dataset.slot}:${clean}`;
    bySlot[k] = bySlot[k] || [];
    bySlot[k].push(td);
  });
  Object.values(bySlot).forEach(group => {
    if (group.length > 1) group.forEach(td => td.classList.add('duplicate'));
  });
}

weekPicker.value = mondayOf(new Date());
render();

weekPicker.addEventListener('change', () => { weekPicker.value = mondayOf(weekPicker.value); render(); });
searchBox.addEventListener('input', highlight);
document.getElementById('clearSearch').addEventListener('click', () => { searchBox.value = ''; highlight(); });
notes.addEventListener('input', () => { const data = loadData(); data.notes = notes.value; saveData(data); });

document.getElementById('prevWeek').addEventListener('click', () => {
  const d = new Date(weekPicker.value); d.setDate(d.getDate() - 7); weekPicker.value = mondayOf(d); render();
});
document.getElementById('nextWeek').addEventListener('click', () => {
  const d = new Date(weekPicker.value); d.setDate(d.getDate() + 7); weekPicker.value = mondayOf(d); render();
});
document.getElementById('copyWeek').addEventListener('click', () => {
  const current = weekPicker.value;
  const d = new Date(current); d.setDate(d.getDate() - 7);
  const previousKey = `gp-rota:${mondayOf(d)}`;
  const previous = localStorage.getItem(previousKey);
  if (previous) {
    localStorage.setItem(`gp-rota:${current}`, previous);
    render();
    saveStatus.textContent = 'Copied previous week';
  } else {
    saveStatus.textContent = 'No previous week saved';
  }
});
