import { encodePlanning, decodePlanning, validateConfig } from './codec.mjs';
// Bibliothèque de vue purement pédagogique. Le connecteur P2 est seul responsable des écritures H1.
export function mountGantt({ root, field, rows, columns, label = 'Planning des interventions', readOnly = false, mode = "checks", tasks = [], lockedColumns = [] }) {
  if (!(root instanceof Element) || !(field instanceof HTMLInputElement) || field.type !== 'text' || !field.hasAttribute('data-tp-field')) throw Error('Gantt : conteneur ou champ P2 text invalide');
  const options = { mode, tasks, lockedColumns };
  const grid = validateConfig(rows, columns, options);
  const taskMode = mode === "tasks";
  let tool = null, invalid = false;
  const tools = [];
  const locked = c => grid.lockedColumns.includes(c);
  const selected = new Map();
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
      const td = document.createElement('td'); const button = document.createElement('button'); button.type = 'button'; button.className = 'c2-gantt__cell'; button.dataset.row = row.id; button.dataset.column = column.id; button.setAttribute('aria-label', `${row.label}, ${column.label}`); button.setAttribute('aria-pressed', 'false'); button.textContent = '·'; button.disabled = disabled || locked(column.id);
      if (locked(column.id)) button.dataset.locked = "true";
      td.append(button); tr.append(td); buttons.set(key(row.id, column.id), button);
    }
    tbody.append(tr);
  }
  table.append(tbody); scroll.append(table); wrapper.append(heading, help, error);
  if (taskMode) {
    help.textContent = "Choisissez une tâche ou Effacer, puis cliquez ou balayez les cellules.";
    const toolbar = document.createElement("div"); toolbar.className = "c2-gantt__tools";
    for (const value of [...grid.tasks, null]) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = value ?? "Effacer"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { tool = value ?? ""; for (const [v, x] of tools) x.setAttribute("aria-pressed", String(v === value)); }, {signal: abort.signal});
      tools.push([value,b]); toolbar.append(b);
    } wrapper.append(toolbar);
  } wrapper.append(scroll); root.append(wrapper);
  const render = () => { for (const [k, button] of buttons) { const active = selected.has(k); button.setAttribute('aria-pressed', String(active)); button.textContent = active ? selected.get(k) : '·'; button.setAttribute('aria-label', `${grid.rows.find(r => r.id === button.dataset.row).label}, ${grid.columns.find(c => c.id === button.dataset.column).label}, ${active ? selected.get(k) : 'vide'}${locked(button.dataset.column) ? ', non modifiable' : ''}`); } };
  const showError = (message) => { error.hidden = !message; error.textContent = message || ''; };
  const cells = () => [...selected].map(([k,v]) => taskMode ? [...JSON.parse(k),v] : JSON.parse(k));
  const syncDisabled = () => { for (const b of buttons.values()) b.disabled = disabled || invalid || locked(b.dataset.column); for (const [,b] of tools) b.disabled = disabled || invalid; };
  const emit = () => {
    field.value = encodePlanning(cells(), grid.rows, grid.columns, options);
    // Les événements DOM déclenchent uniquement le connecteur P2 existant.
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const toggle = (button, mode) => {
    const k = key(button.dataset.row, button.dataset.column);
    if (disabled || invalid || locked(button.dataset.column)) return false;
    if (taskMode) { if (mode === null || mode === undefined && tool === null) return false; const value = mode === undefined ? tool : mode; if (value === "") return selected.delete(k); if (selected.get(k) === value) return false; selected.set(k,value); return true; }
    const was = selected.has(k);
    if (mode === 'add' && was || mode === 'remove' && !was) return false;
    if (mode === 'remove' || mode === undefined && was) selected.delete(k); else selected.set(k,"✓");
    return true;
  };
  const commit = () => { render(); emit(); showError(''); };
  const cellsAt = (event) => {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const cell = target?.closest?.('.c2-gantt__cell');
    return cell && root.contains(cell) ? cell : null;
  };
  const start = (event) => {
    if (disabled || invalid || gesture || event.button !== 0 || !event.isPrimary) return;
    const cell = event.target.closest('.c2-gantt__cell'); if (!cell || cell.disabled || taskMode && tool === null) return;
    event.preventDefault();
    const k = key(cell.dataset.row, cell.dataset.column);
    gesture = { id: event.pointerId, mode: taskMode ? tool : selected.has(k) ? 'remove' : 'add', touched: new Set(), changed: false, initial: new Map(selected) };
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
    if (cancelled) { selected.clear(); for (const [k,v] of gesture.initial) selected.set(k,v); render(); }
    gesture = null;
    if (changed && !cancelled) commit();
  };
  table.addEventListener('pointerdown', start, { signal: abort.signal });
  table.addEventListener('pointermove', move, { signal: abort.signal });
  table.addEventListener('pointerup', e => finish(e), { signal: abort.signal });
  table.addEventListener('pointercancel', e => finish(e, true), { signal: abort.signal });
  table.addEventListener('lostpointercapture', e => finish(e, true), { signal: abort.signal });
  table.addEventListener('click', event => { if ((event instanceof PointerEvent && event.pointerType) || event.detail !== 0 || disabled) return; const cell = event.target.closest('.c2-gantt__cell'); if (cell && buttons.get(key(cell.dataset.row, cell.dataset.column)) === cell && toggle(cell)) commit(); }, { signal: abort.signal });
  const restore = (value = field.value, { absent = false } = {}) => {
    if (gesture) { selected.clear(); for (const [k,v] of gesture.initial) selected.set(k,v); gesture = null; render(); }
    if (absent) { invalid = false; syncDisabled(); selected.clear(); render(); showError(''); return true; }
    try {
      const cells = decodePlanning(value, grid.rows, grid.columns, options);
      selected.clear(); for (const pair of cells) selected.set(key(pair[0],pair[1]), taskMode ? pair[2] : "✓"); invalid = false; syncDisabled(); render(); showError(''); return true;
    } catch (e) { invalid = true; syncDisabled(); showError(e.message); return false; }
  };
  // Restaurer au montage sans provoquer de sauvegarde. La chaîne absente demeure absente.
  syncDisabled(); render(); if (field.value !== '') restore(field.value);
  return {
    restore,
    getCells: () => JSON.parse(encodePlanning(cells(), grid.rows, grid.columns, options)).cells,
    setReadOnly(value) { disabled = Boolean(value); if (disabled && gesture) finish({pointerId:gesture.id},true); syncDisabled(); },
    destroy() { abort.abort(); root.replaceChildren(); },
  };
}
