(() => {
  const gaps = [...document.querySelectorAll('.gap')];
  const bank = [...document.querySelectorAll('#bank span')];
  let exchange = null;
  function close(gap) {
    gap.lastElementChild.hidden = true;
    gap.firstElementChild.setAttribute('aria-expanded', 'false');
  }
  function refresh() {
    const used = new Set(gaps.map(g => g.querySelector(':checked')?.value));
    for (const gap of gaps) {
      const current = gap.querySelector(':checked');
      const button = gap.firstElementChild;
      button.textContent = current?.parentElement.textContent || '…';
      button.setAttribute('aria-label', gap.lastElementChild.getAttribute("aria-label") + ' ' + button.textContent);
      button.disabled = gap.querySelector('input').disabled;
      gap.querySelectorAll('input').forEach((input,i) => {
        bank[i].classList.toggle('used', used.has(input.value));
        input.parentElement.hidden = !input.checked && used.has(input.value);
      });
    }
  }
  for (const gap of gaps) {
    const button = gap.firstElementChild;
    button.onclick = () => {
      refresh();
      if (exchange) {
        const first = exchange;
        exchange = null;
        first.firstElementChild.removeAttribute('data-swap');
        if (first !== gap) {
          const left = first.querySelector(':checked').value;
          const right = gap.querySelector(':checked').value;
          first.querySelector('[value="'+right+'"]').click();
          gap.querySelector('[value="'+left+'"]').click();
        }
        refresh();
        return;
      }
      if (gaps.every(g => g.querySelector(':checked'))) {
        exchange = gap;
        button.dataset.swap = 'true';
        return;
      }
      const open = gap.lastElementChild.hidden;
      gaps.forEach(close);
      if (open && !button.disabled) {
        gap.lastElementChild.hidden = false;
        button.setAttribute('aria-expanded','true');
      }
    };
    gap.onchange = () => { refresh(); close(gap); button.focus(); };
    gap.onkeydown = e => { if (e.key === 'Escape') { close(gap); button.focus(); } };
    gap.onfocusout = e => { if (!gap.contains(e.relatedTarget) && e.relatedTarget) close(gap); };
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('.gap')) {
      gaps.forEach(close);
      exchange?.firstElementChild.removeAttribute('data-swap');
      exchange = null;
    }
    refresh();
  });
  const observer = new MutationObserver(refresh);
  gaps.forEach(g => observer.observe(g.querySelector('input'), {attributes:true,attributeFilter:['disabled']}));
  window.addEventListener('pageshow', refresh);
  document.addEventListener('focusin', refresh);
  refresh();
})();
