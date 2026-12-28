import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import fs from 'node:fs';
import { choices, filename, originalLinks, route } from '../scripts/render.mjs';
import { planFor } from '../assets/planner.mjs';

// Exact historical inline code from `1527ee2626d8fca29271272f0fd6fb0a10331d06:index.html`.
const baselineScript = "function plan(){const g=id=>+document.getElementById(id).value;const score=g('rto')+g('rpo');let tier,desc,cost;if(score>=7){tier='Tier 1 — Active/Active Multi-Region';desc='Synchronous replication, automatic failover, chaos-tested quarterly. Zero-data-loss posture.';cost='High: roughly 2× production spend.'}else if(score>=5){tier='Tier 2 — Warm Standby / Pilot Light+';desc='Async replication (minutes), pre-provisioned minimal capacity, scripted failover runbooks.';cost='Medium: +30–60% over production.'}else if(score>=3){tier='Tier 3 — Backup & Restore with IaC';desc='Frequent snapshots to a second region, infrastructure-as-code rebuild, documented restore drills.';cost='Low: +10–25% over production.'}else{tier='Tier 4 — Scheduled Backups';desc='Daily backups, manual restore. Acceptable only for non-critical internal tools.';cost='Minimal.'}const warn=(score>=7&&g('b')===1)?'<p style=\"color:#f87171\">⚠️ Your targets exceed your budget class — consider relaxing RTO/RPO or increasing budget.</p>':'';const o=document.getElementById('out');o.style.display='block';o.innerHTML=`<h3 style=\"color:#f0abfc\">${tier}</h3><p>${desc}</p><p><b>Cost class:</b> ${cost}</p>${warn}<p style=\"color:#aab6d0\">Checklist: define per-service tiers · automate failover where possible · test restores monthly · document RTO/RPO in service catalog · review after every incident.</p>`;}";

test('exhaustive legacy parity: 4 RTO × 4 RPO × 3 budgets', () => {
  let checked = 0;
  for (const rto of [1,2,3,4]) for (const rpo of [1,2,3,4]) for (const b of [1,2,3]) {
    const controls = {rto:{value:rto},rpo:{value:rpo},b:{value:b},out:{style:{},innerHTML:''}};
    runInNewContext(baselineScript+'\nplan()', {document:{getElementById:id=>controls[id]}});
    const old = {tier:Number(controls.out.innerHTML.match(/>Tier ([1-4]) /)?.[1]),
      warning:controls.out.innerHTML.includes('Your targets exceed your budget class')};
    assert.deepEqual(planFor(rto,rpo,b),old,JSON.stringify([rto,rpo,b]));
    checked++;
  }
  assert.equal(checked,48);
});

