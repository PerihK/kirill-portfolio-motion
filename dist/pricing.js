/* Shared estimates for the project calculator. All amounts are RUB. */
(() => {
  'use strict';
  const plans = {
    landing: {label:'Лендинг',base:25000,timing:'3–5 рабочих дней'},
    business: {label:'Сайт для бизнеса',base:60000,timing:'7–10 рабочих дней'},
    automation: {label:'Сайт + автоматизация',base:110000,timing:'По задаче'},
    seo: {label:'SEO-продвижение',base:30000}
  };
  const designs = {
    basic: {label:'Лаконичный',base:plans.landing.base,perBlock:3500},
    individual: {label:'Индивидуальный',base:30000,perBlock:6000},
    premium: {label:'Премиум',base:50000,perBlock:10000}
  };
  function estimate({blocks=5,design='basic',seo=true,analytics=true}={}) {
    const style=Object.hasOwn(designs,design)?designs[design]:designs.basic;
    const count=Number.isFinite(Number(blocks))?Math.min(15,Math.max(5,Math.round(Number(blocks)))):5;
    return {design:style,blocks:count,seo:Boolean(seo),analytics:Boolean(analytics),total:style.base+(count-5)*style.perBlock};
  }
  window.portfolioPricing={plans,designs,estimate};
})();
