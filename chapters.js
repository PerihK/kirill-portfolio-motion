'use strict';

const folio=$('.folio'), garden=$('.garden'), split=$('.garden input');
const formats=all('.formats button'), scenes=all('.scene');
const gallery=$('#gallery'), screens=$('.screens');
const sequences=[
 ['summer.jpg','autumn.jpg','winter.jpg','spring.jpg'],
 ['details/lsbus-fleet.png','lsbus.jpg'],
 ['details/vip-autoarenda-detail.webp','details/vip-mobile.webp','vip-desktop.webp'],
 ['details/merc-mobile.webp','details/merc-spb-detail.webp','merc-desktop.webp']
];
const captions=[
 ['Лето','Осень','Зима','Весна'],
 ['Каталог автобусов','Главная страница'],
 ['Автопарк','Мобильная версия','Главная страница'],
 ['Заказ поездки','Карточка автомобиля','Главная страница']
];
const notes=[
 ['Дорожки и посадки видны с одной точки во все четыре сезона.',
  'Смена цвета листвы показывает, как осенью меняется композиция сада.',
  'На снегу особенно хорошо читаются рельеф, освещение и силуэты хвойных.',
  'Когда сад зацветает, появляются новые цветовые акценты вдоль дорожки и у дома.'],
 ['Вместимость и цена за час видны в списке. Можно сразу сравнить несколько автобусов.',
  'С первого экрана можно перейти к выбору транспорта или заказать поездку.'],
 ['Разделил парк по классам. В карточке машины рядом с фотографиями собрал год выпуска, комплектацию и отделку салона.',
  'На телефоне форма идёт сразу за фотографией. Первый шаг — выбрать формат поездки.',
  'На большом экране адрес, дату и время можно указать прямо на обложке.'],
 ['Выбор между почасовой арендой, трансфером и поездкой на событие вынесен в начало формы.',
  'У каждой модели рядом стоят два снимка. Можно оценить и внешний вид, и салон.',
  'Второй сайт для владельца VIP-АвтоАренды. Здесь я собрал отдельный каталог Mercedes.']
];
let galleryProject=0, slide=0;
function showScreen(index,dir=0){
 const urls=sequences[galleryProject];
 slide=(index+urls.length)%urls.length;
 const next=new Image();
 next.alt=projects[galleryProject].name+' — '+captions[galleryProject][slide];
 next.src='assets/'+urls[slide];
 next.draggable=false;
 const last=screens.firstElementChild;
 if(last&&!motion.matches){
  last.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*9)+'%) scale(.91)'}],{duration:380,easing:'ease-in',fill:'forwards'}).onfinish=()=>last.remove();
 }
 screens.replaceChildren(...(last&&!motion.matches?[last]:[]),next);
 all('.proofs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===slide));
 $('.g-copy strong').textContent=captions[galleryProject][slide];
 $('.g-copy p').textContent=notes[galleryProject][slide];
 $('.g-bottom span').textContent=number(slide)+' / '+number(urls.length-1);
 if(!motion.matches)next.animate([{opacity:0,transform:'translateX('+dir*18+'%) rotate('+dir*3+'deg) scale(.89)'},{opacity:1,transform:'none'}],{duration:570,easing:'cubic-bezier(.2,.7,.2,1)'});
}
function openGallery(i,first=0){
 screens.replaceChildren();
 gallery.dataset.project=i;
 $('.proofs').replaceChildren(...sequences[i].map((src,j)=>{
  const button=document.createElement('button');
  const img=new Image();
  img.src='assets/'+src;
  img.alt=captions[i][j];
  button.append(img);
  button.onclick=()=>showScreen(j,Math.sign(j-slide));
  return button;
 }));
 galleryProject=i;
 $('#gallery-title').textContent=projects[i].name;
 $('.g-top span').textContent=projects[i].type;
 $('#gallery a').href=projects[i].url;
 gallery.showModal();
 showScreen(first);
}
all('.folio article').forEach((el,i)=>{
 el.querySelectorAll('button').forEach(btn=>btn.onclick=()=>openGallery(i));
});
all('#gallery .arrows button').forEach((btn,i)=>btn.onclick=()=>showScreen(slide+(i?1:-1),i?1:-1));
gallery.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')showScreen(slide+1,1);
 if(e.key==='ArrowLeft')showScreen(slide-1,-1);
});
let touchX;
screens.onpointerdown=e=>{touchX=e.clientX;screens.setPointerCapture(e.pointerId)};
screens.onpointerup=e=>{
 const dx=touchX-e.clientX;
 if(Math.abs(dx)>40)showScreen(slide+Math.sign(dx),Math.sign(dx));
};
formats.forEach((button,i)=>button.onclick=()=>{
 folio.classList.toggle('index',i===1);
 formats.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 measure();
});
function compareGarden(){
 const n=split.valueAsNumber;
 garden.style.setProperty('--split',n+'%');
 split.setAttribute('aria-valuetext','Лето '+n+'%, зима '+(100-n)+'%');
 $('.summer').hidden=n<25;
 $('.winter').hidden=n>75;
}
let heldGarden=false;
split.onfocus=()=>{heldGarden=true};
split.oninput=()=>{heldGarden=true;compareGarden()};
compareGarden();

