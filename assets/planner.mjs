export function planFor(rto, rpo, budget) {
  const score = Number(rto) + Number(rpo);
  const tier = score >= 7 ? 1 : score >= 5 ? 2 : score >= 3 ? 3 : 4;
  return { tier, warning: score >= 7 && Number(budget) === 1 };
}

if (typeof document !== 'undefined') {
  const get = id => document.getElementById(id);
  const copy = JSON.parse(get('planner-copy').textContent);
  get('design').addEventListener('click', () => {
    const {tier, warning} = planFor(get('rto').value, get('rpo').value, get('b').value);
    const [title, details, cost] = copy.tiers[tier - 1];
    get('result-title').textContent = title;
    get('result-description').textContent = details;
    get('result-cost').textContent = cost;
    get('budget-warning').hidden = !warning;
    get('out').dataset.tier = String(tier);
    get('out').hidden = false;
    get('result-title').focus();
  });
}
