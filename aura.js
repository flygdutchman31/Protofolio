(()=>{
 const hero=document.querySelector('.night'),img=hero.querySelector('.art'),canvas=document.getElementById('aura')
 const c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 if(!c)return
 let visible=false,frame=0,last=-100,scale=0,epoch=0
 const sin=Math.sin,cos=Math.cos
 const mantle=new Path2D('M1035 667 Q1090 746 1198 756 L1202 836 L1140 811 L1037 730 Z')
 const hem=new Path2D('M987 775 L1099 850 L1099 872 L987 855 Z')
 function size(){
  const css=getComputedStyle(img),[px,py]=css.objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const w=img.offsetWidth,h=img.offsetHeight
  scale=Math.max(w/1920,h/1080)
  const d=Math.min(1.7,scale*devicePixelRatio)
  canvas.width=Math.ceil(680*d);canvas.height=Math.ceil(740*d)
  Object.assign(canvas.style,{left:(img.offsetLeft+(w-1920*scale)*px+660*scale)+'px',top:(img.offsetTop+(h-1080*scale)*py+275*scale)+'px',width:680*scale+'px',height:740*scale+'px'})
  c.setTransform(canvas.width/680,0,0,canvas.height/740,-660*canvas.width/680,-275*canvas.height/740)
 }
 function piece(x,y,w,h,dx,dy){
  c.drawImage(img,x*img.naturalWidth/1920,y*img.naturalHeight/1080,w*img.naturalWidth/1920,h*img.naturalHeight/1080,x+dx,y+dy,w,h)
 }
 function breathe(t){
  const lift=1.6-1.55*cos(t*.00152)
  c.save()
  c.beginPath();c.moveTo(894,603);c.lineTo(890,410);c.lineTo(920,340);c.lineTo(1009,338);c.lineTo(1080,468);c.lineTo(1062,603);c.closePath();c.clip()
  c.translate(980,603);c.scale(1+lift*.002,1+lift*.005);c.translate(-980,-603)
  piece(881,320,220,290,0,0);c.restore()
  // Short swept hair follows the head. The tips respond later than the roots.
  const phase=t*.0033,wind=.68+.25*sin(phase)+.13*sin(phase*2.2)
  c.save();c.translate(980,603);c.scale(1+lift*.002,1+lift*.005);c.translate(-980,-603)
  for(let y=341;y<383;y+=2){
   const tip=(383-y)/34
   piece(921,y,85,2.5,tip*7*wind,-tip*3*wind)
  }
  for(let i=0;i<30;i++){
   const x=930+i*1.6,y=384-21*sin(.26+i*.076)+3*sin(i*7)
   const sway=wind*9+3*sin(phase*1.9-i*.16),end=x+12+i%7+sway
   c.beginPath();c.moveTo(x,y+6)
   c.quadraticCurveTo(x+5,y-9,end,y-7-i%5-4*sin(phase-i*.11))
   c.quadraticCurveTo(x+7,y-7,x,y+6)
   c.fillStyle=['#caf0ff9c','#8bc2ff9c','#c4dfff8c','#557bbf99'][i%4];c.fill()
  }
  c.restore()
  // Propagate the gust from the hip to the free edges, leaving the scabbard fixed.
  c.save();c.clip(mantle)
  for(let x=1024;x<1206;x+=3){
   const q=(x-1024)/182,wave=sin(phase-5*q)+.34*sin(phase*1.8-8*q)
   piece(x,637,3.65,214,0,q*18*wave-8*q*wind)
  }
  c.restore()
  c.save();c.clip(hem)
  for(let x=987;x<1110;x+=3){
   const q=(x-987)/123
   piece(x,757,3.65,114,0,q*(10*sin(phase-4*q)-4*wind))
  }
  c.restore()
 }
 const glass=[[796,489,35,-.8],[853,554,16,.5],[1120,427,30,-.52],[1173,535,46,-1.05],[1098,605,13,.25],[758,715,24,-.5],[844,786,17,1],[1232,680,24,.67],[886,346,15,.23],[1135,884,20,-1]]
 function drift(t){
  for(let i=0;i<glass.length;i++){
   const [x,y,w,angle]=glass[i],phase=t*(.00053+.00005*(i%4))+i*4.3
   c.save();c.translate(x+10*cos(phase),y+21*sin(phase))
   c.rotate(angle+.31*sin(phase*.8));c.scale(1,.78+.29*cos(phase*1.6))
   c.beginPath();c.moveTo(-w,0);c.lineTo(w,-w*.34);c.lineTo(.24*w,.4*w);c.lineTo(-w*.44,w*.26);c.closePath()
   c.save();c.clip();c.globalAlpha=.42
   const u=img.naturalWidth/1920
   c.drawImage(img,(620+95*sin(phase))*u,(313+i*19)*u,150*u,85*u,-w,-w*.45,2*w,w)
   c.restore();c.globalAlpha=.36+.22*cos(phase)
   c.strokeStyle='#b9ecff';c.lineWidth=.9;c.stroke()
   c.beginPath();c.moveTo(-w,0);c.lineTo(w,-w*.34);c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke()
   c.restore()
  }
 }
 // Short independent discharges ride close to the metal. Each pulse
 // holds a stable seed, without a continuous tracing or regular coil.
 let yamatoCharge=-1,yamatoClusters=[]
 const clamp01=x=>Math.max(0,Math.min(1,x))
 const smooth01=x=>{const t=clamp01(x);return t*t*(3-2*t)}
 const rand=(seed,i)=>{const n=sin(seed*27.481+i*69.731+1.13)*43758.5453123;return n-Math.floor(n)}
 const signed=(seed,i)=>rand(seed,i)*2-1
 function sparkPlan(seed){
  yamatoClusters=[6,32,61,94,125,155,182,207,231,254,270].map((pin,j)=>{
   const start=pin+4.4*signed(seed,9+j)
   const extent=Math.min(281-start,13+14*rand(seed,42+j))
   const side=(j%2?-1:1)*(rand(seed,21+j)<.84?1:-1)
   const depth=rand(seed,73+j), behind=depth<.25
   const lean=.59+.50*rand(seed,63+j), bend=5.1+6*rand(seed,90+j)
   const n=4+Math.floor(3*rand(seed,109+j))
   const points=[{x:0,y:(3.1+1.5*rand(seed,j+210))*side}]
   for(let i=1;i<n-1;i++){
    const f=(i+.32*signed(seed,450+j*19+i))/(n-1)
    const axis=side*(3.4+sin(Math.PI*f)*bend)
    const jump=3.05*signed(seed,335+j*17+i)+.74*(i%2?1:-1)
    points.push({x:f*extent,y:axis+jump})
   }
   points.push({x:extent,y:-side*(2.4+rand(seed,j+263)*2.2)*lean})
   return {start,extent,side,behind,points,depth,
    delay:28+start*.29+35*rand(seed,500+j),
    span:275+115*rand(seed,600+j),fork:7.5+7.5*rand(seed,133+j),
    twig:5.0+4.0*rand(seed,154+j),tilt:signed(seed,199+j)}
  })
 }
 function lightning(t){
  const cycle=t+1570,a=cycle%2000
  if(a>=620)return
  const seed=Math.floor(cycle/2000)
  if(seed!==yamatoCharge){yamatoCharge=seed;sparkPlan(seed)}
  const k=smooth01(a/61)*(1-smooth01((a-145)/475))**1.18
  if(k<.005)return
  const far=new Path2D(),quiet=new Path2D(),front=new Path2D(),hot=new Path2D()
  const forks=new Path2D(),hairs=new Path2D()
  const axis=s=>-4.1*s/282-1.4*sin(Math.PI*s/282)
  for(const z of yamatoClusters){
   const age=(a-z.delay)/z.span
   if(age<0||age>=1)continue
   const grow=.25+.75*smooth01(age/.31),held=(age<.59?1:1-smooth01((age-.59)/.41))
   const lane=z.behind?far:held>.64?front:quiet
   const phase=.72+.28*smooth01(age/.14)
   const drift=z.side*.73*sin(age*3.8+z.depth*6.3)
   let prior=null,lead=null
   for(let i=0;i<z.points.length;i++){
    const p=z.points[i]
    if(p.x>z.extent*grow&&i>0)break
    const x=z.start+p.x
    const y=axis(x)+p.y*phase+drift
    const hidden=z.behind&&Math.abs(y-axis(x))<7.0-3.9*x/282
    if(hidden){prior=null;continue}
    if(prior){
     lane.moveTo(prior.x,prior.y);lane.lineTo(x,y)
     if(!z.behind&&i>1&&i<z.points.length-1&&held>.65
        &&((i+Math.floor(z.depth*7))%3!==0)){
      hot.moveTo(prior.x,prior.y);hot.lineTo(x,y)
     }
    }
    if(i===2||(lead===null&&i>0))lead={x,y}
    prior={x,y}
   }
   if(lead&&age>.13&&age<.73){
    const birth=.42+.58*smooth01((age-.13)/.22),kick=z.side*z.twig*birth
    const across=z.fork*birth*(z.tilt<-.25?-1:1)
    const x0=lead.x,y0=lead.y,x1=x0+.27*across,y1=y0+.54*kick
    const arm=z.behind?far:forks
    arm.moveTo(x0,y0);arm.lineTo(x1,y1);arm.lineTo(x0+.51*across,y0+.38*kick)
    arm.lineTo(x0+.73*across,y0+.88*kick);arm.lineTo(x0+across,y0+kick)
    if(!z.behind&&age>.24&&z.depth>.49){
     hairs.moveTo(x1,y1);hairs.lineTo(x1-.07*across,y1+.28*kick)
     hairs.lineTo(x1+.18*across,y1+.59*kick)
     if(age<.52){
      hairs.moveTo(x0+1.08*across,y0+1.04*kick)
      hairs.lineTo(x0+1.15*across,y0+1.10*kick)
     }
    }
   }
  }
  c.save();c.translate(901,664);c.rotate(.642)
  c.lineCap='round';c.lineJoin='round'
  c.globalAlpha=k*.56;c.strokeStyle='#a82b3fb6';c.lineWidth=1.20;c.stroke(far)
  c.globalAlpha=k*.60;c.strokeStyle='#b21c3a85';c.lineWidth=4.3;c.stroke(front)
  c.globalAlpha=k*.83;c.strokeStyle='#e84b62f0';c.lineWidth=1.68;c.stroke(front)
  c.globalAlpha=k*.44;c.strokeStyle='#ce3956c5';c.lineWidth=1.12;c.stroke(quiet)
  c.globalAlpha=k*.94;c.strokeStyle='#ff8b95f5';c.lineWidth=1.77+.20*smooth01((k-.58)/.39);c.stroke(hot)
  c.globalAlpha=k*.74;c.strokeStyle='#e24a65de';c.lineWidth=1.31;c.stroke(forks)
  c.globalAlpha=k*.52;c.strokeStyle='#f76f81d5';c.lineWidth=.91;c.stroke(hairs)
  c.restore()
 }
 function draw(t){
  frame=requestAnimationFrame(draw)
  t-=epoch
  if(t-last<31)return
  last=t
  c.clearRect(660,275,680,740)
  drift(t);breathe(t)
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<24;i++){
   const x=692+i*131%585+14*sin(i+t*.001),y=987-(t*(.019+.004*(i%6))+i*174)%630
   c.globalAlpha=Math.min(1,(987-y)/65,(y-357)/65)*(.48+.45*sin(t*.002+i))
   c.fillStyle='#99dfff';c.fillRect(x,y,1+i%3,2+i%3)
  }
  lightning(t);c.restore()
 }
 function sync(){
  const on=visible&&!document.hidden&&!reduce.matches&&img.complete&&img.naturalWidth
  canvas.hidden=!on
  if(!on){cancelAnimationFrame(frame);frame=0;return}
  if(!frame){size();last=-100;epoch=performance.now();frame=requestAnimationFrame(draw)}
 }
 img.addEventListener('load',sync)
 document.addEventListener('visibilitychange',sync)
 reduce.onchange=sync
 new ResizeObserver(size).observe(img)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero)
})()