const plans=all('.rates details');
plans.forEach(plan=>plan.querySelector('summary').onclick=e=>{
 if(plan.open){e.preventDefault();return}
 // Keep the new heading visible when the previous description folds away.
 requestAnimationFrame(()=>{
  if(plan.open)plan.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
 });
});
plans.forEach((plan,i)=>plan.ontoggle=()=>{
 if(plan.open){
  plans.forEach(p=>{if(p!==plan)p.open=false});
  if(!motion.matches)plan.querySelector('div').animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:380});
  if(typeof setRoll==='function')setRoll(i);
 }
 measure();
});

const slate=$('.slate'),board=$('.board');
const pivot={x:0,y:0};
function tiltSlate(x,y){
 if(motion.matches)return;
 gsap.to(pivot,{x,y,duration:.65,overwrite:true,ease:'power3.out',onUpdate(){
  board.style.setProperty('--yaw',pivot.x+'deg');
  board.style.setProperty('--pitch',pivot.y+'deg');
 }});
}
slate.onpointermove=e=>{
 if(e.pointerType!=='mouse')return;
 const box=slate.getBoundingClientRect();
 tiltSlate(20*((e.clientX-box.left)/box.width-.5),15*(.5-(e.clientY-box.top)/box.height));
};
slate.onpointerleave=()=>tiltSlate(0,0);
function clap(){
 if(!motion.matches)$('.jaw').animate([
  {rotate:'0deg'},{rotate:'-19deg',offset:.56},{rotate:'0deg',offset:.84},
  {rotate:'-2deg',offset:.92},{rotate:'0deg'}
 ],{duration:580,easing:'ease-in-out'});
}
slate.onpointerenter=clap;
const contactLine=$('.slate-contact'),takeNumber=$('.take'),copyStatus=$('.copy-status');
let selectedMessenger=$('.messenger.selected');
function selectMessenger(link){
 if(selectedMessenger===link)return;
 selectedMessenger.classList.remove('selected');
 selectedMessenger=link;
 link.classList.add('selected');
 const name=link.querySelector('span').firstChild.textContent;
 const contact=link.dataset.contact;
 takeNumber.textContent=link.querySelector('sup').textContent;
 contactLine.querySelector('span').textContent=name;
 contactLine.querySelector('b').textContent=contact;
 contactLine.classList.toggle('phone',contact.startsWith('+'));
 contactLine.querySelector('svg').replaceWith(link.querySelector('svg').cloneNode(true));
 copyStatus.textContent='';
 if(link.href){
  slate.href=link.href;
  slate.removeAttribute('role');
  slate.setAttribute('aria-label','Написать Кириллу в '+name+', '+contact);
 }else{
  slate.removeAttribute('href');
  slate.setAttribute('role','button');
  slate.setAttribute('aria-label',link.getAttribute('aria-label'));
 }
 clap();
 if(!motion.matches){
  for(const field of [takeNumber,contactLine]){
   field.animate([{opacity:0,translate:'0 -.28em'},{opacity:1,translate:'0 0'}],{duration:280,easing:'ease-out'});
  }
 }
}
all('.messenger').forEach(link=>{
 link.onpointerenter=e=>{
  if(e.pointerType!=='mouse')return;
  if(selectedMessenger===link)clap();
  else selectMessenger(link);
 };
 link.onfocus=()=>selectMessenger(link);
 link.onclick=()=>{
  selectMessenger(link);
  if(!link.href)copyMaxNumber(link);
 };
});
async function copyMaxNumber(link){
 const number=link.dataset.contact;
 try{
  await navigator.clipboard.writeText(number.replace(/[ -]/g,''));
  if(link===selectedMessenger)copyStatus.textContent='Номер MAX скопирован · '+number;
 }catch{
  if(link===selectedMessenger)copyStatus.textContent='Номер для поиска в MAX · '+number;
 }
}
slate.tabIndex=0;
slate.onclick=()=>{if(!slate.href)copyMaxNumber(selectedMessenger)};
slate.onkeydown=e=>{
 if(!slate.href&&(e.key==='Enter'||e.key===' ')){
  e.preventDefault();
  slate.click();
 }
};
const bio=$('#about'),album=$('.prints'),prints=all('.print'),priceSection=$('#price');
let currentPrint=0,grab=null;
function shuffle(direction,dx=0){
 const front=prints[currentPrint];
 const count=prints.length;
 currentPrint=(currentPrint+direction+count)%count;
 prints.forEach((card,i)=>{
  card.getAnimations().forEach(a=>a.cancel());
  card.dataset.layer=(i-currentPrint+count)%count;
  card.setAttribute('aria-hidden',i!==currentPrint);
 });
 album.setAttribute('aria-label',prints[currentPrint].querySelector('img').alt+'. Снимок '+(currentPrint+1)+' из '+count+'. Перелистнуть');
 if(motion.matches)return;
 // The print crosses behind the stack at the far end of the throw.
 const side=dx?Math.sign(dx):-direction;
 const backLayer=direction===1?1:2;
 const path=[
  {translate:dx+'px 0',rotate:dx*.06+'deg',zIndex:4,offset:0},
  {translate:side*88+'% -9%',rotate:side*20+'deg',zIndex:4,offset:.4},
  {translate:side*88+'% -9%',rotate:side*20+'deg',zIndex:backLayer,offset:.401},
  {translate:'0px 0',rotate:'0deg',zIndex:backLayer,offset:1}
 ];
 front.animate(path,{duration:670,easing:'cubic-bezier(.27,.64,.28,1)'});
}
album.onpointerdown=e=>{
 if(grab||e.button!==0||!e.isPrimary)return;
 grab={id:e.pointerId,x:e.clientX};
 album.setPointerCapture(e.pointerId);
};
album.onpointermove=e=>{
 if(grab?.id!==e.pointerId||motion.matches)return;
 const dx=Math.max(-120,Math.min(120,e.clientX-grab.x));
 const front=prints[currentPrint];
 front.style.translate=dx+'px 0';
 front.style.rotate=dx*.06+'deg';
};
function dropPrint(e){
 if(grab?.id!==e.pointerId)return;
 const dx=e.clientX-grab.x;
 grab=null;
 const front=prints[currentPrint];
 front.style.translate=front.style.rotate='';
 if(e.type==='pointerup'){
  if(Math.abs(dx)>24)shuffle(dx>0?-1:1,Math.sign(dx)*Math.min(120,Math.abs(dx)));
  else shuffle(1);
 }
}
album.onpointerup=album.onpointercancel=album.onlostpointercapture=dropPrint;
album.onclick=e=>{if(!e.detail)shuffle(1)};
all('.photo-controls button').forEach((btn,i)=>btn.onclick=()=>shuffle(i?1:-1));
album.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key))shuffle(e.key==='ArrowRight'?1:-1);
};

