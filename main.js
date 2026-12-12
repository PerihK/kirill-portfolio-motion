'use strict';
const $ = s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const isFilm=typeof renderFilm==='function';
const caseBackdrop=isFilm ? filmBackdrop : typeof orbitBackdrop==='function' ? orbitBackdrop : null;
const projects=[
 {name:'Травень', type:'Авторский концепт', url:'https://perihk.github.io/traven-cinema-2/', text:'Сайт ландшафтного бюро на Урале. Прокрутите страницу, чтобы увидеть один и тот же сад зимой и летом.'},
 {name:'LSBus',type:'Клиентский сайт',url:'https://lsbus.spb.ru/', text:'Автобусы с водителем в Петербурге. Собрал каталог с фильтром по вместимости и форму, в которой сразу видны маршрут, дата и время поездки.'},
 {name:'VIP-АвтоАренда',type:'Клиентский сайт',url:'https://vip-autoarenda.ru/',text:'Аренда автомобилей с водителем. Перенёс сайт с Joomla на MODX и сделал новый дизайн. Владелец сам обновляет автопарк, тарифы и новости.'},
 {name:'Мерс-СПб',type:'Клиентский сайт',url:'https://merc-spb.ru/',text:'Второй проект для владельца VIP-АвтоАренды. Разработал отдельный стиль для парка Mercedes и перенёс каталог на MODX.'}
];
const stage=$('.stage'), rig=$('.rig'), model=$('.kr-model'), panel=$('.case'),list=$('.project-list'), intro=$('.intro'),header=$('header'),hit=$('.device-hit');
const shots=all('.kr-glass img'), picks=all('.project-list button'),seasons=all('.seasons button'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let project=0,season=isFilm?'winter':'summer',W,H,compact,land,range,aboutY,footerY,headH,deviceSize,wordW,wordH;
const pose={x:0,y:0,swing:0};
let frame=0,ready=false,travel;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const step=(a,b,t)=>ease(clamp((t-a)/(b-a)));
const mix=(a,b,t)=>a+(b-a)*t;
const px=x=>x+'px';
const number=i=>String(i+1).padStart(2,'0');
const layers={sky:$('.hills'),back:$('.atmos'),person:$('.portrait'),word:$('h1'),light:$('.kr-shine'),deck:$('.kr-deck')};
const rows=['             ',' 1234567890-+ ',' QWERTYUIOP  ',' ASDFGHJKL   ',' ZXCVBNM    ','         '];
if($('.kr-keys'))rows.forEach((s,j)=>{
 const row=document.createElement('div');
 Array.from(s).forEach((ch,k)=>{
   const key=document.createElement('i');
   key.textContent=ch;
   if(j===5 && k===4)key.style.flexGrow=5;
   if(j>0 && j<5 && (k===s.length-1||k===0))key.style.flexGrow=1.6;
   row.append(key);
 });
 $('.kr-keys').append(row);
});

const contact=$('.contact');
let rest;
function positionOnPalm(){
 // Coordinates are normalized to the square, transparent portrait.
 const side=compact?Math.min(W*1.14,H*.95):Math.min(W*.68,H*1.12);
 const faceX=compact?Math.min(.435*W,.716*W-.395*side):W*.465;
 const hairline=compact?Math.max(.235*H,.386*H-.228*W):H*(land?.195:.205);
 const top=Math.max(hairline-side*.09,compact?0:H-side+7);
 const left=faceX-side*.35;
 Object.assign(layers.person.style,{width:px(side),height:px(side),left:px(left+side/2),top:px(top)});
 const width=Math.min(side*.35,W*(compact?.36:.248));
 const scale=width/deviceSize;
 // Project the centre of the base's leading edge once per layout change.
 // Pin this point to the hand, even as the CSS perspective varies.
 rig.style.transform='none';
 model.style.transform='rotateZ(-6deg) rotateY(-23deg) rotateX(-15deg) scale3d('+[scale,scale,scale]+')';
 layers.deck.style.transform='rotateX(98deg)';
 const anchor=contact.getBoundingClientRect(),box=rig.getBoundingClientRect();
 rest={width,x:left+side*.74-width*.076-(anchor.left-box.left-deviceSize/2),
       y:top+side*.592-(anchor.top-box.top-deviceSize*.3125)};
}
function measure(){
 W=stage.clientWidth; H=stage.clientHeight; headH=header.offsetHeight;
 land=H<=530&&W>H;
 compact=!land&&(W/H<=7/6||W<=810);
 range=$('#work').offsetTop;
 aboutY=($('#details')||$('#about')).offsetTop;
 footerY=$('footer').offsetTop;
 deviceSize=compact?Math.min(W*.87,H*(H<=700?.47:.54)):Math.min(W*(land?.4:.52),H*.925);
 if(typeof renderTurn==="function")deviceSize=Math.min(deviceSize,compact?Math.min(W*.827,H*(H<=700?.417:.476)):Math.min(W*(land?.39:.508),H*.866));
 rig.style.width=px(deviceSize);
 if(contact)positionOnPalm();
 wordW=W*(compact?.943:.937)/layers.word.offsetWidth;
 wordH=Math.min(H*(compact?.28:.439),W*.249)/layers.word.offsetHeight;
 render();
}
function request(){if(!frame)frame=requestAnimationFrame(render)}
function render(){
 frame=0;
 const sy=window.scrollY;
 const inLight=sy+headH*.5>=aboutY&&sy+headH*.5<footerY;
 header.classList.toggle('paper',inLight);
 header.classList.toggle('black',sy+headH*.5>=footerY);
 const raw=clamp(sy/range), p=motion.matches?Number(raw>.42):raw;
 const move=step(0,.94,p), close=step(.36,.79,p), fade=step(.03,.46,p), reveal=step(.67,.97,p);
 const active=p >= (isFilm ? .96 : typeof renderOrbit==="function" ? .938 : .84);
 if(ready!==active){
  ready=active;
  stage.classList.toggle('ready',ready);
  panel.inert=list.inert=!ready;
  intro.inert=ready;
  updateLabels();
 }
 if(isFilm)return renderFilm(p);
 if(typeof renderOrbit==="function")return renderOrbit(p);
 if(typeof renderTurn==="function")return renderTurn(p);
 const inv=1-move,dx=pose.x*inv,dy=pose.y*inv;
 layers.back.style.opacity=step(.21,.85,p);
 layers.sky.style.transform='translate('+px(-dx*7)+','+px(-dy*4)+') scale('+(1+.15*move)+')';
 layers.person.style.transform='translate3d(calc(-50% + '+px(dx*7-move*W*.48)+'),'+px(dy*4+move*H*.3)+',0) scale('+(1+move*.3)+')';
 layers.person.style.opacity=1-step(.115,.47,p);
 layers.word.style.transform='translate3d(calc(-50% + '+px(-dx*4)+'),'+px(-move*H*.6)+',0) scale('+wordW+','+wordH+')';
 layers.word.style.opacity=1-fade;
 intro.style.opacity=1-fade;
 intro.style.transform='translateY('+px(-fade*32)+')';
 intro.style.pointerEvents=fade>.9?'none':'';
 panel.style.opacity=list.style.opacity=reveal;
 panel.style.translate=px((1-reveal)*-60)+' 0';
 const initialWidth=rest?rest.width:compact?Math.min(W*(W<=350?.313:.37),H*.272):Math.min(W*.237,H*.421);
 const startX=rest?rest.x/W:compact?.775:.832;
 const startY=rest?rest.y/H:compact?.681:land?.524:.598;
 const endX=compact?.5:land?.737:.68;
 const endY=compact?headH+deviceSize*.3125+(H<=700?7:H*.031):H*.489;
 const arch=Math.sin(Math.PI*move);
 const peak=step(.22,.62,p)*(1-step(.63,.98,p));
 const release=rest?step(0,.32,p):1;
 if(rest)layers.person.style.setProperty('--weight',1-step(0,.18,p));
 const cx=W*mix(startX,endX,move)-arch*W*(compact?.104:.09)*release-peak*W*(compact?.012:.106)+dx*(7-release);
 const cy=mix(startY*H,endY,move)-arch*H*(compact?.064:.093)+dy*(4+release*2)-(rest?H*.07*step(0,.26,p)*(1-move):0);
 const swing=pose.swing*release;
 const size=mix(initialWidth,deviceSize,move)*(1+peak*(compact?-.025:.152)-.06*Math.abs(swing));
 const scale=size/deviceSize;
 const tilt=1-close;
 rig.style.transform='translate3d('+px(cx-deviceSize/2)+','+px(cy-deviceSize*.3125)+',0)';
 model.style.willChange=p===1?'auto':'transform';
 const roll=((rest?-6:-8)+arch*14)*tilt+dx*2*release+swing*4;
 const yaw=((rest?-23:-22)+arch*34)*tilt+dx*5*release+swing*25;
 model.style.transform=p===1&&swing===0?'none':'rotateZ('+roll+'deg) rotateY('+yaw+'deg) rotateX('+(-15*tilt-dy*3*release)+'deg) scale3d('+scale+','+scale+','+scale+')';
 layers.deck.style.transform='rotateX('+(98-8*close)+'deg)';
 layers.deck.style.opacity=1-step(.54,.72,p);
 layers.deck.style.visibility=p>.73?'hidden':'visible';
 layers.light.style.opacity=.65*(1-close);
 hit.style.width=px(size*1.04); hit.style.height=px(size*mix(.89,.64,close));
 hit.style.transform='translate3d('+px(cx-size*.54)+','+px(cy-size*.34)+',0)';
 hit.style.top=hit.style.left='0';
}
function updateLabels(){
 hit.setAttribute('aria-label',(ready?'Увеличить экран проекта ':'Смотреть проект ')+projects[project].name);
 $('.peek').setAttribute('aria-label',hit.getAttribute('aria-label'));
}
function updateCase(i,animate=true){
 const old=project;
 project=(i+projects.length)%projects.length;
 if(isFilm){syncFilm(project,animate);request()}
 const next=projects[project];
 const dir=project===(old+1)%4?1:-1;
 $('.kind').textContent=next.type;
 $('.case h2').classList.toggle('long',project===2);
 $('.case h2').textContent=next.name;
 $('.case p').textContent=next.text;
 if(isFilm&&!project)describeGarden();
 $('.seasons').hidden=project!==0;
 $('.visit').href=next.url;
 $('.peek b').textContent=next.name;
 $('.count').firstChild.textContent=number(project)+' ';
 picks.forEach((el,j)=>el.setAttribute('aria-pressed',j===project));
 shots.forEach((el,j)=>{
   el.getAnimations().forEach(x=>x.cancel());
   el.style.zIndex=j===project?2:j===old?1:0;
   el.style.opacity=Number(j===project||j===old);
 });
 updateLabels();
 const bg=$('.atmos img');
 bg.src=caseBackdrop?caseBackdrop():project||season!=='summer'?shots[project].src:'assets/garden.webp';
 if(animate&&old!==project&&!motion.matches){
  if(isFilm){
   const panels=[$('.inserts img:nth-child('+project+')'),rig].filter(Boolean);
   if(project)panels.forEach((element,j)=>element.animate([
    {translate:(dir*28)+'% '+(j?'-12%':'18%'),opacity:0},{translate:'0 0',opacity:1}
   ],{duration:760,delay:j?0:100,fill:'backwards',easing:'cubic-bezier(.16,.76,.14,1)'}));
   gsap.fromTo('.case-copy',{opacity:0,y:18},{opacity:1,y:0,duration:.5,overwrite:true});
   gsap.fromTo(layers.back,{filter:'brightness(.5)'},{filter:'brightness(1)',duration:.6,overwrite:true});
   return;
  }
  const mask=dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
  shots[project].animate([{clipPath:mask,transform:'scale(1.09)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],{duration:760,easing:'cubic-bezier(.68,0,.16,1)'});
  gsap.killTweensOf(pose,'swing');
  gsap.timeline({onUpdate:request}).to(pose,{swing:dir*.62,duration:.32,ease:'power2.in'}).to(pose,{swing:0,duration:.54,ease:'power3.out'});
  gsap.fromTo('.case-copy',{opacity:0,y:12},{opacity:1,y:0,duration:.55,overwrite:true});
  gsap.fromTo(bg,{opacity:.43},{opacity:1,duration:.65,overwrite:true});
 }
}
function selectSeason(name){
 if(isFilm){setGardenSeason(name);return}
 season=name;
 const image=shots[0],source='assets/'+name+'.jpg';
 const temp=new Image();
 temp.onload=()=>{
   if(name!==season)return;
   image.src=source;
   if(project===0) $('.atmos img').src=caseBackdrop?caseBackdrop():source;
   if(!motion.matches)image.animate([{filter:'brightness(.52)',transform:'scale(1.035)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:680,easing:'ease-out'});
   seasons.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.name===name));
 };
 temp.src=source;
}
function stop(){if(travel)travel.kill()}
function menu(open){
 header.classList.toggle('open',open);
 $('.burger').setAttribute('aria-expanded',open);
}
function go(hash){
 stop(); menu(false);
 if(isFilm&&hash==='#work'&&scrollY===0)lockFilm();
 const y=hash==='#work'?range:Math.max(0,$(hash).offsetTop);
 if(motion.matches){scrollTo(0,y);return}
 const cursor={y:scrollY};
 const cinematic=(isFilm||typeof renderOrbit==="function") && hash==='#work' && scrollY<range;
 const duration=cinematic?Math.max(.5,(isFilm?1.55:4.35)*(1-scrollY/range)):hash==='#work'?(typeof renderTurn==='function'?2.15:1.55):1.04;
 travel=gsap.to(cursor,{y,duration,ease:cinematic?'none':hash==='#work'?'sine.inOut':'power2.inOut',onUpdate(){window.scrollTo(0,cursor.y)},onComplete:request});
}
let swipedAt=-Infinity;
function focusWork(){
 if(performance.now()-swipedAt<350)return;
 if(!ready){go('#work');return}
 if(isFilm&&typeof openGallery==='function'){
  const page=project===0?sequences[0].indexOf(season+'.jpg'):[0,1,2,0][project];
  openGallery(project,Math.max(0,page));
  return;
 }
 $('#viewer img').src=shots[project].src;
 $('#viewer img').alt=projects[project].name+' — главная страница';
 const modal=$('#viewer'),src=$('.kr-glass').getBoundingClientRect();
 modal.showModal();
 if(!motion.matches){
  const to=modal.getBoundingClientRect();
  const dx=src.left+src.width/2-to.left-to.width/2;
  const dy=src.top+src.height/2-to.top-to.height/2;
  modal.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+src.width/to.width+')'},{transform:'none'}],{duration:540,easing:'cubic-bezier(.21,.76,.14,1)'});
 }
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(a.hash)}));
$('.burger').onclick=()=>menu(!header.classList.contains('open'));
$('.peek').onclick=hit.onclick=focusWork;
$('.prev').onclick=()=>updateCase(project-1);
$('.next').onclick=()=>updateCase(project+1);
picks.forEach((b,i)=>b.onclick=()=>updateCase(i));
seasons.forEach(b=>b.onclick=()=>selectSeason(b.dataset.name));
let start=0;
hit.addEventListener('pointerdown',e=>{start=e.clientX});
hit.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'&&Math.abs(start-e.clientX)>40){swipedAt=performance.now();updateCase(project+Math.sign(start-e.clientX))}
});
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||ready||motion.matches)return;
 gsap.to(pose,{x:e.clientX/W*2-1,y:e.clientY/H*2-1,duration:.7,ease:'power2.out',overwrite:'auto',onUpdate:request});
});
addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if($('dialog[open]'))return;
 if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))stop();
 if(scrollY<=(isFilm?aboutY-H:range+20)&&['ArrowRight','ArrowLeft'].includes(e.key))updateCase(project+(e.key==='ArrowRight'?1:-1));
});
for(const event of ['wheel','touchstart','pointerdown'])addEventListener(event,stop,{passive:true});
addEventListener('scroll',request,{passive:true});
addEventListener('resize',measure);
motion.addEventListener('change',()=>{if(isFilm&&!project)describeGarden();measure()});
document.fonts.ready.then(measure);
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{
  const r=d.getBoundingClientRect();
  if(d.id==='viewer'||e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 };
});
$('.calc-open').onclick=()=>$('#calc').showModal();
function calculate(){
 const q=portfolioPricing.estimate({blocks:$('#blocks').value,design:$('#design').value,seo:$('#seo').checked,analytics:$('#analytics').checked});
 const money=v=>v.toLocaleString('ru-RU')+' ₽';
 $('#quantity').value=q.blocks;
 $('.total').textContent=money(q.total)+(q.seo?' + '+money(q.monthlySeo)+'/мес.':'');
 const draft='Кирилл, привет! Хочу обсудить лендинг. Блоков — '+q.blocks+', дизайн — '+q.design.label.toLowerCase()+'. '+(q.analytics?'С аналитикой. ':'')+(q.seo?'С SEO. ':'')+'Оценка на сайте — '+$('.total').textContent+'.';
 $('.draft').href='https://t.me/KiriwPerih?text='+encodeURIComponent(draft);
}
$('#calc form').oninput=calculate;
calculate();
updateCase(0,false);
measure();
