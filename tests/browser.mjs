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
const recoveryLocales = new Map(choices.map(lang=>[recoveryURL(lang),lang]));
const directoryLocales = new Map(choices.map(lang=>[directoryURL(lang),lang]));
const discoveryPaths = {en:'/en/discovery/', 'pt-BR':'/pt/discovery/', es:'/es/discovery/', fr:'/fr/discovery/', de:'/de/discovery/'};
const discoveryURL = lang => 'https://ziontechgroup.com' + discoveryPaths[lang] + '#dq';
const discoveryLocales = new Map(choices.map(lang=>[discoveryURL(lang).split('#')[0],lang]));
const plansURL = lang => 'https://ziontechgroup.com' + (lang === 'pt-BR' ? '/plans/' : '/en/plans/');
const plansLocales = new Map([['https://ziontechgroup.com/plans/','pt-BR'],['https://ziontechgroup.com/en/plans/','en']]);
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
      await page.locator('#b').selectOption('2');
      await page.locator('#design').press('Space');
      await focus('#result-title');
      assert.equal(await page.locator('#budget-warning').isVisible(),false);
      await page.locator('#rto').selectOption('3');
      await page.locator('#rpo').selectOption('2');
      await page.locator('#design').press('Enter');
      assert.equal(await page.locator('#out').getAttribute('data-tier'),'2');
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
      console.log(lang+' '+width+'px: worked recovery example and native sequential focus verified');
      console.log(lang+' '+width+'px: all 4 tiers, budget warning, keyboard focus, '+next+' link, localized directory, picker and Discovery verified');
    }
    assert.deepEqual(remote,[]);
    await context.close();
  }
} finally { await browser.close(); server.close(); }
