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
 if(plan.open)e.preventDefault();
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
$('.invitation .pill').onpointerenter=clap;
const bio=$('#about'), portraitImage=$('#about img'), priceSection=$('#price');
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
  const progress=reduced?.5:clamp((H-b.top)/(H+b.height));
  const y=Math.min(headH,Math.max(0,headH-b.top));
  portraitImage.style.transform='translateY('+y+'px) scale('+(2.36-.4*progress)+')';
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
