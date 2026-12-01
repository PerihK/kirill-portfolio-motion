(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const data = window.portfolioData;
  const flow={id:'flow',name:'FLOW',type:'Веб-сервис / CRM',url:'demos/flow/',description:'Рабочее пространство для заказов, расписания и выездных команд. Самостоятельный проект с демонстрационными данными.'};
  const projectById=id=>id==='flow'?flow:data.projects.find(p=>p.id===id);
  const caseSection=id=>projectById(id)?.kind==='client'?'works':'concepts';
  const caseUrl=id=>{const u=new URL(location.href);u.search='';u.searchParams.set('project',id);u.hash=caseSection(id);return u.href;};
  const copy = {
    nival:'Архитектура, атмосфера места и выбор резиденции — в одном последовательном знакомстве.',
    lesno:'От прогулки по саду в разные сезоны — к заданию на собственный участок.',
    poryadok:'Понятный расчёт уборки, оформление заказа и рабочее место администратора.',
    plan:'От генплана квартала — к фильтрам, сравнению и выбору своей квартиры.'
  };
  const urlFor = p => p.url || `demos/${p.id}/`;
  const card = p => `<article class="project-card${p.kind==='client'?' project-card--client':''}" id="project-${p.id}"><a class="project-image" style="--project-color:${p.color}" href="${urlFor(p)}" target="_blank" rel="noopener" aria-label="Открыть сайт ${p.name}"><img src="images/project-screens/${p.id}-hero.webp" alt="${p.name} — первый экран сайта" loading="lazy" width="1440" height="900"><span class="image-cta">Открыть сайт</span></a><div class="project-meta"><h3>${p.name}</h3><span>${p.kind==='client'?'Клиентский проект · MODX':`${p.type} / Концепт`}</span></div><p class="project-description">${copy[p.id] || p.description}</p><div class="project-links"><a href="?project=${p.id}#${caseSection(p.id)}" data-case="${p.id}">Разбор проекта</a><a href="${urlFor(p)}" target="_blank" rel="noopener">Открыть сайт</a></div></article>`;
  // The live client sites lead the section in their own case block (index.html, .client-case); the grid shows the concepts.
  const concepts=data.projects.filter(p=>p.kind!=='client');
  const featuredCount=4;
  const moreCount=Math.max(0,concepts.length-featuredCount);
  $('#featured-projects').innerHTML = concepts.slice(0,featuredCount).map(card).join('');
  $('#more-grid').innerHTML = concepts.slice(featuredCount).map(card).join('');
  $('#catalog-toggle').addEventListener('click', e => {
    const button = e.currentTarget, expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    button.innerHTML = `${expanded ? 'Свернуть проекты' : `Ещё ${moreCount} проектов`} <svg aria-hidden="true"><use href="#plus"/></svg>`;
    $('#more-grid').hidden = !expanded;
  });

  const menu = $('.menu-toggle');
  function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');$('#mobile-nav').hidden=true;}
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded',String(expanded));menu.setAttribute('aria-label',expanded?'Закрыть меню':'Открыть меню');$('#mobile-nav').hidden=!expanded;
  });
  $('#mobile-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  matchMedia('(min-width:701px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

  const origins = new WeakMap();
  function show(dialog){origins.set(dialog,document.activeElement);dialog.showModal();document.body.classList.add('modal-open');dialog.scrollTop=0;}
  function removeCaseUrl(){const u=new URL(location.href);if(u.searchParams.has('project')){u.searchParams.delete('project');history.replaceState(null,'',u);}}
  function close(dialog){dialog.close();}
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.addEventListener('close',()=>{if(dialog.id==='case-dialog')removeCaseUrl();if(!document.querySelector('dialog[open]')){document.body.classList.remove('modal-open');origins.get(dialog)?.focus({preventScroll:true});}});
    dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(dialog);});
  });
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>close(document.getElementById(button.dataset.close))));
  function openCase(id,changeUrl=true){
    const p=projectById(id);if(!p)return;
    const c=id==='flow'?{
      brief:'Собрать в одном интерфейсе работу сервисной команды: заказы, рабочие статусы, расписание и назначение бригад.',
      decisions:[['От обзора к заказу','На рабочем столе видны заказы и загрузка команды. Из обзора можно перейти к конкретной задаче.'],['Единая рабочая среда','Заказы, сотрудники и расписание связаны в одном интерфейсе — можно оценить логику сервиса, а не только его первый экран.']],
      result:'FLOW — самостоятельный проект. Заказы и данные в демо вымышлены; интерфейс не подтверждает наличие коммерческого внедрения, защищённой серверной CRM или результатов продаж.'
    }:data.cases[id];
    const imageExt=p.imageExt||'webp';
    const image=id==='flow'?'images/commercial/flow.webp':`images/project-screens/${id}-hero.${imageExt}`;
    const detailImage=c?.detailImage||`images/project-screens/${id}-detail.${imageExt}`;
    const isClient=p.kind==='client';
    const caseKind=isClient?'КЛИЕНТСКИЙ ПРОЕКТ · ЗАПУЩЕН':'САМОСТОЯТЕЛЬНЫЙ ПРОЕКТ';
    $('#case-content').innerHTML=`<div class="case-header${isClient?' case-header--client':''}"><p class="eyebrow">${p.type} / ${caseKind}</p><h2 id="case-title">${p.name}</h2><p>${p.description}</p><div class="case-actions"><a class="button button-dark" href="${urlFor(p)}" target="_blank" rel="noopener">Открыть работающий сайт</a><button class="text-link" data-case-brief="${id}">Обсудить похожую задачу</button></div><button class="text-link case-share" data-copy-case="${id}">Скопировать ссылку на проект</button><input class="case-permalink" aria-label="Прямая ссылка на проект" readonly value="${caseUrl(id)}" hidden><p class="fine-print" id="case-share-status" role="status"></p></div><img class="case-main-image" src="${image}" alt="${p.name} — первый экран"><div class="case-body"><div class="case-context"><div><span>ЗАДАЧА</span><p>${c?.brief || p.description}</p></div><div><span>МОЯ РОЛЬ</span><p>${c?.role || 'Концепция, структура, дизайн, адаптивная вёрстка и разработка интерактивных сценариев.'}</p></div></div>${c ? c.decisions.map(([title,text],i)=>`<article class="case-decision"><h3>0${i+1} / ${title}</h3><p>${text}</p></article>`).join('') : `<div class="project-tags">${p.features.map(f=>`<span>${f}</span>`).join('')}</div>`}<p class="case-note">${c?.result || 'Самостоятельный концепт с работающим интерфейсом. Бренд и предложения вымышлены. Реальные клиентские заказы и показатели продаж не заявляются.'}</p>${id==='flow'?'':`<img class="case-detail-image" src="${detailImage}" loading="lazy" alt="${p.name} — ${c?.detailAlt||(isClient?'каталог автомобилей на работающем сайте':'интерактивные возможности сайта')}">`}<div class="case-footer"><a class="button button-dark" href="${urlFor(p)}" target="_blank" rel="noopener">${isClient?'Открыть сайт':'Попробовать демо'}</a><button class="text-link" data-case-brief="${id}">Обсудить похожую задачу</button></div></div>`;
    if(!$('#case-dialog').open)show($('#case-dialog'));else $('#case-dialog').scrollTop=0;
    if(changeUrl){const u=new URL(location.href);u.searchParams.set('project',id);u.hash=caseSection(id);history.pushState(null,'',u);}
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-case]');
    if(b&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();openCase(b.dataset.case);}
    const c=e.target.closest('[data-case-brief]');
    if(c){const id=c.dataset.caseBrief;const p=projectById(id);close($('#case-dialog'));openBrief(id==='flow'?'Веб-сервис / CRM':'Помогите выбрать формат',`Интересует решение в духе проекта ${p.name}. `,id);}
    const share=e.target.closest('[data-copy-case]');
    if(share){try{await navigator.clipboard.writeText(caseUrl(share.dataset.copyCase));$('#case-share-status').textContent='Ссылка скопирована. Она сразу откроет этот проект.';}catch{const input=$('.case-permalink');input.hidden=false;input.focus();input.select();$('#case-share-status').textContent='Скопируйте выделенную ссылку вручную.';}}
  });
  addEventListener('popstate',()=>{const id=new URL(location.href).searchParams.get('project');if(projectById(id))openCase(id,false);else if($('#case-dialog').open)close($('#case-dialog'));});
  const initialCase=new URL(location.href).searchParams.get('project');if(initialCase)openCase(initialCase,false);

  const form=$('#brief-form'), result=$('#brief-result');
  const briefFormat=$('#brief-format');
  const seoFormat='SEO-продвижение';
  function updateBriefFields(){
    const isSeo=briefFormat.value===seoFormat;
    $('#brief-budget-field').hidden=isSeo;
    $('#brief-budget').disabled=isSeo;
    $('label[for="brief-time"]').textContent=isSeo?'Когда начать продвижение?':'Когда нужен запуск?';
  }
  briefFormat.addEventListener('change',updateBriefFields);
  let briefProject='',briefEstimate='',preparedFromContact=false;
  function openBrief(format,task,project='',estimate=''){
    briefProject=project;briefEstimate=estimate;preparedFromContact=false;
    $('#brief-estimate').hidden=!estimate;
    $('#brief-estimate').textContent=estimate;
    $('#brief-title').textContent='С чего начнём?';
    $('#edit-brief').textContent='Изменить ответы';
    $('#brief-format').value=format;
    if(!$('#brief-format').value)$('#brief-format').value='Помогите выбрать формат';
    updateBriefFields();
    if(task)$('#brief-business').value=task;
    form.hidden=false;result.hidden=true;show($('#brief-dialog'));
  }
  document.querySelectorAll('[data-brief]').forEach(b=>b.addEventListener('click',()=>openBrief(b.dataset.brief,b.dataset.task,b.closest('#flow')?'flow':'')));
  const telegramLink=text=>`https://t.me/KiriwPerih?text=${encodeURIComponent(text)}`;
  function syncBriefLink(){$('#send-brief').href=telegramLink($('#brief-message').value);}
  function showPreparedMessage(message,fromContact=false){
    preparedFromContact=fromContact;
    if(fromContact)$('#brief-estimate').hidden=true;
    $('#brief-message').value=message;
    syncBriefLink();form.hidden=true;result.hidden=false;
    $('#brief-title').textContent='Проверьте сообщение';
    $('#edit-brief').textContent=fromContact?'Изменить контакты':'Изменить ответы';
    if(!$('#brief-dialog').open)show($('#brief-dialog'));
    $('#brief-dialog').scrollTop=0;$('#brief-message').focus();
    $('#brief-status').textContent='Проверьте сообщение и отправьте его в открывшемся чате.';
  }
  $('#brief-business').addEventListener('input',e=>e.target.setCustomValidity(''));
  form.addEventListener('submit',e=>{
    e.preventDefault();const business=$('#brief-business').value.trim();
    if(business.length<5){$('#brief-business').setCustomValidity('Опишите задачу чуть подробнее — хотя бы 5 символов.');$('#brief-business').reportValidity();return;}
    const f=new FormData(form);
    const site=String(f.get('site')||'').trim();
    const budget=f.has('budget')?`\nБюджет: ${f.get('budget')}`:'';
    showPreparedMessage(`Кирилл, привет! Хочу обсудить проект.\n\nФормат: ${f.get('format')}${site?`\nМой сайт: ${site}`:''}${briefProject?`\nПример из портфолио: ${caseUrl(briefProject)}`:''}\nЗадача: ${business}${budget}\n${f.get('format')===seoFormat?'Старт продвижения':'Запуск'}: ${f.get('time')}${briefEstimate?`\n\nРасчёт с сайта:\n${briefEstimate}`:''}\n\nПодскажите, с чего лучше начать?`);
  });
  $('#brief-message').addEventListener('input',syncBriefLink);
  $('#edit-brief').addEventListener('click',()=>{
    if(preparedFromContact){origins.set($('#brief-dialog'),$('#contact-handle'));close($('#brief-dialog'));return;}
    form.hidden=false;result.hidden=true;$('#brief-title').textContent='С чего начнём?';$('#brief-business').focus();
  });
  $('#copy-brief').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('#brief-message').value);$('#brief-status').textContent='Текст скопирован. Вставьте его в сообщение Кириллу.';}
    catch{$('#brief-message').focus();$('#brief-message').select();$('#brief-status').textContent='Выделил текст. Скопируйте его вручную.';}
  });

  $('#contact-handle').addEventListener('input',e=>e.target.setCustomValidity(''));
  $('#contact-form').addEventListener('submit',e=>{
    e.preventDefault();
    const name=$('#contact-name').value.trim(),contact=$('#contact-handle').value.trim();
    if(contact.length<3){$('#contact-handle').setCustomValidity('Укажите телефон или Telegram для связи.');$('#contact-handle').reportValidity();return;}
    showPreparedMessage(`Кирилл, привет! Хочу обсудить сайт: что мешает заявкам и с чего лучше начать.${name?`\n\nИмя: ${name}`:'\n'}\nКонтакт для связи: ${contact}`,true);
  });
  $('#contact-form button[type="submit"]').disabled=false;

  const pricing=window.portfolioPricing;
  const money=value=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(value)+' ₽';
  function calculatorQuote(){
    return pricing.estimate({blocks:$('#calc-blocks').value,design:$('input[name="calc-design"]:checked').value,seo:$('#calc-seo').checked,analytics:$('#calc-analytics').checked});
  }
  function updateCalculator(){
    const q=calculatorQuote();
    $('#calc-total').textContent=money(q.total);
    const monthly=$('#calc-monthly');
    if(monthly){
      monthly.hidden=!q.monthlySeo;
      monthly.textContent=q.monthlySeo?`+ ${money(q.monthlySeo)}/мес · SEO-продвижение (1 сайт)`:'';
    }
    $('#calc-blocks-label').textContent=q.blocks+' блоков';
    $('#calc-blocks').setAttribute('aria-valuetext',q.blocks+' блоков');
    $('#calc-blocks').style.setProperty('--range-progress',((q.blocks-5)/10*100)+'%');
  }
  document.querySelectorAll('#calc-blocks,input[name="calc-design"],#calc-seo,#calc-analytics').forEach(input=>{
    input.addEventListener('input',updateCalculator);
    input.addEventListener('change',updateCalculator);
  });
  $('#calc-brief').addEventListener('click',()=>{
    const q=calculatorQuote();
    const estimate=`Сайт · ${q.blocks} блоков\nДизайн: ${q.design.label}\nSEO-продвижение: ${q.monthlySeo?`+${money(q.monthlySeo)}/мес за 1 сайт`:'не нужно'}\nПодключение аналитики: ${q.analytics?'нужно (включено)':'не нужно'}\nРазработка по калькулятору: ${money(q.total)}${q.monthlySeo?`\nПродвижение: ${money(q.monthlySeo)}/мес за 1 сайт`:''}`;
    openBrief('Помогите выбрать формат','','',estimate);
    $('#brief-budget').value=q.total<60000?'25–60 тыс. ₽':q.total<110000?'60–110 тыс. ₽':q.total<150000?'110–150 тыс. ₽':'От 150 тыс. ₽';
  });
  updateCalculator();
  $('#calc-brief').disabled=false;

  document.addEventListener('portfolio:brief',e=>{
    openBrief(e.detail.format,e.detail.task);
    if(e.detail.timing && [...$('#brief-time').options].some(o=>o.value===e.detail.timing))$('#brief-time').value=e.detail.timing;
  });
})();
