(()=>{
 const hero=document.querySelector('.night'),img=hero.querySelector('.art'),canvas=document.getElementById('aura')
 const c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 if(!c||!window.Path2D||!window.IntersectionObserver)return
 let ready=false,visible=false,frame=0,scale=0,clock=0,stamp=null,nextPaint=0
 let tier=1,slow=0,sized='',pendingSize=true,sourceX=1,sourceY=1
 const budget=()=>innerWidth>=980&&(navigator.hardwareConcurrency||4)>=4&&(navigator.deviceMemory||4)>=4?2:1
 const sin=Math.sin,cos=Math.cos
 const mantle=new Path2D('M1035 667 Q1090 746 1198 756 L1202 836 L1140 811 L1037 730 Z')
 const hem=new Path2D('M987 775 L1099 850 L1099 872 L987 855 Z')
 const head=new Path2D('M894 603 L890 410 L920 340 L1009 338 L1080 468 L1062 603 Z')
 const hair=Array.from({length:30},(_,i)=>[930+i*1.6,384-21*sin(.26+i*.076)+3*sin(i*7),i]);
 const colors=['#caf0ff9c','#8bc2ff9c','#c4dfff8c','#557bbf99']
 function size(){
  const css=getComputedStyle(img),[px,py]=css.objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const w=img.offsetWidth,h=img.offsetHeight
  scale=Math.max(w/1920,h/1080)
  const d=Math.min(tier===2?1.65:tier===1?1:.78,scale*devicePixelRatio)
  const cw=Math.max(1,Math.round(680*d)),ch=Math.max(1,Math.round(740*d))
  const left=img.offsetLeft+(w-1920*scale)*px+660*scale
  const top=img.offsetTop+(h-1080*scale)*py+275*scale
  const key=[cw,ch,left,top,scale].join('/')
  if(key!==sized){
   sized=key
   if(canvas.width!==cw)canvas.width=cw
   if(canvas.height!==ch)canvas.height=ch
   Object.assign(canvas.style,{left:left+'px',top:top+'px',width:680*scale+'px',height:740*scale+'px'})
   c.setTransform(cw/680,0,0,ch/740,-660*cw/680,-275*ch/740)
   c.imageSmoothingEnabled=true
  }
  sourceX=img.naturalWidth/1920;sourceY=img.naturalHeight/1080
  pendingSize=false
 }
 function piece(x,y,w,h,dx,dy){
  c.drawImage(img,x*sourceX,y*sourceY,w*sourceX,h*sourceY,x+dx,y+dy,w,h)
 }
 function breathe(t){
  const lift=1.6-1.55*cos(t*.00152)
  c.save()
  c.clip(head)
  c.translate(980,603);c.scale(1+lift*.002,1+lift*.005);c.translate(-980,-603)
  piece(881,320,220,290,0,0);c.restore()
  // Short swept hair follows the head. The tips respond later than the roots.
  const phase=t*.00275,wind=.68+.23*sin(phase)+.12*sin(phase*1.71)
  const stride=tier===2?4:tier===1?7:9
  c.save();c.translate(980,603);c.scale(1+lift*.002,1+lift*.005);c.translate(-980,-603)
  const hairStep=tier===2?2:3
  for(let y=341;y<383;y+=hairStep){
   const tip=(383-y)/34
   const sway=tip*tip*(wind+.13*sin(phase-tip*1.65))
   piece(921,y,85,hairStep+.55,sway*7,-sway*3)
  }
  for(let n=0;n<hair.length;n+=tier===2?1:2){
   const [x,y,i]=hair[n]
   const sway=wind*9+3*sin(phase*1.9-i*.16),end=x+12+i%7+sway
   c.beginPath();c.moveTo(x,y+6)
   c.quadraticCurveTo(x+5,y-9,end,y-7-i%5-4*sin(phase-i*.11))
   c.quadraticCurveTo(x+7,y-7,x,y+6)
   c.fillStyle=colors[i%4];c.fill()
  }
  c.restore()
  // Propagate the gust from the hip to the free edges, leaving the scabbard fixed.
  c.save();c.clip(mantle)
  for(let x=1024;x<1206;x+=stride){
   const q=(x-1024)/182,wave=sin(phase-4.8*q)+.29*sin(phase*1.67-7.1*q)
   const tension=q*q*(3-2*q)
   piece(x,637,stride+.68,214,0,tension*(16*wave-7*wind))
  }
  c.restore()
  c.save();c.clip(hem)
  for(let x=987;x<1110;x+=stride){
   const q=(x-987)/123
   piece(x,757,stride+.68,114,0,q*q*(11*sin(phase-4*q)-4*wind))
  }
  c.restore()
 }
 const glass=[[796,489,35,-.8],[853,554,16,.5],[1120,427,30,-.52],[1173,535,46,-1.05],[1098,605,13,.25],[758,715,24,-.5],[844,786,17,1],[1232,680,24,.67],[886,346,15,.23],[1135,884,20,-1]]
 function drift(t){
  for(let i=0;i<(tier===2?glass.length:4);i++){
   const [x,y,w,angle]=glass[i],phase=t*(.00053+.00005*(i%4))+i*4.3
   c.save();c.translate(x+10*cos(phase),y+21*sin(phase))
   c.rotate(angle+.31*sin(phase*.8));c.scale(1,.78+.29*cos(phase*1.6))
   c.beginPath();c.moveTo(-w,0);c.lineTo(w,-w*.34);c.lineTo(.24*w,.4*w);c.lineTo(-w*.44,w*.26);c.closePath()
   c.save();c.clip();c.globalAlpha=.42
   c.drawImage(img,(620+95*sin(phase))*sourceX,(313+i*19)*sourceY,150*sourceX,85*sourceY,-w,-w*.45,2*w,w)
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
    span:345+115*rand(seed,600+j),fork:7.5+7.5*rand(seed,133+j),
    twig:5.0+4.0*rand(seed,154+j),tilt:signed(seed,199+j)}
  })
 }
 function lightning(t){
  const cycle=t+1570,a=cycle%2000
  if(a>=620)return
  const seed=Math.floor(cycle/2000)
  if(seed!==yamatoCharge){yamatoCharge=seed;sparkPlan(seed)}
  const k=smooth01(a/145)*(1-smooth01((a-145)/475))**1.18
  if(k<.005)return
  const far=new Path2D(),quiet=new Path2D(),front=new Path2D(),hot=new Path2D()
  const forks=new Path2D(),hairs=new Path2D()
  const axis=s=>-4.1*s/282-1.4*sin(Math.PI*s/282)
  for(const z of yamatoClusters){
   const age=(a-z.delay)/z.span
   if(age<0||age>=1)continue
   const grow=.25+.75*smooth01(age/.31),held=(age<.59?1:1-smooth01((age-.59)/.41))
   const lane=z.behind?far:held>.64?front:quiet
   const phase=.72+.28*smooth01(age/.18)
   const drift=z.side*.73*sin(age*3.8+z.depth*6.3)
   let prior=null,lead=null
   for(let i=0;i<z.points.length;i++){
    const point=z.points[i],edge=z.extent*grow
    const clipped=i>0&&point.x>edge
    const anchor=clipped?z.points[i-1]:point
    if(clipped&&anchor.x>=edge)break
    const f=clipped?(edge-anchor.x)/(point.x-anchor.x):1
    const x=z.start+anchor.x+(point.x-anchor.x)*f
    const y=axis(x)+(anchor.y+(point.y-anchor.y)*f)*phase+drift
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
    if(clipped)break
   }
   if(lead&&age>.13&&age<.73){
    const birth=smooth01((age-.13)/.22)*(1-smooth01((age-.58)/.15)),kick=z.side*z.twig*birth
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
  c.globalAlpha=k*.56;c.strokeStyle='#924bffb6';c.lineWidth=1.20;c.stroke(far)
  c.globalAlpha=k*.60;c.strokeStyle='#924bff85';c.lineWidth=6.3;c.stroke(front)
  c.globalAlpha=k*.83;c.strokeStyle='#b47cfff0';c.lineWidth=1.68;c.stroke(front)
  c.globalAlpha=k*.44;c.strokeStyle='#b47cffc5';c.lineWidth=1.12;c.stroke(quiet)
  c.globalAlpha=k*.94;c.strokeStyle='#fffffff5';c.lineWidth=1.77+.20*smooth01((k-.58)/.39);c.stroke(hot)
  c.globalAlpha=k*.74;c.strokeStyle='#ded1ffde';c.lineWidth=1.31;c.stroke(forks)
  c.globalAlpha=k*.52;c.strokeStyle='#ffffffd5';c.lineWidth=.91;c.stroke(hairs)
  c.restore()
 }
 function draw(ts){
  frame=requestAnimationFrame(draw)
  if(stamp!==null)clock+=Math.min(54,Math.max(0,ts-stamp))
  stamp=ts
  if(ts+1<nextPaint&&!pendingSize)return
  const started=performance.now(),step=1000/(tier===2?60:tier?30:24)
  nextPaint=nextPaint?nextPaint+step:ts+step
  if(nextPaint<ts-1)nextPaint=ts+step
  if(pendingSize)size()
  const t=clock
  c.clearRect(660,275,680,740)
  if(tier===2){drift(t);breathe(t)}
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<(tier?24:15);i++){
   const x=692+i*131%585+14*sin(i+t*.001),y=987-(t*(.019+.004*(i%6))+i*174)%630
   c.globalAlpha=Math.min(1,(987-y)/65,(y-357)/65)*(.48+.45*sin(t*.002+i))
   c.fillStyle='#ded1ff';c.fillRect(x,y,1+i%3,2+i%3)
  }
  lightning(t);c.restore()
  slow=Math.max(0,slow+(performance.now()-started>11?1:-.35))
  if(tier>0&&slow>10){tier--;slow=0;pendingSize=true}
 }
 function sync(){
  const on=ready&&visible&&!document.hidden&&!reduce.matches&&img.complete&&img.naturalWidth
  canvas.hidden=!on
  if(!on){cancelAnimationFrame(frame);frame=0;stamp=null;nextPaint=0;return}
  if(!frame){pendingSize=true;frame=requestAnimationFrame(draw)}
 }
 tier=budget()
 // Leave the first paint and image decoding free of canvas work.
 const init=()=>{ready=true;sync()}
 function afterPaint(){requestAnimationFrame(()=>{
   if(window.requestIdleCallback)requestIdleCallback(init,{timeout:500})
   else requestAnimationFrame(init)
 })}
 if(document.readyState==="complete")afterPaint()
 else addEventListener("load",afterPaint,{once:true})
 img.addEventListener('load',()=>{pendingSize=true;sync()})
 document.addEventListener('visibilitychange',sync)
 reduce.addEventListener?.('change',sync)
 if(window.ResizeObserver)new ResizeObserver(()=>{pendingSize=true}).observe(img)
 addEventListener('resize',()=>{pendingSize=true},{passive:true})
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero)
})()
