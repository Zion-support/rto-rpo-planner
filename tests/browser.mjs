import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { choices, filename } from '../scripts/render.mjs';

const paths = new Map([['/rto-rpo-planner/','index.html'],
  ...choices.slice(1).map(lang=>['/rto-rpo-planner/'+filename(lang), filename(lang)]),
  ...['planner.css','planner.mjs'].map(name=>['/rto-rpo-planner/assets/'+name,'assets/'+name])]);
const server = createServer(async (req,res) => {
  const file=paths.get(req.url);
  if (!file) { res.writeHead(404).end(); return; }
  const mime=file.endsWith('.mjs')?'text/javascript':file.endsWith('.css')?'text/css':'text/html';
  res.writeHead(200, {'content-type':mime+'; charset=utf-8'});
  res.end(await readFile(new URL('../'+file, import.meta.url)));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const local=lang=>origin+'/rto-rpo-planner/'+(lang==='en'?'':filename(lang))+'#planner-title';
const green = 'https://ziontechgroup.com/green-cloud-picker/';
const greenPaths = {en:'', 'pt-BR':'index-pt-br.html',es:'index-es.html',fr:'index-fr.html',de:'index-de.html'};
const greenLocales = new Map(Object.entries(greenPaths).map(([locale,path])=>[green+path,locale]));
const rmaURL = lang => 'https://ziontechgroup.com/zion-ai-rma-tracker/' + (lang==='en'?'':filename(lang));
const rmaLocales = new Map(choices.map(lang=>[rmaURL(lang),lang]));
const directoryPaths = {en:'en', 'pt-BR':'pt', es:'es', fr:'fr', de:'de'};
const directoryURL = lang => 'https://ziontechgroup.com/zion-app-network/directory-'+directoryPaths[lang]+'.html';
const recoveryURL = lang => 'https://ziontechgroup.com/zion-app-network/brief/'+directoryPaths[lang]+'/ai-backup-recovery.html';
const timelineURL = lang => 'https://ziontechgroup.com/zion-app-network/brief/'+directoryPaths[lang]+'/incident-timeline-builder.html';
const timelineLocales = new Map(choices.map(lang=>[timelineURL(lang),lang]));
const recoveryLocales = new Map(choices.map(lang=>[recoveryURL(lang),lang]));
const directoryLocales = new Map(choices.map(lang=>[directoryURL(lang),lang]));
const discoveryPaths = {en:'/en/discovery/', 'pt-BR':'/pt/discovery/', es:'/es/discovery/', fr:'/fr/discovery/', de:'/de/discovery/'};
const discoveryURL = lang => 'https://ziontechgroup.com' + discoveryPaths[lang] + '#dq';
const discoveryLocales = new Map(choices.map(lang=>[discoveryURL(lang).split('#')[0],lang]));
const plansURL = lang => 'https://ziontechgroup.com' + (lang === 'pt-BR' ? '/plans/' : '/en/plans/');
const plansLocales = new Map([['https://ziontechgroup.com/plans/','pt-BR'],['https://ziontechgroup.com/en/plans/','en']]);
const tierRuleContract={
  "en": [
    "This guide adds two ordinal scores; it does not validate each recovery target separately. For example, a minutes-level RTO with daily backup and a days-level RTO with near-zero RPO both select Tier 2. Verify achievable restoration time and data loss separately in a documented drill. The cost classes are fixed examples, not a budget calculation; the warning appears only for Tier 1 with the lowest budget class. No warning does not establish affordability.",
    "The simplified rule flags a possible budget mismatch for Tier 1 and the lowest budget class. Verify actual costs before deciding."
  ],
  "pt-BR": [
    "Este guia soma duas pontuações ordinais; não valida cada meta de recuperação separadamente. Por exemplo, RTO de minutos com backup diário e RTO de dias com RPO quase zero selecionam ambos o nível 2. Verifique separadamente o tempo de restauração e a perda de dados alcançáveis em um teste documentado. As faixas de custo são exemplos fixos, não um cálculo de orçamento; o alerta aparece apenas para o nível 1 com a menor faixa de orçamento. A ausência de alerta não comprova viabilidade financeira.",
    "A regra simplificada sinaliza uma possível incompatibilidade de orçamento entre o nível 1 e a menor faixa de orçamento. Verifique os custos reais antes de decidir."
  ],
  "es": [
    "Esta guía suma dos puntuaciones ordinales; no valida cada objetivo de recuperación por separado. Por ejemplo, un RTO de minutos con copia de seguridad diaria y un RTO de días con RPO casi cero seleccionan ambos el nivel 2. Verifique por separado el tiempo de restauración y la pérdida de datos alcanzables en una prueba documentada. Las franjas de costo son ejemplos fijos, no un cálculo del presupuesto; la alerta aparece solo para el nivel 1 con la franja presupuestaria más baja. La ausencia de alerta no demuestra viabilidad financiera.",
    "La regla simplificada señala una posible incompatibilidad presupuestaria entre el nivel 1 y la franja más baja. Verifique los costos reales antes de decidir."
  ],
  "fr": [
    "Ce guide additionne deux scores ordinaux ; il ne valide pas chaque objectif de reprise séparément. Par exemple, un RTO de quelques minutes avec sauvegarde quotidienne et un RTO de plusieurs jours avec RPO quasi nul sélectionnent tous deux le niveau 2. Vérifiez séparément le délai de restauration et la perte de données réalisables lors d’un exercice documenté. Les catégories de coût sont des exemples fixes, pas un calcul budgétaire ; l’alerte n’apparaît que pour le niveau 1 avec le budget le plus faible. L’absence d’alerte ne prouve pas la faisabilité financière.",
    "La règle simplifiée signale une possible inadéquation budgétaire entre le niveau 1 et la catégorie budgétaire la plus faible. Vérifiez les coûts réels avant de décider."
  ],
  "de": [
    "Dieser Leitfaden addiert zwei ordinale Punktwerte; er prüft nicht jedes Wiederherstellungsziel einzeln. Beispiel: Sowohl ein RTO im Minutenbereich mit täglicher Sicherung als auch ein RTO von Tagen mit einem RPO nahe null führen zu Stufe 2. Prüfen Sie erreichbare Wiederherstellungszeit und Datenverlust getrennt in einem dokumentierten Test. Die Kostenklassen sind feste Beispiele, keine Budgetberechnung; die Warnung erscheint nur bei Stufe 1 und der niedrigsten Budgetklasse. Ohne Warnung ist die Finanzierbarkeit nicht nachgewiesen.",
    "Die vereinfachte Regel weist auf einen möglichen Budgetkonflikt zwischen Stufe 1 und der niedrigsten Budgetklasse hin. Prüfen Sie vor der Entscheidung die tatsächlichen Kosten."
  ]
};
const browser = await chromium.launch({headless:true});
try {
  for(const width of [390,1366]) {
    const context=await browser.newContext({viewport:{width,height:780}});
    const remote=[];
    await context.route('**/*',route=>{
      const u=route.request().url();
      if (u.startsWith(origin+'/')) return route.continue();
      // Mirrors only the new language links onto this local QA origin.
      if(u.startsWith('https://ziontechgroup.com/rto-rpo-planner/')) {
        return route.fulfill({status:302,headers:{location:u.replace('https://ziontechgroup.com',origin)}});
      }
      // Stub only the five separately verified public picker routes; no CI network requests.
      if(greenLocales.has(u)) {
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+greenLocales.get(u)+'"><title>Picker target</title><h1>Picker target</h1></html>'});
      }
      if(rmaLocales.has(u) && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+rmaLocales.get(u)+'"><head><link rel="canonical" href="'+u+'"></head><title>RMA tracker target</title><h1>RMA tracker target</h1></html>'});
      }
      if(recoveryLocales.has(u)) {
        const lang=recoveryLocales.get(u);
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+lang+'"><title>Recovery guide fixture</title><main><a href="#entry">Guide introduction</a><section id="task-example"><a href="/zion-app-network/cases-'+directoryPaths[lang]+'.html#restore">Recovery task</a><h2>Recovery drill</h2></section></main></html>'});
      }
      if(timelineLocales.has(u) && route.request().method()==='GET' && route.request().postData()===null) {
        const lang=timelineLocales.get(u);
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+lang+'"><title>Timeline guide fixture</title><main><a href="#entry">Guide introduction</a><section id="task-example"><a href="/zion-app-network/cases-'+directoryPaths[lang]+'.html#restore">Timeline task</a><h2>Recovery drill</h2></section></main></html>'});
      }
      if(directoryLocales.has(u)) {
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+directoryLocales.get(u)+'"><title>Directory target</title><h1>Directory target</h1></html>'});
      }
      // Mirror the known locale routes without loading or submitting a Discovery form.
      if(discoveryLocales.has(u) && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+discoveryLocales.get(u)+'"><title>Discovery target</title><h1>Discovery target</h1><section id="dq">Free questionnaire</section></html>'});
      }
      if(plansLocales.has(u)) {
        return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="'+plansLocales.get(u)+'"><title>Plans target</title><h1>Plans target</h1></html>'});
      }
      remote.push(u);
      return route.abort();
    });
    const page=await context.newPage();
    const focus=selector=>page.locator(selector+':focus').waitFor();
    const langUrl=(locale)=>'/rto-rpo-planner/'+(locale==='en'?'':filename(locale))+'#planner-title';
    for(const [i,lang] of choices.entries()) {
      await page.goto('about:blank');
      const response=await page.goto(local(lang));
      assert.equal(response.status(),200);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await focus('#planner-title');
      assert.equal(await page.locator('form').count(),0);
      assert.equal(await page.locator('#out').isVisible(),false);
      const [note,warn]=tierRuleContract[lang];
      assert.equal(await page.locator('#tier-rule-note').innerText(),note);
      assert.equal(await page.locator('#design').getAttribute('aria-describedby'),'tier-rule-note');
      assert.equal(await page.locator('#budget-warning').textContent(),warn);
      assert.equal(await page.locator('#rto').inputValue(),'2');
      assert.equal(await page.locator('#rpo').inputValue(),'2');
      assert.equal(await page.locator('#b').inputValue(),'2');
      await page.keyboard.press('Tab');
      await focus('main > p:first-of-type a');
      for (const id of ['rto','rpo','b','design']) {
        await page.keyboard.press('Tab');
        await focus('#'+id);
      }
      await page.keyboard.press('Enter');
      await focus('#result-title');
      assert.equal(await page.locator('#out').getAttribute('data-tier'),'3');
      assert.equal(await page.locator('#budget-warning').isVisible(),false);
      await page.locator('#rto').selectOption('4');
      await page.locator('#rpo').selectOption('4');
      await page.locator('#b').selectOption('1');
      await page.locator('#design').press('Enter');
      await focus('#result-title');
      assert.equal(await page.locator('#out').getAttribute('data-tier'),'1');
      assert.equal(await page.locator('#budget-warning').isVisible(),true);
      assert.equal(await page.locator('#budget-warning').innerText(),warn);
      assert.equal(await page.locator('#tier-rule-note').innerText(),note);
      await page.locator('#b').selectOption('2');
      await page.locator('#design').press('Space');
      await focus('#result-title');
      assert.equal(await page.locator('#budget-warning').isVisible(),false);
      await page.locator('#rto').selectOption('3');
      await page.locator('#rpo').selectOption('2');
      await page.locator('#design').press('Enter');
      assert.equal(await page.locator('#out').getAttribute('data-tier'),'2');
      // Extreme individual targets can collapse to the same illustrative tier; neither proves feasibility.
      for(const [rto,rpo] of [['4','1'],['1','4']]) {
        await page.locator('#rto').selectOption(rto);
        await page.locator('#rpo').selectOption(rpo);
        await page.locator('#b').selectOption('1');
        await page.locator('#design').press('Enter');
        await focus('#result-title');
        assert.equal(await page.locator('#out').getAttribute('data-tier'),'2');
        assert.equal(await page.locator('#budget-warning').isVisible(),false);
        assert.equal(await page.locator('#tier-rule-note').innerText(),note);
      }
      await page.locator('#b').selectOption('2');
      await page.locator('#rto').selectOption('1');
      await page.locator('#rpo').selectOption('1');
      await page.locator('#design').press('Enter');
      assert.equal(await page.locator('#out').getAttribute('data-tier'),'4');
      assert.equal(await page.locator('.related-calculator').getAttribute('hreflang'),lang);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      // After the new contextual link, retain all 15 existing stops before the directory.
      await focus('#result-title');
      await page.keyboard.press('Tab');
      const recoveryLink=page.locator('#recovery-example-link');
      await focus('#recovery-example-link');
      assert.equal(await recoveryLink.getAttribute('href'),recoveryURL(lang)+'#task-example');
      assert.equal(await recoveryLink.getAttribute('hreflang'),lang);
      assert.ok((await recoveryLink.innerText()).trim());
      await page.keyboard.press('Tab');
      await focus('#timeline-example-link');
      const timeline=page.locator('#timeline-example-link');
      assert.equal(await timeline.getAttribute('href'),timelineURL(lang)+'#task-example');
      assert.equal(await timeline.getAttribute('lang'),lang);
      assert.equal(await timeline.getAttribute('hreflang'),lang);
      assert.equal(await timeline.getAttribute('aria-describedby'),'timeline-note');
      const text=await page.locator('#timeline-note').innerText();
      for(const token of ['10:00','10:08','10:18','18']) assert.ok(text.includes(token));
      const beforeDirectory = page.locator('.net a, footer > p:nth-of-type(2) a:not(:last-child)');
      assert.equal(await beforeDirectory.count(),15);
      for (const link of await beforeDirectory.all()) {
        await page.keyboard.press('Tab');
        assert.equal(await link.evaluate(a=>document.activeElement===a),true);
      }
      const directory = page.locator('footer a[href="'+directoryURL(lang)+'"]');
      assert.equal(await directory.getAttribute('hreflang'),lang);
      await page.keyboard.press('Tab');
      assert.equal(await directory.evaluate(a=>document.activeElement===a),true);
      await page.keyboard.press('Enter');
      await page.waitForURL(directoryURL(lang));
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await page.goto(local(lang));
      const next=choices[(i+1)%choices.length];
      const switcher=page.locator('nav.locale-switch a[hreflang="'+next+'"]');
      assert.ok((await switcher.getAttribute('href')).endsWith(langUrl(next)));
      await switcher.press('Enter');
      await page.waitForURL(local(next));
      await focus('#planner-title');
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      await page.goto(local(lang));
      const network = page.locator('.net ul a');
      assert.equal(await network.count(),8);
      await network.nth(3).focus();
      await page.keyboard.press('Tab');
      const picker = network.nth(4);
      assert.equal(await picker.evaluate(a=>document.activeElement===a),true);
      const pickerURL = green+greenPaths[lang];
      assert.equal(await picker.getAttribute('href'),pickerURL);
      assert.equal(await picker.getAttribute('hreflang'),lang==='en'?null:lang);
      await page.keyboard.press('Enter');
      await page.waitForURL(pickerURL);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await page.goto(local(lang));
      const partnerLinks = page.locator('footer > p:nth-of-type(2) a');
      assert.equal(await partnerLinks.count(),7);
      const rma = partnerLinks.nth(4);
      assert.equal(await rma.getAttribute('href'),rmaURL(lang));
      assert.equal(await rma.getAttribute('hreflang'),lang==='en'?null:lang);
      await partnerLinks.nth(3).focus();
      await page.keyboard.press('Tab');
      assert.equal(await rma.evaluate(a=>document.activeElement===a),true);
      await Promise.all([page.waitForURL(rmaURL(lang)),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),rmaURL(lang));
      console.log(lang+' '+width+'px: native RMA tracker link and destination verified');
      await page.goto(local(lang));
      const footerLinks = page.locator('footer > p:nth-of-type(3) a');
      assert.equal(await footerLinks.count(),3);
      const plans = footerLinks.nth(0);
      assert.equal(await plans.getAttribute('href'),plansURL(lang));
      assert.equal(await plans.getAttribute('hreflang'),lang==='en'?null:lang==='pt-BR'?'pt-BR':'en');
      const planLabels = {en:'Plans and pricing','pt-BR':'Planos e preços',es:'Planes y precios (en inglés)',fr:'Offres et tarifs (en anglais)',de:'Tarife und Preise (auf Englisch)'};
      assert.equal(await plans.innerText(),planLabels[lang]);
      await plans.press('Enter');
      await page.waitForURL(plansURL(lang));
      assert.equal(await page.locator('html').getAttribute('lang'),lang==='pt-BR'?'pt-BR':'en');
      await page.goto(local(lang));
      assert.equal(await footerLinks.nth(2).getAttribute('href'),'https://ziontechgroup.com/');
      await footerLinks.nth(0).press('Tab');
      await focus('footer a[href="'+discoveryURL(lang)+'"]');
      await page.keyboard.press('Tab');
      await focus('footer a[href="https://ziontechgroup.com/"]');
      await page.keyboard.press('Shift+Tab');
      await focus('footer a[href="'+discoveryURL(lang)+'"]');
      await page.keyboard.press('Enter');
      await page.waitForURL(discoveryURL(lang));
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('#dq').count(),1);
      assert.equal(await page.locator('#dq').isVisible(),true);
      await page.goto(local(lang));
      await page.locator('#design').press('Enter');
      await focus('#result-title');
      await page.keyboard.press('Tab');
      await focus('#recovery-example-link');
      await Promise.all([page.waitForURL(recoveryURL(lang)+'#task-example'),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('#task-example').count(),1);
      // The public section itself is not focusable; Tab starts inside its native fragment.
      await page.keyboard.press('Tab');
      await focus('#task-example a');
      await page.goto(local(lang));
      await page.locator('#design').press('Enter');
      await focus('#result-title');
      await page.keyboard.press('Tab');
      await focus('#recovery-example-link');
      await page.keyboard.press('Tab');
      await focus('#timeline-example-link');
      await Promise.all([page.waitForURL(timelineURL(lang)+'#task-example'),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('#task-example').count(),1);
      assert.equal(await page.locator('form').count(),0);
      await page.keyboard.press('Tab');
      await focus('#task-example a');
      await page.goBack();
      await page.waitForURL(local(lang));
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.deepEqual(await page.locator('select').evaluateAll(es=>es.map(e=>e.value)),['2','2','2']);
      console.log(lang+' '+width+'px: incident timeline native fragment fixture and Back; no form or transfer');
      console.log(lang+' '+width+'px: worked recovery example and native sequential focus verified');
      console.log(lang+' '+width+'px: all 4 tiers, budget warning, keyboard focus, '+next+' link, localized directory, picker and Discovery verified');
    }
    assert.deepEqual(remote,[]);
    await context.close();
  }
} finally { await browser.close(); server.close(); }
