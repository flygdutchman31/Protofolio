// Independent pointer feedback. Only draw during a strike.
(() => {
 const fx=document.getElementById('slashes'),c=fx?.getContext('2d')
 if(!c||!window.PointerEvent)return
 const art=document.querySelector('.night .art'),hero=art?.closest('.night')
 const tile=document.createElement('canvas')
 tile.width=tile.height=256
 const tileCtx=tile.getContext('2d')
 function sample(x,y,r){
  if(!art?.naturalWidth||!tileCtx||r<=0)return null
  const b=art.getBoundingClientRect()
  if(!b.width||!b.height||y<b.top||y>b.bottom||y>hero.getBoundingClientRect().bottom)return null
  const [px,py]=getComputedStyle(art).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const scale=Math.max(b.width/art.naturalWidth,b.height/art.naturalHeight)
  tileCtx.clearRect(0,0,256,256)
  tileCtx.drawImage(art,(x-b.left-(b.width-art.naturalWidth*scale)*px-r)/scale,
   (y-b.top-(b.height-art.naturalHeight*scale)*py-r)/scale,2*r/scale,2*r/scale,0,0,256,256)
  return tile
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 const flare=document.createElement('canvas')
 flare.width=flare.height=128
 const g=flare.getContext('2d'),light=g.createRadialGradient(64,64,0,64,64,64)
 ;['#ffffff','#ded1ffcc','#b47cff68','#924bff25','#40117d00'].forEach((v,i)=>light.addColorStop([0,.055,.23,.55,1][i],v))
 g.fillStyle=light;g.fillRect(0,0,128,128)
 function glow(x,y,w,h,alpha){
  c.globalAlpha=alpha;c.drawImage(flare,x-w,y-h,w*2,h*2)
 }
 const low=matchMedia('(prefers-reduced-motion: reduce)'),rand=Math.random
 let strikes=[],start,frame=0,side=0,R=0,prevLeft=-1,prevTop=-1
 function reset(){
   cancelAnimationFrame(frame)
   frame=0;strikes=[];start=null
   fx.width=fx.height=1;side=0;fx.hidden=true;prevLeft=prevTop=-1
 }
 function run(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(t){
 frame=0
 strikes=strikes.filter(s=>t-s.t<800)
 if(!strikes.length){reset();return}
 const left=Math.max(0,Math.floor(Math.min(...strikes.map(s=>s.x))-R*1.42))
 const top=Math.max(0,Math.floor(Math.min(...strikes.map(s=>s.y))-R*1.42))
 const w=Math.min(innerWidth-left,Math.ceil(Math.max(...strikes.map(s=>s.x))-left+R*1.42))
 const h=Math.min(innerHeight-top,Math.ceil(Math.max(...strikes.map(s=>s.y))-top+R*1.42))
 const d=Math.min(devicePixelRatio,2,Math.sqrt(830000/(w*h)))
 if(side!==w||fx.style.height!==h+'px'){
  side=w;fx.width=Math.ceil(w*d);fx.height=Math.ceil(h*d)
  fx.style.width=w+'px';fx.style.height=h+'px'
 }
 if(left!==prevLeft||top!==prevTop){fx.style.transform='translate('+left+'px,'+top+'px)';prevLeft=left;prevTop=top}
 if(fx.hidden)fx.hidden=false
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 for(const s of strikes){
 const a=Math.max(0,t-s.t)
 c.save();c.translate(s.x-left,s.y-top)

 const r=R
 // A pinprick of light, then two staggered cuts.
 if(a<175){
  const pulse=Math.sin(Math.PI*a/175)
  c.save();c.globalCompositeOperation='lighter'
  glow(0,0,.21*r,.21*r,pulse)
  glow(0,0,.35*r,.024*r,pulse*.8)
  c.restore()
 }
 for(let j=0;j<2;j++){
  const age=a-(j?185:85)
  if(age<=0)continue
  const u=clamp(age/115),end=1-(1-u)**2
  const fade=clamp((age-155)/(j?460:485))
  const alpha=(1-fade)**2*(1+2*fade)
  if(!alpha)continue
  const len=r*(j?.81:1.15),angle=s.angle+(j?.65:-.46)
  const bend=r*(j?-.052:.071)
  const x=t=>len*(2*t-1),y=t=>bend*(2*t-1)**2
  const gap=Math.sin(Math.PI*clamp((a-260)/265))
  c.save();c.rotate(angle)
  if(s.tile&&gap>0){
   c.save()
   c.beginPath();c.moveTo(-len*.78,y(.11))
   c.quadraticCurveTo(0,-y(.11),len*.78,y(.89))
   c.quadraticCurveTo(0,-y(.11)-gap*r*.23,-len*.78,y(.11));c.clip()
   c.translate(r*.035*gap,-gap*r*.014);c.rotate(-angle)
   c.globalAlpha=.72*gap;c.drawImage(s.tile,-r,-r,2*r,2*r)
   c.restore()
  }
  const tail=fade*fade*.32,mid=(tail+end)/2
  const cy=2*y(mid)-.5*(y(tail)+y(end))
  function edge(width,color,power,offset=0){
   c.globalAlpha=alpha*power;c.fillStyle=color
   c.beginPath();c.moveTo(x(tail),y(tail)+offset)
   c.quadraticCurveTo(x(mid),cy-width+offset,x(end),y(end)+offset)
   c.quadraticCurveTo(x(mid),cy+width+offset,x(tail),y(tail)+offset);c.fill()
  }
  const weight=(j?.86:1)*Math.min(1.28,.62+r/220)
  edge(3.6*weight,'#020c25',.78,1.1)
  c.globalCompositeOperation='lighter'
  edge(10*weight,'#40117d',.16)
  edge(3.6*weight,'#924bff',.65)
  edge(1.38*weight,'#ffffff',.98)
  if(u<1)glow(x(end),y(end),r*.25,r*.078,Math.sin(Math.PI*u))
  c.restore()
 }
 c.restore()
 }
 run()
 }
 addEventListener('pointerdown',e=>{
  start=e.pointerType==="mouse"&&e.target.closest(".night")&&e.isPrimary&&e.button===0&&!low.matches&&!e.target.closest('a,button,dialog,input,textarea,select,[contenteditable]')?e:null
 },{passive:true})
 addEventListener('pointermove',e=>{
  if(start&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>10)start=null
 },{passive:true})
 addEventListener('pointercancel',()=>start=null)
 addEventListener('pointerup',e=>{
  if(!e.target.closest('a,button,dialog,input,textarea,select,[contenteditable]')&&start&&start.pointerId===e.pointerId&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)<10&&e.timeStamp-start.timeStamp<520&&!low.matches){
   R=Math.min(innerWidth*.27,160,innerHeight*.27)
   strikes.push({x:e.clientX,y:e.clientY,t:performance.now(),tile:sample(e.clientX,e.clientY,R),angle:rand()*.26-.19})
   strikes=strikes.slice(-1);run()
  }
  start=null
 },{passive:true})
 addEventListener('resize',reset)
 addEventListener('scroll',()=>{start=null;if(strikes[0])strikes[0].tile=null},{passive:true})
 document.addEventListener('visibilitychange',reset)
 low.onchange=reset
 reset()
})()