// A local illustration of the owner's view. No API and no client data.
const editor=$('#editor'),itemTitle=$('#item-title'),itemPrice=$('#item-price');
const covers=all('#editor fieldset button'),preview=$('.sample-service');
function previewService(){
 itemPrice.value=itemPrice.value.replace(/\D/g,'').slice(0,7);
 syncRate();
 preview.querySelector('strong').textContent=itemTitle.value.trim()||'Название услуги';
 preview.querySelector('span').textContent=Number(itemPrice.value)?Number(itemPrice.value).toLocaleString('ru-RU')+' ₽ / час':'Цена по запросу';
}
function pickCover(index){
 covers.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
 const image=preview.querySelector('img');
 image.src=covers[index].querySelector('img').src;
 for(const photo of all('.proof-photo img'))photo.src=image.src;
 if(!motion.matches)image.animate([{opacity:.55},{opacity:1}],{duration:280});
}
covers.forEach((button,i)=>button.onclick=()=>pickCover(i));
itemTitle.oninput=itemPrice.oninput=previewService;
$('.reset-demo').onclick=()=>{
 itemTitle.value=itemTitle.defaultValue;
 itemPrice.value=itemPrice.defaultValue;
 pickCover(0);
 previewService();
};
all('.editor-open').forEach(button=>button.onclick=()=>{
 stopRateDemo();
 previewService();
 editor.showModal();
 editor.scrollTop=0;
});
// The intro animates towards the saved rate. Reopening never accumulates changes.
const editProof=$('.edit-proof'),editPlan=editProof.closest('details');
const rateSteps=all('.rate-stepper button'),ratePointer=$('.edit-pointer');
const publicRate=$('#public-rate'),adminRate=$('#admin-rate'),leadTotal=$('#lead-total');
let rateTimeline,shownRate;
function showAdminRate(value){
 shownRate=value;
 adminRate.classList.toggle('long-price',value>=100000);
 adminRate.textContent=value.toLocaleString('ru-RU')+' ₽';
 for(const btn of rateSteps){
  const next=value+Number(btn.dataset.step);
  btn.disabled=next<0||next>9999999;
 }
}
function showSiteRate(value){
 publicRate.textContent=value?value.toLocaleString('ru-RU')+' ₽/ч':'По запросу';
 publicRate.closest('figure').classList.toggle('long-price',value>=100000);
}
function syncRate(){
 const value=Number(itemPrice.value);
 showAdminRate(value);
 showSiteRate(value);
 leadTotal.textContent=value?(value*2).toLocaleString('ru-RU')+' ₽':'По запросу';
 leadTotal.closest('figure').classList.toggle('long-price',value>=500000);
 $('#deal-value').textContent=leadTotal.textContent;
}
function stopRateDemo(){
 rateTimeline?.revert();
 rateTimeline=null;
}
function playRateDemo(){
 stopRateDemo();
 syncRate();
 if(!editPlan.open||motion.matches||editor.open)return;
 const target=Number(itemPrice.value);
 const button=rateSteps[target>=500?1:0];
 const start=target-Number(button.dataset.step);
 showAdminRate(start);
 showSiteRate(start);
 const left=button.offsetLeft+button.offsetWidth*.55;
 const timeline=rateTimeline=gsap.timeline({defaults:{ease:'power2.out'}});
 timeline.fromTo(ratePointer,{left,xPercent:target>=500?-235:150,yPercent:140,opacity:0},
   {xPercent:0,yPercent:0,opacity:1,duration:.65,ease:'power2.inOut'},.32)
  .to(button,{scale:.84,color:'#fff',backgroundColor:'#131311',duration:.15,yoyo:true,repeat:1},.99)
  .call(()=>showAdminRate(target),[],1.14)
  .fromTo(adminRate,{y:6,opacity:.35},{y:0,opacity:1,duration:.31,immediateRender:false},1.14)
  .to(ratePointer,{opacity:0,yPercent:45,duration:.22},1.27)
  .set(ratePointer,{display:'none'},1.5)
  .fromTo('.edit-proof .lead-transfer',{opacity:0,xPercent:-86,scale:.7},
    {opacity:1,xPercent:0,scale:1,duration:.48,ease:'back.out(1.6)'},1.24)
  .to(publicRate,{y:-6,opacity:0,duration:.16},1.54)
  .call(()=>showSiteRate(target),[],1.70)
  .fromTo(publicRate,{y:8,opacity:0,scale:1.13},{y:0,opacity:1,scale:1,duration:.54,immediateRender:false},1.7)
  .fromTo('.edit-proof .lead-transfer',{opacity:1},{opacity:0,duration:.35,immediateRender:false},2.3);
}
editPlan.addEventListener('toggle',playRateDemo);
motion.addEventListener('change',playRateDemo);
for(const btn of rateSteps){
 btn.onpointerdown=()=>rateTimeline?.pause();
 btn.onpointercancel=btn.onpointerleave=()=>rateTimeline?.resume();
 btn.onclick=()=>{
  const next=shownRate+Number(btn.dataset.step);
  stopRateDemo();
  itemPrice.value=String(next);
  previewService();
  if(!motion.matches)publicRate.animate([{opacity:.4,translate:'0 4px'},{opacity:1,translate:'0'}],{duration:280});
 };
}

