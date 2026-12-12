'use strict';
// A 35 mm cartridge. The paper label wraps once around the shell.
// Profile rings run from the bottom rim to the recessed top of the spindle.
const spool=$('.spool'), rollCanvas=spool.querySelector('canvas');
let paintRoll,rollProgress=.5,rollType=0;
const gesture={turn:0,tilt:0,spin:0};
function createRoll(){
 const gl=rollCanvas.getContext('webgl',{alpha:true,antialias:true});
 if(!gl){
  let current;
  return (t,i)=>{
   if(current===i)return;
   current=i;
   rollCanvas.style.background='center / contain no-repeat url(assets/details/roll-'+i+'.webp)';
  };
 }
 const program=gl.createProgram();
 function attach(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 attach(gl.VERTEX_SHADER,`
  attribute vec3 pos,normal,uv;
  uniform vec3 angle;
  varying vec3 v,n,t;
  mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  vec3 turn(vec3 p){
   p.xz=rotate(angle.y)*p.xz;
   p.yz=rotate(angle.x)*p.yz;
   p.xy=rotate(angle.z)*p.xy;
   return p;
  }
  void main(){
   v=turn(pos)+vec3(.29,0.,0.); n=turn(normal); t=uv;
   gl_Position=vec4(v.xy/vec2(2.62,2.18),-.16*v.z,1.-.068*v.z);
  }`);
 attach(gl.FRAGMENT_SHADER,`
  precision highp float;
  varying vec3 v,n,t;
  uniform sampler2D label;
  void main(){
   vec3 N=normalize(n),V=normalize(vec3(0.,0.,14.7)-v);
   if(dot(N,V)<0.) N=-N;
   vec3 r=reflect(-V,N);
   float rim=pow(1.-max(0.,dot(N,V)),3.);
   float key=clamp(dot(N,normalize(vec3(-.72,.84,.72))),0.,1.);
   float soft=pow(max(0.,dot(r,normalize(vec3(-.8,.5,.5)))),6.);
   float strip=pow(max(0.,dot(normalize(r.xz),normalize(vec2(-.76,.66)))),22.);
   float glint=pow(max(0.,dot(normalize(r.xz),normalize(vec2(.93,-.37)))),38.);
   vec3 c=vec3(.032,.032,.029);
   float spec=.65;
   if(t.z>2.5){
    vec2 hole=abs(vec2(fract(t.x*7.)-.5,abs(t.y-.5)-.448));
    if(hole.x<.245&&hole.y<.024)discard;
    c=vec3(.13,.092,.068);
    if(t.y>.115&&t.y<.885)c*=.57;
    spec=.32;
   }else if(t.z>1.5){
    c=texture2D(label,t.xy).rgb;
    spec=.24;
   }else if(t.z>.5){c=vec3(.21,.21,.205);spec=1.;}
   float grain=fract(sin(dot(gl_FragCoord.xy,vec2(21.54,64.37)))*4375.32);
   vec3 color=c*(.6+.6*key)+spec*(.4*soft+.38*strip+.36*glint+.48*rim)+.026*(grain-.5);
   gl_FragColor=vec4(color,1.);
  }`);
 gl.linkProgram(program);gl.useProgram(program);
 gl.enable(gl.DEPTH_TEST);
 const vertices=[];
 function surface(steps,at){
  for(let i=0;i<steps;i++){
   const a=at(i/steps,0),b=at((i+1)/steps,0),c=at(i/steps,1),d=at((i+1)/steps,1);
   vertices.push(...a,...b,...c,...c,...b,...d);
  }
 }
 const profile=[
  [0,-1.47],[.35,-1.47],[.36,-1.51],[.48,-1.51],[.5,-1.47],
  [.94,-1.47],[.98,-1.51],[1.035,-1.51,1],[1.065,-1.48],[1.065,-1.39],
  [1.035,-1.36],[1,-1.36,2],[1,1.36],[1.035,1.36],[1.068,1.39],
  [1.068,1.48,1],[1.038,1.51],[.985,1.51],[.956,1.47],[.55,1.47],
  [.5,1.51],[.415,1.51],[.415,1.56],[.393,1.56],[.393,1.74],[.37,1.77],
  [.27,1.77],[.246,1.74],[.246,1.48],[0,1.48]
 ];
 profile.slice(0,-1).forEach(([r,y,material=0],i)=>{
  const [radius,end]=profile[i+1];
  surface(112,(u,k)=>{
   const a=2*Math.PI*(u-.5),s=Math.sin(a),c=Math.cos(a),rad=k?radius:r;
   return [s*rad,k?end:y,c*rad,s*(end-y),r-radius,c*(end-y),u,1-k,material];
  });
 });
 // The exposed leader curves away from the back of the roll.
 surface(64,(u,k)=>{
  const a=u*Math.PI;
  const edge=(1-Math.cos(Math.PI*clamp((u-.56)/.3)))*.57;
  return [-.68-u*1.76,k?1.26:-1.26+edge,-.63-.43*Math.sin(a),-1.35*Math.cos(a),0,1.76,u,k?1:edge/2.52,3];
 });
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(const [i,name] of ['pos','normal','uv'].entries()){
  const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);
 }
 const angle=gl.getUniformLocation(program,'angle');
 const texture=document.createElement('canvas');
 texture.width=2048;texture.height=1024;
 const pen=texture.getContext('2d');
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 let type=-1;
 function printLabel(i){
  const ink='#11110f',paper='#f7f3e5',color=['#ff5518','#96c0ea','#fed048'][i];
  pen.fillStyle=ink;pen.fillRect(0,0,2048,1024);
  pen.fillStyle=color;pen.fillRect(10,38,2028,948);
  function print(text,x,y,w,font,fill=ink){
   pen.save();pen.font=font;pen.fillStyle=fill;pen.translate(x,y);
   pen.scale(w/pen.measureText(text).width,1);pen.fillText(text,0,0);pen.restore();
  }
  print('KIRIW',698,410,652,'1000 354px Arial');
  pen.fillStyle=ink;pen.fillRect(10,460,2028,162);
  print('WEB  /  DESIGN',743,560,365,'bold 63px monospace',paper);
  print('35MM',1180,560,136,'bold 55px monospace',paper);
  print(number(i),1010,900,296,'bold 306px Arial');
  print('PROCESS   C-41',747,743,202,'bold 39px monospace');
  for(let j=0;j<48;j++)pen.fillRect(749+4.4*j,777,1+j%4,116);
  for(let j=0;j<15;j++)pen.fillRect(1450,85+j*58,j%3===0?215:146,25);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.generateMipmap(gl.TEXTURE_2D);
 }
 return (t,i)=>{
  if(i!==type){printLabel(i);type=i}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(angle,.31+gesture.tilt,.09+(t-.5)*1.44+gesture.turn+gesture.spin,-.31+.46*(t-.5));
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/9);
 };
}
function renderRoll(t){
 rollProgress=t;
 if(paintRoll===undefined)paintRoll=createRoll()||null;
 paintRoll?.(t,rollType);
}
function setRoll(i){
 if(rollType===i)return;
 rollType=i;
 if(!paintRoll||motion.matches){request();return}
 gsap.fromTo(gesture,{spin:-Math.PI*2},{spin:0,duration:.85,ease:'power3.inOut',overwrite:'auto',onUpdate:()=>renderRoll(rollProgress)});
}
function pointRoll(turn,tilt){
 if(!motion.matches)gsap.to(gesture,{turn,tilt,duration:.65,ease:'power3.out',overwrite:'auto',onUpdate:()=>renderRoll(rollProgress)});
}
spool.onpointermove=e=>{
 if(e.pointerType!=='mouse')return;
 const box=spool.getBoundingClientRect();
 pointRoll((.5-(e.clientX-box.left)/box.width)*1.6,((e.clientY-box.top)/box.height-.5)*.64);
};
spool.onpointerleave=()=>pointRoll(0,0);
rollCanvas.addEventListener('webglcontextlost',e=>e.preventDefault());
rollCanvas.addEventListener('webglcontextrestored',()=>{paintRoll=undefined;request()});
request();