test('all locales keep 21 links in order and preserve 11 options and native focus', () => {
  const green = 'https://ziontechgroup.com/green-cloud-picker/';
  const greenPaths = {en:'', 'pt-BR':'index-pt-br.html',es:'index-es.html',fr:'index-fr.html',de:'index-de.html'};
  const rma = 'https://ziontechgroup.com/zion-ai-rma-tracker/';
  assert.equal(originalLinks[15],rma);
  const discoveryPaths = {en:'/en/discovery/', 'pt-BR':'/pt/discovery/', es:'/es/discovery/', fr:'/fr/discovery/', de:'/de/discovery/'};
  assert.equal(originalLinks[6],green);
  const readme=fs.readFileSync(new URL('../README.md',import.meta.url),'utf8');
  assert.ok(readme.includes('illustrative local resilience tier selector'));
  for(const path of Object.values(discoveryPaths))assert.ok(readme.includes('https://ziontechgroup.com'+path+'#dq'));
  for (const lang of choices) {
    const html = fs.readFileSync(new URL('../'+filename(lang), import.meta.url),'utf8');
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('rel="canonical" href="'+route(lang)+'"'));
    const destinations = [...originalLinks];
    destinations[6] = green + greenPaths[lang];
    destinations[15] = rma + (lang==='en'?'':filename(lang));
    destinations[18] = lang === 'pt-BR' ? 'https://ziontechgroup.com/plans/' : 'https://ziontechgroup.com/en/plans/';
    destinations[19] = 'https://ziontechgroup.com' + discoveryPaths[lang] + '#dq';
    assert.equal(html.split('<a href="'+destinations[19]+'" hreflang="'+lang+'">').length-1,1);
    const suffix = {'en':'en','pt-BR':'pt','es':'es','fr':'fr','de':'de'}[lang];
    destinations[17] = 'https://ziontechgroup.com/zion-app-network/directory-' + suffix + '.html';
    const directoryTags = [...html.matchAll(/<a href="(https:\/\/ziontechgroup\.com\/zion-app-network\/directory-[a-z]+\.html)"([^>]*)>/g)];
    assert.deepEqual(directoryTags.map(([,href,attrs]) => [href,attrs]), [[destinations[17], ' hreflang="'+lang+'"']]);
    assert.deepEqual([...html.matchAll(/<a href="([^"]+)"/g)].map(x=>x[1]),destinations);
    const greenTag = [...html.matchAll(/<a href="(https:\/\/ziontechgroup\.com\/green-cloud-picker\/[^"]*)"([^>]*)>/g)];
    assert.deepEqual(greenTag.map(([,href,attrs]) => [href,attrs]), [[destinations[6],lang === 'en' ? '' : ' hreflang="'+lang+'"']]);
    const rmaTag = [...html.matchAll(/<a href="(https:\/\/ziontechgroup\.com\/zion-ai-rma-tracker\/[^"]*)"([^>]*)>/g)];
    assert.deepEqual(rmaTag.map(([,href,attrs]) => [href,attrs]), [[destinations[15],lang === 'en' ? '' : ' hreflang="'+lang+'"']]);
    assert.ok(html.includes('<h1 id="planner-title" tabindex="-1">'));
    for(const field of ['rto','rpo','b']) assert.ok(html.includes('<label for="'+field+'">'));
    assert.equal([...html.matchAll(/<option value=/g)].length,11);
    for(const [id,values] of [['rto',[4,3,2,1]],['rpo',[4,3,2,1]],['b',[1,2,3]]]) {
      const content=html.split('<select id="'+id+'">')[1].split('</select>')[0];
      const options=[...content.matchAll(/<option value="([1-4])"( selected)?>/g)];
      assert.deepEqual(options.map(x=>+x[1]),values);
      assert.deepEqual(options.filter(x=>x[2]).map(x=>+x[1]),[2]);
    }
    for (const other of choices) assert.ok(html.includes('hreflang="'+other+'" href="'+route(other)+'#planner-title"'));
    assert.equal([...html.matchAll(/rel="alternate" hreflang=/g)].length,6);
    assert.equal([...html.matchAll(/aria-current="page"/g)].length,1);
    assert.doesNotMatch(html,/<form\b|<iframe\b|<script src="https?|<script type="module" src="https?/i);
    const tiers = JSON.parse(html.match(/<script type="application\/json" id="planner-copy">(.*?)<\/script>/)[1]).tiers;
    const costs=tiers.map(row=>row[2]);
    assert.equal(costs.length,4);
    assert.match(costs[1],/30–60 ?%/);
    assert.match(costs[2],/10–25 ?%/);
  }
});

test('footer Plans destination language and explicit English fallback', () => {
  const expected = {
    en:['/en/plans/', '', 'Plans and pricing'],
    'pt-BR':['/plans/', ' hreflang="pt-BR"', 'Planos e preços'],
    es:['/en/plans/', ' hreflang="en"', 'Planes y precios (en inglés)'],
    fr:['/en/plans/', ' hreflang="en"', 'Offres et tarifs (en anglais)'],
    de:['/en/plans/', ' hreflang="en"', 'Tarife und Preise (auf Englisch)']
  };
  for (const lang of choices) {
    const html = fs.readFileSync(new URL('../'+filename(lang), import.meta.url),'utf8');
    const footer = html.split('<footer class="footer">')[1].split('</footer>')[0];
    const links = [...footer.matchAll(/<a href="https:\/\/ziontechgroup\.com(\/(?:en\/)?plans\/)"([^>]*)>([^<]+)<\/a>/g)];
    assert.deepEqual(links.map(([,href,attrs,label]) => [href,attrs,label]), [expected[lang]], lang);
  }
});