// One local example, no form submission or CRM requests.
const leadDemo=$('.lead-proof'),leadPlan=leadDemo.closest('details');
const replayLead=$('.run-lead'),leadRows=all('.lead-steps li');
let leadTimeline;
function playLead(){
 leadTimeline?.revert();
 leadTimeline=null;
 if(!leadPlan.open||motion.matches)return;
 const timeline=leadTimeline=gsap.timeline({defaults:{ease:'power2.out'}});
 const send=$('.lead-send'),pointer=$('.lead-pointer');
 timeline.fromTo('.lead-proof img',{scale:1.12},{scale:1,duration:3.9},0)
  .fromTo('.lead-send span:first-child',{opacity:1},{opacity:0,duration:.12},1.08)
  .from('.lead-send span:last-child',{opacity:0,y:5,duration:.22},1.2)
  .fromTo(pointer,{xPercent:170,yPercent:125,opacity:1},{xPercent:0,yPercent:0,duration:.62,ease:'power2.inOut'},.28)
  .to(send,{scale:.92,repeat:1,yoyo:true,duration:.13},.94)
  .to(pointer,{opacity:0,yPercent:35,duration:.22},1.16)
  .fromTo('.lead-proof .lead-transfer',{opacity:0,xPercent:-210,yPercent:115,rotate:-38,scale:.6},
    {opacity:1,xPercent:0,yPercent:0,rotate:0,scale:1,duration:.58,ease:'back.out(1.35)'},1.24);
 leadRows.forEach((row,i)=>{
  const at=1.77+i*.82;
  timeline.from(row,{opacity:.24,xPercent:-5,duration:.4},at)
   .from(row.querySelector('svg'),{scale:.68,duration:.5,ease:'back.out(2.5)'},at)
   .from(row.querySelector('b'),{opacity:0,y:9,duration:.43},at+.09);
 });
}
leadPlan.addEventListener('toggle',playLead);
replayLead.onclick=playLead;
motion.addEventListener('change',playLead);
syncRate();

