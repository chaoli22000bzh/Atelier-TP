export const FORMAT = 'c2-gantt-cells';
export const VERSION = 1;
const IDENTIFIER = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const pairKey = (r, c) => JSON.stringify([r, c]);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export function validateGrid(rows, columns) {
  const check = (entries, axis) => {
    if (!Array.isArray(entries) || !entries.length) throw Error(`${axis} : tableau non vide attendu`);
    const ids = new Set();
    return entries.map((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || !IDENTIFIER.test(entry.id) || typeof entry.label !== 'string' || !entry.label.trim()) throw Error(`${axis} : identifiant ou libellé invalide`);
      if (ids.has(entry.id)) throw Error(`${axis} : identifiant dupliqué : ${entry.id}`);
      ids.add(entry.id);
      return { id: entry.id, label: entry.label };
    });
  };
  return { rows: check(rows, 'Lignes'), columns: check(columns, 'Colonnes') };
}
export function encodeCells(cells, rows, columns) {
  const grid = validateGrid(rows, columns);
  if (!Array.isArray(cells)) throw Error('Sélection : tableau attendu');
  const rowIds = new Set(grid.rows.map(x => x.id));
  const columnIds = new Set(grid.columns.map(x => x.id));
  const seen = new Set();
  const result = [];
  for (const pair of cells) {
    if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || typeof pair[1] !== 'string' || !rowIds.has(pair[0]) || !columnIds.has(pair[1])) throw Error('Sélection : cellule inconnue ou invalide');
    const id = pairKey(...pair);
    if (seen.has(id)) continue;
    seen.add(id);
    result.push([pair[0], pair[1]]);
  }
  result.sort((a, b) => cmp(a[0], b[0]) || cmp(a[1], b[1]));
  return JSON.stringify({ format: FORMAT, version: VERSION, cells: result });
}
export function decodeCells(text, rows, columns) {
  if (typeof text !== 'string' || !text.length) throw Error('Restauration : chaîne JSON absente');
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw Error('Restauration : JSON invalide'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length !== 3 || !own(parsed, 'format') || !own(parsed, 'version') || !own(parsed, 'cells') || parsed.format !== FORMAT || parsed.version !== VERSION || !Array.isArray(parsed.cells)) throw Error('Restauration : format ou version incompatible');
  const canonical = encodeCells(parsed.cells, rows, columns);
  const normalized = JSON.parse(canonical);
  if (normalized.cells.length !== parsed.cells.length) throw Error('Restauration : cellule dupliquée');
  return normalized.cells;
}
