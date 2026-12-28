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

test('five visible tier-rule and budget-warning disclosures match independent contract', () => {
  for(const lang of choices) {
    const html=fs.readFileSync(new URL('../'+filename(lang),import.meta.url),'utf8');
    const [note,warn]=tierRuleContract[lang];
    assert.equal(html.split('<p class="muted" id="tier-rule-note">'+note+'</p>').length,2,lang);
    assert.ok(html.includes('id="design" aria-describedby="tier-rule-note"'),lang);
    assert.ok(html.includes('<p id="budget-warning" class="warning" hidden>'+warn+'</p>'),lang);
  }
  assert.deepEqual(planFor(4,1,1),{tier:2,warning:false});
  assert.deepEqual(planFor(1,4,1),{tier:2,warning:false});
  assert.deepEqual(planFor(4,4,1),{tier:1,warning:true});
  assert.deepEqual(planFor(4,4,2),{tier:1,warning:false});
});

const timelineContract={
  "en": [
    "Fictional drill: outage at 10:00, process running at 10:08, agreed service acceptance test passes at 10:18. If that test defines restored service, the elapsed recovery time is 18 minutes, not 8. Keep the same time zone and record the outage, restart, test result and reviewer; measure the data gap separately. This planner does not collect evidence or confirm recovery.",
    "Work through the incident timeline example"
  ],
  "pt-BR": [
    "Teste fictício: indisponibilidade às 10:00, processo em execução às 10:08 e teste de aceite do serviço acordado aprovado às 10:18. Se esse teste define o serviço restabelecido, o tempo de recuperação decorrido é de 18 minutos, não 8. Use o mesmo fuso horário e registre a indisponibilidade, o reinício, o resultado do teste e o responsável pela revisão; meça a lacuna de dados separadamente. Este planejador não coleta evidências nem confirma a recuperação.",
    "Percorrer o exemplo de cronologia do incidente"
  ],
  "es": [
    "Prueba ficticia: caída a las 10:00, proceso en ejecución a las 10:08 y prueba de aceptación del servicio acordada superada a las 10:18. Si esa prueba define el servicio restablecido, el tiempo de recuperación transcurrido es de 18 minutos, no 8. Utiliza la misma zona horaria y registra la caída, el reinicio, el resultado de la prueba y el responsable de la revisión; mide la pérdida de datos por separado. Este planificador no recopila evidencias ni confirma la recuperación.",
    "Revisar el ejemplo de cronología del incidente"
  ],
  "fr": [
    "Exercice fictif : panne à 10:00, processus en cours à 10:08 et test d’acceptation du service convenu réussi à 10:18. Si ce test définit le service rétabli, le délai de reprise écoulé est de 18 minutes, et non 8. Utilisez le même fuseau horaire et consignez la panne, le redémarrage, le résultat du test et la personne chargée de la revue ; mesurez séparément le manque de données. Ce planificateur ne collecte pas de preuves et ne confirme pas la reprise.",
    "Parcourir l’exemple de chronologie de l’incident"
  ],
  "de": [
    "Fiktiver Test: Ausfall um 10:00 Uhr, Prozess läuft um 10:08 Uhr, vereinbarter Abnahmetest des Dienstes um 10:18 Uhr bestanden. Wenn dieser Test den wiederhergestellten Dienst definiert, beträgt die verstrichene Wiederherstellungszeit 18 Minuten, nicht 8. Verwenden Sie dieselbe Zeitzone und dokumentieren Sie Ausfall, Neustart, Testergebnis und prüfende Person; messen Sie die Datenlücke getrennt. Dieser Planer sammelt keine Nachweise und bestätigt keine Wiederherstellung.",
    "Das Beispiel zum Störungsverlauf durchgehen"
  ]
};
test('timeline evidence distinguishes restart and accepted restoration in all five locales',()=>{
  for(const lang of choices){
    const html=fs.readFileSync(new URL('../'+filename(lang),import.meta.url),'utf8');
    const [note,label]=timelineContract[lang];
    const href='https://ziontechgroup.com/zion-app-network/brief/'+(lang==='pt-BR'?'pt':lang)+'/incident-timeline-builder.html#task-example';
    assert.ok(html.includes('<p id="timeline-note">'+note+'</p>'),lang);
    assert.ok(html.includes('<a id="timeline-example-link" href="'+href+'" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="timeline-note">'+label+'</a>'),lang);
    const out=html.split('<section id="out"')[1].split('</section>')[0];
    assert.ok(out.includes(' hidden>')&&out.includes('id="timeline-note"')&&out.includes('id="recovery-example-link"'));
    assert.equal([...html.matchAll(/<a\b/g)].length,29);
  }
});
