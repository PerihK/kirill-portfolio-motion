'use strict';
// Each exposure has a 16:9 picture and two perforated margins.
const reel=document.querySelector('.strip'),pull=document.querySelector('.pull');
const letters=[...document.querySelectorAll('h1 svg>path')];
const posters=[
 {src:'assets/set/winter-1920.webp',label:'TRAVEN'},
 {src:'assets/posters/lsbus.jpg',label:'LSBUS'},
 {src:'assets/posters/vip.webp',label:'VIP AUTOARENDA'},
 {src:'assets/posters/merc.webp',label:'MERC SPB'}
];
const transport=document.querySelector('.transport'),frameLink=document.querySelector('.frame-link');
const filmState={lead:1.55,offset:0,time:0,light:0},atlas=document.createElement('canvas');
let drawStrip,dragging,cellWidth=0,hover=null,lit=null,selected=0,locked=false,pausedUntil=0;
const wrap=n=>((n%4)+4)%4;
const nearest=(i,x)=>i+4*Math.round((x-i)/4);
const inserts=document.querySelector('.inserts'),thaw=document.querySelector('.thaw');
let manualSeason=false;
function describeGarden(){
 const copy=manualSeason||motion.matches
  ? 'Сайт ландшафтного бюро на Урале. Выберите сезон, чтобы рассмотреть сад в разное время года.'
  : projects[0].text;
 if($('.case p').textContent!==copy)$('.case p').textContent=copy;
}
function setGardenSeason(name){
 manualSeason=true;
 describeGarden();
 season=name;
 const scene=layers.back.firstElementChild;
 scene.src=filmBackdrop();
 thaw.style.opacity='0';
 seasons.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.name===name));
 if(!motion.matches)scene.animate([{filter:'brightness(.65)'},{filter:'brightness(1)'}],{duration:540});
}
function scrubGarden(fraction){
 const base=layers.back.firstElementChild;
 if(manualSeason&&scrollY<range*.68){
  manualSeason=false;
  base.src=posters[0].src;
  describeGarden();
 }
 if(manualSeason)return;
 // A soft travelling exposure keeps the cabin and the path registered.
 const stop=clamp(fraction);
 thaw.style.opacity=stop>0?'1':'0';
 thaw.style.maskImage=stop===1?'none':'linear-gradient(100deg,#000 '+(stop*112-12)+'%,transparent '+stop*112+'%)';
 const visible=stop>=.5?'summer':'winter';
 if(visible!==season){
  season=visible;
  seasons.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.name===season));
 }
}
function filmBackdrop(){
 return project?posters[project].src:'assets/set/'+(manualSeason?season:'winter')+'-1920.webp';
}
function syncFilm(i,animate){
 stage.dataset.frame=i;
 frameLink.firstElementChild.textContent=number(i);
 frameLink.lastElementChild.textContent=projects[i].name;
 frameLink.setAttribute('aria-label','Открыть проект «'+projects[i].name+'»');
 if(animate){
  const to=nearest(i,selected);
  if(scrollY>0){
   selected=to;
   filmState.offset=to;
  }else settle(to);
 }
}
function choose(n){
 selected=n;
 if(wrap(n)!==project)updateCase(wrap(n),false);
}
function freeze(){
 gsap.killTweensOf(filmState,'offset,lead');
 filmState.offset+=filmState.lead;
 filmState.lead=0;
 pausedUntil=performance.now()+6200;
}
function settle(n){
 freeze();choose(n);
 gsap.to(filmState,{offset:n,duration:motion.matches?0:.64,ease:'power3.out',onUpdate:request});
}
function lockFilm(){
 if(locked)return;
 locked=true;
 freeze();
 if(hover!==null)choose(hover);
 setHover(null);
}
function setHover(n){
 if(hover===n)return;
 hover=n;
 pull.classList.toggle('over',n!==null);
 gsap.killTweensOf(filmState,'light');
 if(n!==null){
  lit=n;
  filmState.light=0;
 }
 gsap.to(filmState,{light:n===null?0:1,duration:motion.matches?0:n===null?.2:.48,ease:'power2.out',onUpdate:request});
}
// The bottom third of the atlas holds a separate title layer for each frame.
function expose(images){
 const ctx=atlas.getContext('2d');
 atlas.width=2048;atlas.height=2048;
 images.forEach((img,i)=>{
  ctx.save();
  ctx.translate(i%2*1024,Math.floor(i/2)*680);
  ctx.fillStyle='#161512';ctx.fillRect(0,0,1024,680);
  const w=Math.min(img.width,img.height*16/9),h=w*9/16;
  ctx.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,8,56,1008,568);
  ctx.fillStyle='#ffae57';
  ctx.font='600 15px monospace';
  ctx.fillText('KIRIW   /   35 MM',54,49);
  ctx.fillText(posters[i].label,731,49);
  ctx.fillText('0'+(i+1)+'   ▶',54,642);
  ctx.fillText('0'+(i+1)+'A',558,642);
  for(let n=0;n<16;n++){
   for(const y of [6,649]){
    ctx.beginPath();ctx.roundRect(n*64+13,y,37,25,5);
    ctx.save();ctx.clip();ctx.clearRect(n*64+13,y,37,25);ctx.restore();
   }
  }
  ctx.restore();
  ctx.save();
  ctx.translate(i%2*1024,1360+Math.floor(i/2)*344);
  const shade=ctx.createLinearGradient(0,0,0,344);
  shade.addColorStop(0,'rgba(8,10,12,0)');shade.addColorStop(1,'rgba(5,9,14,.9)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,1024,344);
  ctx.fillStyle='#fff';ctx.font='550 28px Inter, Arial';
  ctx.fillText('0'+(i+1)+'   /   '+projects[i].type,56,180);
  ctx.font='600 83px Inter, Arial';ctx.fillText(projects[i].name,52,285,790);
  ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.beginPath();
  ctx.moveTo(897,278);ctx.lineTo(954,221);ctx.moveTo(897,221);ctx.lineTo(954,221);ctx.lineTo(954,278);ctx.stroke();
  ctx.restore();
 });
}
function renderer(target=reel){
 const gl=target.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)return flatRenderer(target);
 const prog=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 point;
 attribute vec4 info;
 varying vec4 v;
 void main(){gl_Position=vec4(point,0.,1.);v=info;}`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec4 v;
 uniform sampler2D frames;
 uniform vec2 highlight;
 uniform float edgeLift;
 void main(){
  float i=mod(floor(v.x),4.);
  vec2 cell=vec2(mod(i,2.),floor(i*.5));
  vec2 uv=vec2(fract(v.x),v.y);
  float light=abs(floor(v.x)-highlight.x)<.1?highlight.y:0.;
  float inside=step(.009,uv.x)*step(uv.x,.991)*step(.083,uv.y)*step(uv.y,.916);
  vec2 orig=uv;
  vec2 pivot=vec2(.5,.5);
  if(i==1.)pivot.x=.24;
  if(i==2.)pivot=vec2(.45,.22);
  if(i==3.)pivot.x=.78;
  uv=mix(uv,pivot,light*inside*.113);
  vec2 st=(cell+clamp(uv,vec2(.002,.003),vec2(.998,.997)))*vec2(.5,.33203125);
  vec4 c=texture2D(frames,st);
  // Avoid the mip level discontinuity at the wrap between negatives.
  if(uv.x<.006 || uv.x>.994)c=vec4(.0863,.0824,.0706,1.);
  float reflection=v.w*(.82+.18*cos(v.y*3.14));
  vec3 ink=c.rgb*v.z+c.a*reflection*vec3(.92,.97,1.);
  ink+=c.a*(1.-inside)*edgeLift;
  vec2 labelUV=vec2(orig.x,(orig.y*680.-280.-(1.-light)*48.)/344.);
  vec4 title=texture2D(frames,(vec2(0.,1360.)+(cell+clamp(labelUV,.004,.996))*vec2(1024.,344.))/2048.);
  float strength=light*inside;
  ink=ink*(1.-title.a*strength)+title.rgb*strength;
  gl_FragColor=vec4(ink,c.a);
 }`);
 gl.linkProgram(prog);gl.useProgram(prog);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(const [name,n,start] of [['point',2,0],['info',4,8]]){
  const a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a,n,gl.FLOAT,false,24,start);
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const highlight=gl.getUniformLocation(prog,'highlight');
 gl.uniform1f(gl.getUniformLocation(prog,'edgeLift'),target===reel?0:.115);
 return (data,focus=lit,light=filmState.light)=>{
  gl.uniform2f(highlight,focus===null?-100:focus,light);
  gl.viewport(0,0,target.width,target.height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,data.length/6);
 };
}
// Canvas fallback draws the same curved surface in thin strips.
function flatRenderer(target){
 const ctx=target.getContext('2d');
 return (data,focus=lit,light=filmState.light)=>{
  const w=target.width,h=target.height;
  ctx.resetTransform();ctx.clearRect(0,0,w,h);
  for(let j=0;j<data.length-12;j+=12){
   const u=data[j+2],idx=(Math.floor(u)%4+4)%4;
   const a=(data[j+12]-data[j])*w*.5,b=(data[j+1]-data[j+13])*h*.5;
   ctx.setTransform(a+.6,b,(data[j+6]-data[j])*w*.5,(data[j+1]-data[j+7])*h*.5,(data[j]+1)*w*.5,(1-data[j+1])*h*.5);
   const sx=(u-Math.floor(u))*1024;
   ctx.drawImage(atlas,idx%2*1024+sx,Math.floor(idx/2)*680,Math.min(1024-sx,(data[j+14]-u)*1024),680,0,0,1,1);
   if(Math.floor(u)===focus&&light>0){
    ctx.globalAlpha=light;
    ctx.drawImage(atlas,idx%2*1024+sx,1360+Math.floor(idx/2)*344,Math.min(1024-sx,(data[j+14]-u)*1024),344,0,280/680,1,344/680);
    ctx.globalAlpha=1;
   }
  }
 };
}
const slices=320,mesh=new Float32Array((slices+1)*12);
function filmSurface(p){
 const m=W<=600&&H>W;
 const still=motion.matches;
 const flat=m?step(.145,.435,p):step(.21,.56,p),bend=1-flat,run=step(0,m?.34:.39,p),roll=step(0,.36,p);
 const drift=still?0:Math.sin(filmState.time*.69);
 const phase=roll*[2.35,-1.67,1.34,-2.16][project]+pose.x*.26+drift*.105-filmState.lead*.32;
 const filmH=m?Math.min(H*.229,W*.53):Math.min(H*.328,W*.31);
 const height=mix(filmH,Math.max(H*680/568,W*680/1008)*1.018,step(.18,.69,p));
 const center=mix(m?.481:.577,.5,flat)+bend*(pose.y*.009+.005*drift);
 cellWidth=height*1024/680;
 const origin=.5+mix(filmState.offset+filmState.lead,selected,run);
 let len=0,previous;
 for(let j=0;j<=slices;j++){
  const t=(j/slices-.5)*2.65;
  const angle=t*3.35+phase;
  const z=Math.cos(angle-.32);
  const localH=height*(1+bend*(.18*z-.042));
  const wave=-.05*Math.sin(angle)-.027*t;
  const y=H*(center+bend*wave*(m?.74:1));
  const slant=bend*localH*(.155*Math.cos(angle)+.033);
  const x=(t+1)*W*.5;
  const distance=W*1.325/slices*Math.sqrt(1+bend*bend*.5*Math.sin(angle)**2)/localH*680/1024;
  if(j)len+=(previous+distance)/2;
  previous=distance;
  const shade=1-bend*.17*(1-z);
  const shine=bend*(.21*Math.exp(-Math.pow((Math.sin(angle)-.68)*5,2))+.04);
  const offset=j*12;
  for(let k=0;k<2;k++){
   const i=offset+k*6,s=k-.5;
   mesh[i]=(x+s*slant)*2/W-1;
   mesh[i+1]=1-(y+s*localH)*2/H;
   mesh[i+2]=len;mesh[i+3]=k;mesh[i+4]=shade;mesh[i+5]=shine;
  }
 }
 const shift=origin-mesh[slices*6+2];
 for(let i=2;i<mesh.length;i+=6)mesh[i]+=shift;
 const d=Math.min(devicePixelRatio,2,2560/W,2048/H);
 if(reel.width!==Math.round(W*d)||reel.height!==Math.round(H*d)){
  reel.width=Math.round(W*d);reel.height=Math.round(H*d);
 }
 drawStrip(mesh);
}
function renderFilm(p){
 if(typeof renderChapters==='function')renderChapters();
 if(scrollY>0)lockFilm();
 else if(locked&&!travel?.isActive()){
  locked=false;
  settle(selected);
 }
 transport.style.visibility=p>.23?'hidden':'visible';
 transport.style.opacity=1-step(.01,.19,p);
 const fade=step(.02,.24,p),inCase=step(.68,.977,p),info=step(.78,.97,p);
 header.classList.toggle('negative',p>.398&&scrollY<aboutY-headH*.5);
 stage.style.setProperty('--shadow',step(.365,.43,p)*(1-inCase*.6));
 layers.word.style.visibility=p>.45?'hidden':'visible';
 letters.forEach((el,i)=>el.style.transform='translateY('+(-245*step(.018*i,.29+.022*i,p))+'px)');
 intro.style.opacity=1-fade;
 intro.style.transform='translateY('+px(38*fade)+')';
 intro.style.visibility=fade===1?'hidden':'visible';
 pull.style.visibility=scrollY>0?'hidden':'visible';
 const curtain=drawStrip?step(.63,.704,p):step(.18,.64,p);
 if(drawStrip&&curtain<1)filmSurface(p);
 reel.style.visibility=curtain===1?'hidden':'visible';
 reel.style.opacity=1-curtain;
 layers.back.style.visibility=curtain>0?'visible':'hidden';
 layers.back.style.opacity=drawStrip?Number(curtain>0):curtain;
 layers.back.style.setProperty('--veil',inCase);
 const progress=motion.matches?0:step(0,.84,(scrollY-range)/H);
 if(!project)scrubGarden(progress);
 stage.style.setProperty('--settle',inCase);
 const shift=!project&&!compact?inCase:0;
 layers.back.style.setProperty('--pan',shift);
 layers.back.style.setProperty('--zoom',1.018+.25*shift+.046*progress);
 const scale=mix(Math.min(W*.96,H*1.45)/deviceSize,1,inCase);
 const cx=mix(W*.5,W*(compact?.5:land?.738:.68),inCase);
 const cy=mix(H*.5,compact?headH+deviceSize*.3125+(H<=700?7:H*.031):H*.489,inCase);
 const x=cx-deviceSize*scale/2,y=cy-deviceSize*.3125*scale;
 const approach=1-inCase;
 const tilt=[0,-14,0,10][project]*approach;
 const slide=[0,.14,0,-.11][project]*W*approach;
 const rise=project===2?H*.24*approach:0;
 const show=project&&p>.684;
 rig.style.visibility=inserts.style.visibility=show?'visible':'hidden';
 rig.style.opacity=step(.68,.807,p);
 inserts.style.opacity=step(.79,.98,p);
 rig.style.transform='translate3d('+px(x+slide)+','+px(y+rise)+',0) scale('+scale+') perspective(120vw) rotateY('+tilt+'deg)';
 inserts.style.width=px(deviceSize);
 inserts.style.transform='translate3d('+px(cx-deviceSize*.5)+','+px(cy-deviceSize*.3125)+',0)';
 stage.style.setProperty('--track',progress);
 Object.assign(hit.style,{visibility:ready?'visible':'hidden',left:px(x),top:px(y),width:px(deviceSize*scale),height:px(deviceSize*.625*scale)});
 for(const el of [panel,list,document.querySelector('.browse')]){
  el.style.visibility=info>0?'visible':'hidden';el.style.opacity=info;
 }
 panel.style.translate=px((1-info)*-30)+' 0';
}
// Pick a point in the two triangles of each visible mesh slice.
// Its interpolated U coordinate identifies the exact exposure, even on a bend.
function frameAt(event,meshData=mesh,rect={left:0,top:0,width:W,height:H}){
 const x=(event.clientX-rect.left)*2/rect.width-1,y=1-(event.clientY-rect.top)*2/rect.height;
 function triangle(a,b,c){
  const ax=meshData[a],ay=meshData[a+1];
  const bx=meshData[b]-ax,by=meshData[b+1]-ay,cx=meshData[c]-ax,cy=meshData[c+1]-ay;
  const det=bx*cy-cx*by;
  if(!det)return null;
  const u=((x-ax)*cy-(y-ay)*cx)/det,v=(bx*(y-ay)-by*(x-ax))/det;
  if(u<0||v<0||u+v>1)return null;
  return Math.floor((1-u-v)*meshData[a+2]+u*meshData[b+2]+v*meshData[c+2]);
 }
 for(let a=0;a<meshData.length-12;a+=12){
  const idx=triangle(a,a+6,a+12)??triangle(a+6,a+12,a+18);
  if(idx!==null)return idx;
 }
 return null;
}
function spin(){
 if(motion.matches||scrollY||document.hidden||dragging||locked||hover!==null)return;
 filmState.time+=.033;
 if(performance.now()>pausedUntil&&!transport.matches(':hover,:focus-within')&&!intro.matches(':hover,:focus-within')&&!gsap.isTweening(filmState)){
  filmState.offset+=.0032;
  choose(Math.round(filmState.offset));
 }
 request();
}
Promise.all([document.fonts.ready,...posters.map(async (poster,i)=>{
 const img=new Image();
 img.src=poster.src;
 try{await img.decode()}catch{img.src=shots[i].src;await img.decode()}
 return img;
})]).then(([, ...images])=>{
 expose(images);drawStrip=renderer();
 pausedUntil=performance.now()+4000;
 if(!motion.matches&&!locked&&!dragging){
  gsap.to(filmState,{lead:0,duration:1.6,ease:'power3.out',onUpdate:request});
 }else filmState.lead=0;
 setInterval(spin,1000/30);request();
});
reel.addEventListener('webglcontextlost',event=>event.preventDefault());
reel.addEventListener('webglcontextrestored',()=>{drawStrip=renderer();request()});
document.querySelector('.back-frame').onclick=()=>settle(selected-1);
document.querySelector('.forward-frame').onclick=()=>settle(selected+1);
pull.ondragstart=()=>false;
pull.addEventListener('pointerdown',e=>{
 if(e.button!==0||!cellWidth||dragging||locked)return;
 const target=frameAt(e);
 if(target===null)return;
 freeze();
 dragging={x:e.clientX,travel:0,target,origin:filmState.offset,id:e.pointerId};
 pull.setPointerCapture(e.pointerId);
});
pull.addEventListener('pointermove',e=>{
 if(locked)return;
 if(!dragging){
  if(e.pointerType==='mouse')setHover(frameAt(e));
  return;
 }
 if(e.pointerId!==dragging.id)return;
 dragging.travel=(dragging.x-e.clientX)/cellWidth;
 if(Math.abs(e.clientX-dragging.x)>6)dragging.moved=true;
 if(dragging.moved){
  setHover(null);
  pull.classList.add('drag');
  filmState.offset=dragging.origin+dragging.travel;
  choose(Math.round(filmState.offset));request();
 }
});
pull.onpointerleave=()=>setHover(null);
function release(e){
 if(!dragging||dragging.id!==e.pointerId)return;
 const {moved,target,travel:distance,origin}=dragging;
 dragging=null;
 pull.classList.remove('drag');
 setHover(null);
 if(locked)return;
 if(e.type==='pointerup'&&!moved){
  choose(target);go('#work');
 }else{
  let dest=Math.round(filmState.offset);
  if(Math.abs(distance)>.18&&dest===Math.round(origin))dest+=Math.sign(distance);
  settle(dest);
 }
}
pull.onpointerup=pull.onpointercancel=pull.onlostpointercapture=release;
