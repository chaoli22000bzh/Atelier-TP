// La dépendance exacte vient du catalogue de l’hôte, dans le document du TP.
const root = document.getElementById('planning');
const field = document.querySelector('[data-tp-field="organiser/calendrier/planning"]');
const moduleLink = document.querySelector('link[rel="modulepreload"][data-component="gantt"][data-version="1.0.0"]');

async function start() {
  const component = moduleLink ? import(moduleLink.href) : import('gantt');
  const [api, response] = await Promise.all([
    component, fetch(new URL('./planning.json', import.meta.url))
  ]);
  if (!response.ok) throw Error('Calendrier indisponible');
  const { rows, columns, label } = await response.json();
  const view = api.mountGantt({ root, field, rows, columns, label, readOnly: field.disabled });
  let previous = field.value;

  // P2 écrit directement dans value à la reprise, sans émettre d’événement.
  // Une sélection vidée reste une chaîne JSON non vide contenant cells:[].
  function sync() {
    if (previous !== field.value) {
      previous = field.value;
      view.restore(previous, { absent: previous === '' });
    }
  }
  const lock = new MutationObserver(() => {
    sync();
    view.setReadOnly(field.disabled);
  });
  lock.observe(field, { attributes: true, attributeFilter: ['disabled'] });
  field.addEventListener('input', sync);
  root.addEventListener('pointerdown', sync, true);
  root.addEventListener('keydown', sync, true);
  const timer = setInterval(sync, 250);
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    clearInterval(timer);
    lock.disconnect();
    field.removeEventListener('input', sync);
    root.removeEventListener('pointerdown', sync, true);
    root.removeEventListener('keydown', sync, true);
    view.destroy();
  });
}

start().catch(error => {
  root.setAttribute('role', 'alert');
  root.textContent = 'Le calendrier est indisponible. Préviens ton professeur et passe à la mission suivante.';
  console.error('D1-01 · Gantt', error);
});
