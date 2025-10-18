(function(){
  const rateMeta = document.querySelector('meta[name="euro-rate"]');
  const RATE = rateMeta ? Number(rateMeta.content) : 1.95583;

  const el = id => document.getElementById(id);
  const f = {
    total_eur: el('total_eur'),
    total_bgn: el('total_bgn'),
    pay_eur:   el('pay_eur'),
    pay_bgn:   el('pay_bgn'),
    change_eur: el('change_eur'),
    change_bgn: el('change_bgn'),
    status_row: el('status_row'),
    rate: el('rate')
  };
  f.rate.textContent = `${RATE.toFixed(5)}`;

  const toNum = v => (!v ? 0 : Number(String(v).replace(',', '.')) || 0);
  const round2 = v => Math.round(v * 100) / 100;

  function compute() {
    const total_eur_in = toNum(f.total_eur.value);
    const total_bgn_in = toNum(f.total_bgn.value);
    const pay_eur_in   = toNum(f.pay_eur.value);
    const pay_bgn_in   = toNum(f.pay_bgn.value);

    const total_eur = total_eur_in > 0 ? total_eur_in : (total_bgn_in > 0 ? total_bgn_in / RATE : 0);
    const paid_eur  = pay_eur_in + (pay_bgn_in / RATE);
    const change_eur = round2(paid_eur - total_eur);
    const change_bgn = round2(change_eur * RATE);

    f.change_eur.textContent = `€${change_eur.toFixed(2)}`;
    f.change_bgn.textContent = `${change_bgn.toFixed(2)} лв`;

    if (change_eur < 0) {
      f.status_row.textContent = `Остават за плащане €${Math.abs(change_eur).toFixed(2)}.`;
      f.status_row.style.color = '#c60';
    } else {
      f.status_row.textContent = change_eur === 0 ? 'Точно платено.' : 'Ресто се връща в EUR (показано е и BGN).';
      f.status_row.style.color = '#0a7';
    }
  }

  document.getElementById('btn_calc').addEventListener('click', compute);
  document.getElementById('btn_clear').addEventListener('click', () => {
    [f.total_eur, f.total_bgn, f.pay_eur, f.pay_bgn].forEach(i => i.value = '');
    f.change_eur.textContent = '€0.00';
    f.change_bgn.textContent = '0.00 лв';
    f.status_row.textContent = '';
  });
  document.getElementById('btn_exact').addEventListener('click', () => {
    const total_eur_in = toNum(f.total_eur.value);
    const total_bgn_in = toNum(f.total_bgn.value);
    if (total_eur_in > 0) {
      f.pay_eur.value = total_eur_in.toFixed(2);
      f.pay_bgn.value = '';
    } else if (total_bgn_in > 0) {
      f.pay_bgn.value = total_bgn_in.toFixed(2);
      f.pay_eur.value = '';
    }
    compute();
  });

  let current = f.total_eur;
  [f.total_eur, f.total_bgn, f.pay_eur, f.pay_bgn].forEach(inp => {
    inp.addEventListener('focus', () => current = inp);
  });

  document.querySelectorAll('.keys button').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!current) return;
      const key = btn.dataset.key;
      if (key === 'back') {
        current.value = current.value.slice(0, -1);
      } else if (key === '.') {
        if (!current.value.includes('.') && !current.value.includes(',')) current.value += '.';
      } else {
        current.value += key;
      }
    });
  });

  [f.total_eur, f.total_bgn, f.pay_eur, f.pay_bgn].forEach(inp => inp.addEventListener('input', compute));
})();
