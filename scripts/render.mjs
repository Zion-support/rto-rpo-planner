import { readFileSync, writeFileSync } from 'node:fs';

const copy = JSON.parse(readFileSync(new URL('../planner-copy.json', import.meta.url), 'utf8'));
const site = 'https://ziontechgroup.com';
const root = site + '/rto-rpo-planner/';
export const originalLinks = [
  "https://ziontechgroup.com",
  "https://ziontechgroup.com",
  "https://ziontechgroup.com",
  "https://ziontechgroup.com/postmortem-generator/",
  "https://ziontechgroup.com/incident-runbook/",
  "https://ziontechgroup.com/slo-calculator/",
  "https://ziontechgroup.com/green-cloud-picker/",
  "https://ziontechgroup.com/ai-vendor-comparator/",
  "https://compliance.ziontechgroup.com",
  "https://ziontechgroup.com/cloud-services/",
  "https://ziontechgroup.com/contact/",
  "https://ziontechgroup.com/zion-ai-quote-builder/",
  "https://ziontechgroup.com/zion-ai-ticket-triage/",
  "https://ziontechgroup.com/zion-ai-spare-parts-matcher/",
  "https://ziontechgroup.com/zion-ai-field-dispatch-optimizer/",
  "https://ziontechgroup.com/zion-ai-rma-tracker/",
  "https://ziontechgroup.com/zion-ai-agent-marketplace/",
  "https://ziontechgroup.com/zion-app-network/",
  "https://ziontechgroup.com/en/plans/",
  "https://ziontechgroup.com/discovery/",
  "https://ziontechgroup.com/"
];
export const choices = ['en', 'pt-BR', 'es', 'fr', 'de'];
export const filename = lang => lang === 'en' ? 'index.html' : 'index-' + lang.toLowerCase() + '.html';
export const route = lang => lang === 'en' ? root : root + filename(lang);
const e = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const defaultOption = 2;
const optionValues = [[4, 3, 2, 1], [4, 3, 2, 1], [1, 2, 3]];

