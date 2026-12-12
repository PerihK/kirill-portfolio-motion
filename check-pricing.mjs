import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(readFileSync('dist/pricing.js','utf8'),context);
const {plans,estimate}=context.window.portfolioPricing;
const html=readFileSync('dist/index.html','utf8');
for(const [format,amount] of [['landing',25000],['business',60000],['automation',110000]]){
  assert.equal(plans[format].base,amount,format+' keeps the advertised package price');
  const label=plans[format].label.replace(' + ',' и ');
  assert.ok(html.includes('<summary>'+label+'<span>от '+(amount/1000)+' 000 ₽</span>'),format+' price is visible');
}
assert.equal(plans.seo.base,20000);
assert.ok(html.includes('SEO-продвижение от 20 000 ₽/мес.'));
for(const [design,min,max] of [['basic',25000,60000],['individual',30000,90000],['premium',50000,150000]]){
  assert.equal(estimate({design,blocks:5}).total,min);
  assert.equal(estimate({design,blocks:15}).total,max);
  let previous=0;
  for(let blocks=5;blocks<=15;blocks++){
    const q=estimate({design,blocks});
    assert.ok(q.total>=min&&q.total<=max&&q.total>previous,'Each extra block increases the price within the selected design cap');
    assert.equal(estimate({design,blocks,seo:false,analytics:false}).total,q.total,'Development price stays separate from monthly SEO');
    assert.equal(estimate({design,blocks,seo:true}).monthlySeo,20000,'Monthly SEO reflects 20k RUB per site');
    assert.equal(estimate({design,blocks,seo:false}).monthlySeo,0,'Monthly SEO is 0 when disabled');
    previous=q.total;
  }
}
assert.equal(estimate({blocks:8,design:'basic'}).total,35500);
assert.equal(estimate({blocks:8,design:'individual'}).total,48000);
assert.equal(estimate({blocks:8,design:'premium'}).total,80000);
assert.equal(estimate({blocks:999}).blocks,15);
assert.equal(estimate({blocks:-10}).blocks,5);
assert.equal(estimate({design:'unknown',blocks:'invalid'}).total,25000);
assert.equal(estimate({design:'__proto__'}).total,25000);
assert.equal(estimate({seo:false,analytics:false}).seo,false);
assert.equal(estimate({seo:false,analytics:false}).analytics,false);
assert.equal(plans.business.timing,'7–10 рабочих дней');
const calculator=html.match(/<dialog id="calc"[\s\S]*?<\/dialog>/)[0];
assert.ok(calculator.includes('type="range" min="5" max="15" value="5" id="blocks"'));
assert.ok(calculator.includes('id="analytics" checked')&&calculator.includes('id="seo"'));
assert.ok(calculator.includes('href="https://t.me/KiriwPerih"'));
for(const design of ['basic','individual','premium'])assert.ok(calculator.includes('option value="'+design+'"'));
assert.ok(!/calc-format|calc-blocks-note|calculator-note|calculator-timing|\+5 000|\+3 000|<small/.test(calculator),'Calculator must retain the clean reference layout');
assert.ok(!html.includes('pricing-start-note'),'The removed timing paragraph must not return');
assert.ok(!/15 000|40 000|70 000|15–40|40–70/.test(html),'Retired package prices must not remain on the homepage');
const chat=readFileSync('dist/showcase.js','utf8');
assert.ok(!/15 000|20 000|40 000|50 000|70 000|90 000/.test(chat),'Chat must use current prices');
console.log('OK: current package and SEO prices, calculator bounds and no hidden fees.');
