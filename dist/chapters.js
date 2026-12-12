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
 screens.replaceChildren(next);
 $('.g-copy strong').textContent=captions[galleryProject][slide];
 $('.g-copy p').textContent=notes[galleryProject][slide];
 $('.g-bottom span').textContent=number(slide)+' / '+number(urls.length-1);
 if(!motion.matches)next.animate([{opacity:0,transform:'translateX('+dir*5+'%) scale(.96)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
}
function openGallery(i){
 galleryProject=i;
 $('#gallery-title').textContent=projects[i].name;
 $('.g-top span').textContent=projects[i].type;
 $('#gallery a').href=projects[i].url;
 gallery.showModal();
 showScreen(0);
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
split.oninput=compareGarden;
compareGarden();

const plans=all('.rates details');
plans.forEach((plan,i)=>plan.ontoggle=()=>{
 if(plan.open){
  plans.forEach(p=>{if(p!==plan)p.open=false});
  if(!motion.matches)plan.querySelector('div').animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:380});
  if(typeof setRoll==='function')setRoll(i);
 }
 measure();
});

// A second pass over the exposed frames, with a shallower arc for the closing strip.
const credits=$('.credits'), endMesh=new Float32Array(mesh.length);
let drawEnd, endFocus=null, endOffset=0;
const endState={light:0};
const creditAt=e=>drawEnd?frameAt(e,endMesh,credits.getBoundingClientRect()):null;
function lightCredit(n){
 if(n===endFocus)return;
 endFocus=n;
 credits.style.cursor=n===null?'':'zoom-in';
 gsap.fromTo(endState,{light:0},{light:n===null?0:1,duration:motion.matches?0:.32,overwrite:true,
  onUpdate:()=>renderCredits(scrollY+H-footerY)});
}
credits.onpointermove=e=>{if(e.pointerType==='mouse')lightCredit(creditAt(e))};
credits.onpointerleave=()=>lightCredit(null);
credits.onclick=e=>{
 const n=creditAt(e);
 if(n!==null)openGallery(wrap(n));
};
function advanceCredits(){
 if(motion.matches||!drawEnd||endFocus!==null||scrollY+H<footerY||document.hidden||gallery.open)return;
 endOffset=(endOffset+.0018)%4;
 renderCredits(scrollY+H-footerY);
}
setInterval(advanceCredits,1000/30);
credits.addEventListener('webglcontextlost',e=>e.preventDefault());
credits.addEventListener('webglcontextrestored',()=>{drawEnd=null;request()});
function renderCredits(y){
 if(!drawStrip)return;
 const w=credits.clientWidth,h=credits.clientHeight;
 const d=Math.min(devicePixelRatio,2,2560/w);
 if(credits.width!==Math.round(w*d)||credits.height!==Math.round(h*d)){
  credits.width=Math.round(w*d);credits.height=Math.round(h*d);
 }
 if(!drawEnd)drawEnd=renderer(credits);
 const phase=motion.matches?0:y/H;
 const height=h*.62;
 let distance=.46+phase*1.35+endOffset;
 for(let j=0;j<=slices;j++){
  const t=(j/slices-.5)*1.24;
  const angle=t*5.7+phase*1.7;
  const depth=Math.cos(angle);
  const amplitude=height*(1+.11*depth);
  const center=.5+.129*Math.sin(angle)-.10*t;
  for(let k=0;k<2;k++){
   const off=j*12+k*6;
   endMesh[off]=2*t+(k-.5)*.24*depth*height/w;
   endMesh[off+1]=1-2*(center+(k-.5)*amplitude/h);
   endMesh[off+2]=distance;
   endMesh[off+3]=k;
   endMesh[off+4]=.87+.13*depth;
   endMesh[off+5]=.025+.16*Math.exp(-((depth-.56)**2)*25);
  }
  distance+=1.24*w/slices*680/(amplitude*1024);
 }
 drawEnd(endMesh,endFocus,endState.light);
}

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
 if(scrollY+H>=footerY)renderCredits(scrollY+H-footerY);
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
