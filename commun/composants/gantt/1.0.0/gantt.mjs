import { encodeCells, decodeCells, validateGrid } from './codec.mjs';
// Bibliothèque de vue purement pédagogique. Le connecteur P2 est seul responsable des écritures H1.
export function mountGantt({ root, field, rows, columns, label = 'Planning des interventions', readOnly = false }) {
  if (!(root instanceof Element) || !(field instanceof HTMLInputElement) || field.type !== 'text' || !field.hasAttribute('data-tp-field')) throw Error('Gantt : conteneur ou champ P2 text invalide');
  const grid = validateGrid(rows, columns);
  const selected = new Set();
  const key = (r, c) => JSON.stringify([r, c]);
  let gesture = null;
  let disabled = Boolean(readOnly);
  const abort = new AbortController();
  const css = new URL('./gantt.css', import.meta.url);
  // CSS relative au module résolu localement, sans chemin NAS ou URL Pages codée dans le paquet.
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = css.href;
  root.replaceChildren(styles);
  const wrapper = document.createElement('div'); wrapper.className = 'c2-gantt';
  const heading = document.createElement('h2'); heading.textContent = label; heading.className = 'c2-gantt__title';
  const help = document.createElement('p'); help.className = 'c2-gantt__help'; help.textContent = 'Cliquez ou balayez pour sélectionner ou désélectionner. Au clavier : Tab puis Espace ou Entrée.';
  const error = document.createElement('p'); error.className = 'c2-gantt__error'; error.setAttribute('role', 'alert'); error.hidden = true;
  const scroll = document.createElement('div'); scroll.className = 'c2-gantt__scroll'; scroll.tabIndex = 0; scroll.setAttribute('aria-label', 'Grille du planning, défilement horizontal possible');
  const table = document.createElement('table'); table.className = 'c2-gantt__table';
  const caption = document.createElement('caption'); caption.textContent = label; table.append(caption);
  const thead = document.createElement('thead'); const headers = document.createElement('tr'); const corner = document.createElement('th'); corner.scope = 'col'; corner.textContent = 'Intervention'; headers.append(corner);
  for (const c of grid.columns) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = c.label; headers.append(th); }
  thead.append(headers); table.append(thead);
  const tbody = document.createElement('tbody'); const buttons = new Map();
  for (const row of grid.rows) {
    const tr = document.createElement('tr'); const th = document.createElement('th'); th.scope = 'row'; th.textContent = row.label; tr.append(th);
    for (const column of grid.columns) {
      const td = document.createElement('td'); const button = document.createElement('button'); button.type = 'button'; button.className = 'c2-gantt__cell'; button.dataset.row = row.id; button.dataset.column = column.id; button.setAttribute('aria-label', `${row.label}, ${column.label}`); button.setAttribute('aria-pressed', 'false'); button.textContent = '·'; button.disabled = disabled;
      td.append(button); tr.append(td); buttons.set(key(row.id, column.id), button);
    }
    tbody.append(tr);
  }
  table.append(tbody); scroll.append(table); wrapper.append(heading, help, error, scroll); root.append(wrapper);
  const render = () => { for (const [k, button] of buttons) { const active = selected.has(k); button.setAttribute('aria-pressed', String(active)); button.textContent = active ? '✓' : '·'; } };
  const showError = (message) => { error.hidden = !message; error.textContent = message || ''; };
  const emit = () => {
    field.value = encodeCells([...selected].map(k => JSON.parse(k)), grid.rows, grid.columns);
    // Les événements DOM déclenchent uniquement le connecteur P2 existant.
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const toggle = (button, mode) => {
    const k = key(button.dataset.row, button.dataset.column);
    const was = selected.has(k);
    if (mode === 'add' && was || mode === 'remove' && !was) return false;
    if (mode === 'remove' || mode === undefined && was) selected.delete(k); else selected.add(k);
    return true;
  };
  const commit = () => { render(); emit(); showError(''); };
  const cellsAt = (event) => {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const cell = target?.closest?.('.c2-gantt__cell');
    return cell && root.contains(cell) ? cell : null;
  };
  const start = (event) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    const cell = event.target.closest('.c2-gantt__cell'); if (!cell) return;
    event.preventDefault();
    const k = key(cell.dataset.row, cell.dataset.column);
    gesture = { id: event.pointerId, mode: selected.has(k) ? 'remove' : 'add', touched: new Set(), changed: false, initial: new Set(selected) };
    cell.setPointerCapture(event.pointerId);
    touch(cell);
  };
  const touch = (cell) => {
    if (!gesture || disabled) return;
    const k = key(cell.dataset.row, cell.dataset.column);
    if (gesture.touched.has(k)) return;
    gesture.touched.add(k);
    if (toggle(cell, gesture.mode)) { gesture.changed = true; render(); }
  };
  const move = (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const cell = cellsAt(event); if (cell) touch(cell);
  };
  const finish = (event, cancelled = false) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const changed = gesture.changed;
    if (cancelled) { selected.clear(); for (const k of gesture.initial) selected.add(k); render(); }
    gesture = null;
    if (changed && !cancelled) commit();
  };
  table.addEventListener('pointerdown', start, { signal: abort.signal });
  table.addEventListener('pointermove', move, { signal: abort.signal });
  table.addEventListener('pointerup', finish, { signal: abort.signal });
  table.addEventListener('pointercancel', e => finish(e, true), { signal: abort.signal });
  table.addEventListener('lostpointercapture', e => finish(e, true), { signal: abort.signal });
  table.addEventListener('click', event => { if ((event instanceof PointerEvent && event.pointerType) || event.detail !== 0 || disabled) return; const cell = event.target.closest('.c2-gantt__cell'); if (cell && buttons.get(key(cell.dataset.row, cell.dataset.column)) === cell && toggle(cell)) commit(); }, { signal: abort.signal });
  const restore = (value = field.value, { absent = false } = {}) => {
    if (gesture) gesture = null;
    if (absent) { selected.clear(); render(); showError(''); return true; }
    try {
      const cells = decodeCells(value, grid.rows, grid.columns);
      selected.clear(); for (const pair of cells) selected.add(key(...pair)); render(); showError(''); return true;
    } catch (e) { showError(e.message); return false; }
  };
  // Restaurer au montage sans provoquer de sauvegarde. La chaîne absente demeure absente.
  if (field.value !== '') restore(field.value);
  return {
    restore,
    getCells: () => JSON.parse(encodeCells([...selected].map(k => JSON.parse(k)), grid.rows, grid.columns)).cells,
    setReadOnly(value) { disabled = Boolean(value); if (disabled) gesture = null; for (const button of buttons.values()) button.disabled = disabled; },
    destroy() { abort.abort(); root.replaceChildren(); },
  };
}