const darkHeader=() => scrollY+headH/2>=bio.offsetTop && scrollY+headH/2<priceSection.offsetTop;
function renderChapters(){
 header.classList.toggle('dark-section',darkHeader());
 if(scrollY+H<aboutY)return;
 const reduced=motion.matches;
 if(!folio.classList.contains('index')){
  for(const scene of scenes){
   const {height,top,bottom}=scene.getBoundingClientRect();
   if(top>H||bottom<0)continue;
   const t=reduced?.5:clamp((H-top)/(H+height));
   if(scene===garden&&!heldGarden&&!reduced){
    split.value=6+88*step(.22,.75,t);
    compareGarden();
   }
   const reveal=reduced?1:step(0,.35,t);
   scene.style.setProperty('--lift',(t-.5)*13);
   scene.style.clipPath='inset(0 0 '+(1-reveal)*29+'% 0)';
  }
 }
 const b=bio.getBoundingClientRect();
 if(b.top<H&&b.bottom>0){
  const rise=reduced?0:1-step(0,.92,(H-b.top)/H);
  album.style.setProperty('--rise',rise);
 }
 const price=priceSection.getBoundingClientRect();
 if(price.top<H&&price.bottom>0&&typeof renderRoll==='function')renderRoll(reduced?.5:clamp((H-price.top)/(H+price.height)));
 const box=slate.getBoundingClientRect();
 if(box.top<H){
  const t=reduced?1:step(0,1.06,(H-box.top)/box.height);
  board.style.setProperty('--open',1-t);
 }
}
new ResizeObserver(measure).observe($('.rates'));
measure();

// Keep section links shared before the homepage redesign working.
function followPortfolioAnchor(){
 const target=new Map([
  ['#works','#details'],['#services','#price'],['#calculator','#price'],
  ['#seo','#price'],['#process','#about'],['#approach','#about'],['#concepts','#details']
 ]).get(location.hash);
 if(target)document.querySelector(target).scrollIntoView();
}
addEventListener('hashchange',followPortfolioAnchor);
addEventListener('load',followPortfolioAnchor);