export function render(lang) {
  const c = copy[lang];
  const anchor = (index, label, attrs='', href=originalLinks[index]) => '<a href="' + e(href) + '"' + attrs + '>' + e(label) + '</a>';
  const labeledOriginal = index => anchor(index, c.links[index - 2]);
  // Plans are published in English and Brazilian Portuguese only.
  const plans = lang === 'en' ? labeledOriginal(18) :
    anchor(18, c.links[16], ' hreflang="' + (lang === 'pt-BR' ? lang : 'en') + '"',
      lang === 'pt-BR' ? site + '/plans/' : originalLinks[18]);
  const discovery = anchor(19, c.links[17], ' hreflang="' + lang + '"',
    site + '/' + (lang === 'pt-BR' ? 'pt' : lang) + '/discovery/#dq');
  const directory = anchor(17, c.links[15], ' hreflang="' + lang + '"',
    originalLinks[17] + 'directory-' + (lang === 'pt-BR' ? 'pt' : lang) + '.html');
  const relatedGreen = index => lang === 'en' ? labeledOriginal(index) :
    anchor(index, c.links[index - 2], ' hreflang="' + lang + '"', originalLinks[index] + filename(lang));
  const rma = lang === 'en' ? labeledOriginal(15) :
    anchor(15, c.links[13], ' hreflang="' + lang + '"', originalLinks[15] + filename(lang));
  const localeNav = choices.map(other => '<a lang="' + other + '" hreflang="' + other +
    '" href="' + route(other) + '#planner-title"' + (lang === other ? ' aria-current="page"' : '') +
    '>' + e(copy[other].language) + '</a>').join('\n');
  const hreflang = choices.map(other => '<link rel="alternate" hreflang="' + other + '" href="' + route(other) + '">').join('\n');
  const selects = ['rto','rpo','b'].map((id, i) => '<label for="' + id + '">' + e(c.labels[i]) + '</label>\n<select id="' + id + '">' +
    c.options[i].map((label, j) => '<option value="' + optionValues[i][j] + '"' + (optionValues[i][j] === defaultOption ? ' selected' : '') +
      '>' + e(label) + '</option>').join('') + '</select>').join('\n');
  const tiers = JSON.stringify({tiers:c.tiers}).replaceAll('<', '\\u003c');
  const recoveryExample = site + '/zion-app-network/brief/' + (lang === 'pt-BR' ? 'pt' : lang) + '/ai-backup-recovery.html#task-example';
  const timelineExample = site + '/zion-app-network/brief/' + (lang === 'pt-BR' ? 'pt' : lang) + '/incident-timeline-builder.html#task-example';
  const relatedCost = site + '/cloud-cost-estimator/' + (lang === 'en' ? '' : 'index-'+lang.toLowerCase()+'.html') + '#estimator-title';
  return '<!doctype html>\n<html lang="'+lang+'"><head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + e(c.title) + ' | Zion Tech Group</title>\n<meta name="description" content="' + e(c.meta) + '">\n' +
    '<link rel="canonical" href="' + route(lang) + '">\n' + hreflang + '\n<link rel="alternate" hreflang="x-default" href="' + root + '">\n' +
    '<link rel="stylesheet" href="./assets/planner.css">\n<script type="module" src="./assets/planner.mjs"></script>\n</head><body>\n' +
    '<main class="wrap">\n' + anchor(0, 'Zion Tech Group', ' class="brand"') + '\n' +
    '<nav class="locale-switch" aria-label="' + e(c.switcher) + '">\n' + localeNav + '\n</nav>\n' +
    '<h1 id="planner-title" tabindex="-1">🔄 ' + e(c.title) + '</h1>\n' +
    '<p class="muted">' + e(c.intro) + ' ' + e(c.attribution) + ' ' + anchor(1, 'Zion Tech Group') + '.</p>\n' +
    '<p class="muted legal">' + e(c.note) + '</p>\n<p class="muted" id="tier-rule-note">' + e(c.tierRule) + '</p>\n' + selects + '\n<button type="button" id="design" aria-describedby="tier-rule-note">' + e(c.action) + '</button>\n' +
    '<section id="out" class="r" aria-label="' + e(c.result) + '" hidden>\n<h2 id="result-title" tabindex="-1"></h2>' +
    '<p id="result-description"></p>\n<p><strong>' + e(c.costLabel) + ':</strong> <span id="result-cost"></span></p>\n' +
    '<p id="budget-warning" class="warning" hidden>' + e(c.warning) + '</p>\n<h3>' + e(c.list) + '</h3>\n<ul>' +
    c.steps.map(text => '<li>' + e(text) + '</li>').join('') + '</ul>\n' +
    '<p><a id="recovery-example-link" href="' + recoveryExample + '" hreflang="' + lang + '">' + e(c.recoveryExample) + '</a></p>\n' +
    '<p id="timeline-note">' + e(c.timelineNote) + '</p>\n' +
    '<p><a id="timeline-example-link" href="' + timelineExample + '" lang="' + lang + '" hreflang="' + lang + '" aria-describedby="timeline-note">' + e(c.timelineLink) + '</a></p>\n</section>\n' +
    '<section class="net"><h2>' + e(c.network) + '</h2>\n<ul>' +
    [2,3,4,5,6,7,8,9].map(index => '<li>' + (index === 6 ? relatedGreen(index) : labeledOriginal(index)) + '</li>').join('') +
    '</ul>\n<p>' + e(c.contact) + ' ' + labeledOriginal(10) + ' →</p></section>\n<p class="muted">© 2026 Zion Tech Group</p>\n</main>\n' +
    '<footer class="footer"><h2>' + e(c.also) + '</h2><p class="muted">' + e(c.more) + '</p>\n<p>' +
    [...[11,12,13,14].map(labeledOriginal), rma, labeledOriginal(16), directory].join(' · ') + '</p>\n<p>' +
    [plans, discovery, anchor(20, 'ziontechgroup.com')].join(' · ') +
    '</p>\n<p><a class="related-calculator" hreflang="' + lang + '" href="' + relatedCost + '">' + e(c.costLink) +
    '</a></p>\n</footer>\n<script type="application/json" id="planner-copy">' + tiers + '</script>\n</body></html>\n';
}

if (process.argv[1] && process.argv[1].replaceAll('\\', '/').endsWith('/scripts/render.mjs')) {
  for (const lang of choices) {
    const output = new URL('../' + filename(lang), import.meta.url);
    const html = render(lang);
    if (process.argv.includes('--check')) {
      if (readFileSync(output,'utf8') !== html) throw new Error('Stale generated file: ' + filename(lang));
    } else {
      writeFileSync(output, html);
    }
  }
}
