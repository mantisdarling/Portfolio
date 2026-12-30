export function mountFire(heading) {
const label=heading.querySelector('span');
const bio=heading.tagName==='P';
const sweep=bio?4.8:1.72;
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
if(!ctx)return;

const originalPosition=heading.style.position;
heading.style.position='relative';
canvas.setAttribute('aria-hidden','true');
canvas.style.cssText='position:absolute;pointer-events:none;z-index:1;max-width:none;display:none';
heading.append(canvas);
let disposed=false;
const ink=document.createElement('canvas'), pen=ink.getContext('2d',{willReadFrequently:true});
const fire=document.createElement('canvas'), flame=fire.getContext('2d');
const {min,max,sin,cos,exp,random,floor,ceil,abs}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
let w,h,s,d,fw,fh,k,field,next,pixels,source,letters,points=[],dust=[],lines=[];
let drift,lift;
let start=-Infinity,last=0,end=0,frame=0,previous=null;
const ramp=[[240,61,5,0],[248,55,8,36],[230,41,1,155],[252,63,0,224],[255,127,5,250],[255,199,33,255],[255,244,156,255],[255,255,236,255]];
const lut=Array.from({length:256},(_,i)=>{
  const p=i/256*7,j=floor(p);
  return ramp[j].map((v,c)=>v+(ramp[j+1][c]-v)*(p-j));
});
function layout(){
  const box=heading.getBoundingClientRect(),style=getComputedStyle(heading);
  s=parseFloat(style.fontSize);
  const pad=16,above=Math.ceil(s*3.6);
  w=ceil(box.width)+pad*2;
  h=ceil(box.height)+above+4;
  d=min(2.5,max(1.75,devicePixelRatio));
  canvas.width=ink.width=Math.round(w*d);canvas.height=ink.height=Math.round(h*d);
  Object.assign(canvas.style,{height:h+'px',width:w+'px',left:-pad+'px',top:-above+'px'});
  ctx.setTransform(d,0,0,d,0,0);pen.setTransform(d,0,0,d,0,0);
  pen.font=style.fontWeight+' '+s+'px '+style.fontFamily;
  pen.letterSpacing=style.letterSpacing;
  pen.fillStyle=style.color;pen.textBaseline='alphabetic';
  const range=document.createRange(),node=label.firstChild;
  const phrase=node.textContent;
  lines=[];
  for(let i=0;i<phrase.length;i++){
    range.setStart(node,i);range.setEnd(node,i+1);
    const r=range.getBoundingClientRect();
    if(!r.width)continue;
    const center=(r.y-box.y)+r.height/2+above;
    if(!lines.length||abs(lines.at(-1).center-center)>s*.5)
      lines.push({x:pad+r.x-box.x,y:center+s*.36,center,text:'',offset:i});
    lines.at(-1).text+=phrase[i];
  }
  for(const l of lines){
    l.width=pen.measureText(l.text).width;
    pen.fillText(l.text,l.x,l.y);
  }
  if(!lines.length)return;
  // Sample the type itself so every returning ember has a fixed home.
  const left=floor(min(...lines.map(l=>l.x))*d)-1,top=floor((lines[0].y-s)*d);
  const width=ink.width-left*2,height=ceil((lines.at(-1).y+s*.28)*d)-top;
  letters=pen.getImageData(left,top,width,height);source=letters.data.slice();
  k=min(1.25,860/w,300/h);fw=fire.width=ceil(w*k);fh=fire.height=ceil(h*k);
  field=new Float32Array(fw*fh);next=field.slice();pixels=flame.createImageData(fw,fh);
  drift=new Float32Array(fw);lift=new Float32Array(fw);
  points=[];dust=[];
  for(let i=0;i<source.length;i+=4){
    if(!source[i+3])continue;
    const x=(left+(i/4)%width)/d,y=(top+floor(i/4/width))/d;
    const l=lines.find(l=>y<l.center+s*.6)||lines.at(-1);
    const progress=(l.offset+l.text.length*(x-l.x)/l.width)/phrase.length;
    const rough=.046*sin(x*.19+y*.15)+.034*sin(y*.28-x*.11)+random()*.04;
    const point={x,y,i,delay:progress*sweep+rough,hit:-Infinity,dir:1,cell:floor(y*k)*fw+floor(x*k)};
    points.push(point);
    if(random()<min(.26,4800/(w*s*d*d)) && source[i+3]>150){
      point.seed=random()*6.28;
      point.range=(.42+random()**2*2.25)*max(bio?18:32,s);
      point.r=.45+random()**3*1.5;
      dust.push(point);
    }
  }
  letters.left=left;letters.top=top;
  previous=null;
  drawStill();
}
function drawStill(){
  ctx.clearRect(0,0,w,h);ctx.drawImage(ink,0,0,w,h);
}
function wake(){
  if(!frame)frame=requestAnimationFrame(draw);
}
function replay(){
  start=performance.now()/1000+.18;end=start+sweep+1.76;
  field.fill(0);next.fill(0);
  for(const p of points)p.hit=-Infinity;
  wake();
}
function stroke(e){
  const box=heading.getBoundingClientRect(),x=e.clientX-box.left-parseFloat(canvas.style.left),y=e.clientY-box.top-parseFloat(canvas.style.top);
  const now=performance.now()/1000;
  const a=previous&&now-previous.time<.13?previous:{x,y};
  previous={x,y,time:now};
  const dx=x-a.x,dy=y-a.y,len=dx*dx+dy*dy||1,r=max(bio?13:24,s*.57);
  let hit=false;
  for(const p of points){
    if(p.x<min(x,a.x)-r||p.x>max(x,a.x)+r)continue;
    const u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len);
    if((p.x-a.x-u*dx)**2+(p.y-a.y-u*dy)**2>r*r)continue;
    if(now-p.hit>.17){p.hit=now;p.dir=dx<0?-1:1;hit=true}
  }
  if(hit){end=max(end,now+1.62);wake()}
}
// Advect heat up through two scales of turbulent flow, cooling at the edges.
function rise(t,dt){
  const speed=max(bio?44:70,s*1.9)*k*dt;
  const decay=exp(-dt*3.25),rgba=pixels.data;
  for(let x=0;x<fw;x++){
    drift[x]=.3*sin(x*.065+t*5)+.24*sin(x*.17-t*7);
    lift[x]=speed*(1.18+.36*sin(x*.09+t*4)+.24*sin(x*.24-t*7));
  }
  for(let y=1;y<fh-1;y++){
    const gust=sin(y*.083+t*4)*.55+cos(y*.17+t*9)*.19;
    for(let x=1;x<fw-1;x++){
      const i=x+y*fw,u=x-speed*(gust+drift[x]),v=y+lift[x];
      if(u<1||u>=fw-1||v>=fh-1){next[i]=0;rgba[4*i+3]=0;continue}
      const a=floor(u),b=floor(v),j=a+b*fw,f=u-a,g=v-b;
      const heat=((field[j]*(1-f)+field[j+1]*f)*(1-g)+(field[j+fw]*(1-f)+field[j+fw+1]*f)*g);
      const value=next[i]=max(0,heat*decay-dt*.28);
      const pos=i*4;
      if(value<.034){rgba[pos+3]=0;continue}
      const color=lut[min(255,floor(value*245))];
      rgba[pos]=color[0];rgba[pos+1]=color[1];rgba[pos+2]=color[2];rgba[pos+3]=color[3];
    }
  }
  [field,next]=[next,field];
  flame.putImageData(pixels,0,0);
}
function draw(ms){
  frame=0;
  const now=ms/1000,dt=min(.042,max(.005,now-last)),t=now-start;
  last=now;
  if(now>end){
    // Restore a clean frame even when a hidden tab skipped the return animation.
    letters.data.set(source);
    pen.putImageData(letters,letters.left,letters.top);
    canvas.style.display='none';label.style.opacity='';
    field.fill(0);next.fill(0);return;
  }
  const data=letters.data;
  for(const p of points){
    const age=min(t-p.delay,now-p.hit);
    const i=p.i;
    if(age<0||age>1.22){
      data[i]=data[i+1]=22;data[i+2]=21;data[i+3]=source[i+3];continue;
    }
    const hot=ease(age/.115)*(1-ease((age-.23)/.25));
    const dispersed=ease((age-.065)/.24)*(1-ease((age-.56)/.64));
    const glow=hot+.64*dispersed;
    data[i]=22+glow*260;data[i+1]=22+hot*90;data[i+2]=21-14*hot;
    data[i+3]=source[i+3]*(1-.86*dispersed);
    if(hot>.03)field[p.cell]=max(field[p.cell],hot*(.66+random()*.52));
  }
  canvas.style.display='block';
  label.style.opacity='0';
  rise(now,dt);
  pen.putImageData(letters,letters.left,letters.top);
  drawStill();
  ctx.drawImage(fire,0,0,w,h);
  for(const p of dust){
    const age=min(t-p.delay,now-p.hit);
    if(age<=0||age>1.21)continue;
    const q=age/1.21,flight=sin(Math.PI*q)**1.35,seed=p.seed;
    const dir=now-p.hit<t-p.delay?p.dir:1;
    const x=p.x+flight*p.range*(dir*.33+.31*cos(seed+q*4)+.09*sin(q*12+seed));
    const y=p.y-flight*p.range*(.64+.3*sin(seed+q*2)) +flight*6*sin(seed+q*9);
    const r=p.r*(.65+.45*sin(seed+q*16)**2);
    ctx.globalAlpha=min(1,flight*3)*(.72+.27*cos(seed+q*17));
    ctx.fillStyle=q>.77?'#3b211a':seed<2?'#ffac09':seed<4?'#fa4706':'#a02a0c';
    ctx.beginPath();ctx.ellipse(x,y,r*.62,r*(1+flight),seed+q*3,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  wake();
}
const observer=new ResizeObserver(layout);
const leave=()=>{previous=null};
document.fonts.ready.then(()=>{
  if(disposed)return;
  layout();
  observer.observe(heading);
  heading.addEventListener('pointermove',stroke);
  heading.addEventListener('pointerdown',stroke);
  heading.addEventListener('pointerleave',leave);
  heading.addEventListener('click',replay);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)replay();
});
return ()=>{
  disposed=true;
  observer.disconnect();
  cancelAnimationFrame(frame);
  heading.removeEventListener('pointermove',stroke);
  heading.removeEventListener('pointerdown',stroke);
  heading.removeEventListener('pointerleave',leave);
  heading.removeEventListener('click',replay);
  canvas.remove();
  heading.style.position=originalPosition;
  label.style.opacity='';
};
}
