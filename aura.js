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
 // Each charge has different coil spacing and static micro-kinks. Holding its
 // seed through the pulse keeps it electrical without fast random flashing.
 let yamatoCharge=-1,yamatoPoints=[],yamatoTwigs=[]
 const clamp01=x=>Math.max(0,Math.min(1,x))
 const smooth01=x=>clamp01(x)**2*(3-2*clamp01(x))
 const rand=(seed,i)=>{const n=sin(seed*19.317+i*67.293+3.13)*43758.5453123;return n-Math.floor(n)}
 const signed=(seed,i)=>rand(seed,i)*2-1
 function sparkPlan(seed){
  const span=282,tau=Math.PI*2,offset=tau*rand(seed,1)
  const pitch=[0,.184+.034*signed(seed,4),.414+.058*signed(seed,8),.636+.035*signed(seed,12),.87+.038*signed(seed,16),1]
  const points=[]
  let i=0,ring=0
  for(let s=1.5;s<span;s+=2.1+2.45*rand(seed,100+i),i++){
   const u=s/span
   while(ring<pitch.length-2&&u>pitch[ring+1])ring++
   const f=(u-pitch[ring])/(pitch[ring+1]-pitch[ring])
   const theta=offset+tau*(ring+f)+.21*sin(u*36+offset)+.15*signed(seed,22+ring)
   const taper=Math.min(1,s/16,(span-s+2)/19)
   const radius=(12.4+2.8*sin(4.6*u+.4)-6.7*u+1.3*signed(seed,57+ring))*taper
   const bend=(1.47*sin(s*.257+offset)+.91*signed(seed,200+i)+.57*signed(seed,600+i))*taper
   points.push({s,u,theta,radius,bend})
  }
  yamatoPoints=points
  yamatoTwigs=[.105,.244,.376,.532,.676,.823,.931].map((u,j)=>{
   let at=1,best=2
   const desired=u+.030*signed(seed,j+39),behind=(j===1||j===5)
   for(let n=2;n<points.length-2;n++){
    const p=points[n],z=cos(p.theta)
    if((behind?z>-.18:z<.19)||Math.abs(sin(p.theta))<(behind?.69:.30))continue
    const cost=Math.abs(p.u-desired)
    if(cost<best){best=cost;at=n}
   }
   return {index:at,behind,j,run:10+10*rand(seed,j+15),
    spill:4.5+6*rand(seed,j+5),kink:signed(seed,j+78),
    kink2:signed(seed,j+83),on:[.082,.173,.128,.206,.178,.235,.248][j]+.018*rand(seed,j+25)}
  })
 }
 function lightning(t){
  const span=282,cycle=t+1570,a=cycle%2000
  if(a>=675)return
  const seed=Math.floor(cycle/2000)
  if(seed!==yamatoCharge){yamatoCharge=seed;sparkPlan(seed)}
  const progress=a/675, attack=smooth01(a/67)
  const decay=(1-smooth01((a-118)/557))**1.27
  const k=attack*decay
  if(k<.005)return
  const reach=span*(.24+.76*smooth01(a/145))
  const back=new Path2D(),dim=new Path2D(),near=new Path2D(),hot=new Path2D()
  const forks=new Path2D(),farForks=new Path2D(),hairs=new Path2D(),residual=new Path2D()
  const phase=.36*smooth01(a/486)-.14
  const projected=[]
  let oldX=0,oldY=0,old=null
  for(const p of yamatoPoints){
   if(p.s>reach+1)break
   const phi=p.theta+phase,z=cos(phi)
   const x=Math.max(1,Math.min(span,p.s+5.4*sin(phi+.69)*p.radius/14))
   const axis=-4.1*p.u-1.4*sin(Math.PI*p.u),y=axis+p.radius*sin(phi)+p.bend
   const outside=Math.abs(y-axis)>7.8-3.9*p.u+.65*sin(47*p.u)
   const flow=.58+.25*sin(p.s*.074-a*.018)+.12*sin(p.s*.29+seed)
   const path=z<-.14?(outside?back:null):flow>.62&&z>.12?hot:flow>.39?near:dim
   if(path){
    if(old!==path){if(old)path.moveTo(oldX,oldY);else path.moveTo(x,y)}
    path.lineTo(x,y)
   }
   projected.push({x,y,z,axis,rad:p.radius})
   oldX=x;oldY=y;old=path
  }
  for(const b of yamatoTwigs){
   const p=projected[b.index],v=p&&p.y-p.axis,age=(progress-b.on)/(b.behind?.36:.43)
   if(!p||Math.abs(v)<(b.behind?5.2:1.75)||age<=0||age>=1||(!b.behind&&p.z<-.06))continue
   const travel=.43+.57*smooth01(age/.26)
   const sy=Math.sign(v),sx=b.kink<-.15?-1:1
   const run=sx*b.run*travel*(b.behind?.82:1)
   // Jagged local leaders split in two. Keep the outer edge close to the
   // blade and show the rear fork only once it has cleared the silhouette.
   const kick=sy*b.spill*travel
   const x=p.x, y=p.y
   const x1=x+.27*run, y1=y+(.49+b.kink*.08)*kick
   const x2=x+.43*run, y2=y+(.22+b.kink2*.12)*kick
   const x3=x+.68*run, y3=y+(.78-b.kink*.09)*kick
   const x4=x+.78*run, y4=y+(.67+b.kink2*.11)*kick
   const x5=x+run, y5=y+(1.04+b.kink*.14)*kick
   const arm=b.behind?farForks:age<.65?forks:residual
   arm.moveTo(x,y);arm.lineTo(x1,y1);arm.lineTo(x2,y2);arm.lineTo(x3,y3)
   arm.lineTo(x4,y4);arm.lineTo(x5,y5)

   if(!b.behind&&age>.08&&age<.81){
    const f=smooth01((age-.08)/.2),side=.97+b.kink*.27
    hairs.moveTo(x1,y1)
    hairs.lineTo(x1+.05*run*f,y1+.57*kick*f)
    hairs.lineTo(x1-.12*run*f,y1+.71*kick*f)
    hairs.lineTo(x1+(.19+b.kink2*.1)*run*f,y1+side*kick*f)
    if(age>.24&&age<.59){
     // A short detached tip, not a fresh flash or a wandering particle.
     hairs.moveTo(x5+.10*run,y5+.10*kick)
     hairs.lineTo(x5+.16*run,y5+.18*kick)
    }
   }else if(b.behind&&age<.62){
    farForks.moveTo(x3,y3)
    farForks.lineTo(x3+.04*run,y3+.38*kick)
    farForks.lineTo(x3-.13*run,y3+.65*kick)
   }
  }
  c.save();c.translate(901,664);c.rotate(.642)
  c.lineCap='round';c.lineJoin='round'
  c.globalAlpha=k*.64;c.strokeStyle='#76adff91';c.lineWidth=.78;c.stroke(back)
  c.globalAlpha=k*.31;c.strokeStyle='#4ba8ff56';c.lineWidth=2.87;c.stroke(near);c.stroke(hot)
  c.globalAlpha=k*.54;c.strokeStyle='#8ed4fff0';c.lineWidth=.91;c.stroke(near)
  c.globalAlpha=k*.86;c.strokeStyle='#bfeffff0';c.lineWidth=1.12;c.stroke(hot)
  c.globalAlpha=k*.38;c.strokeStyle='#6fc3fcd0';c.lineWidth=.8;c.stroke(dim)
  c.globalAlpha=k*.51;c.strokeStyle='#7cb8fd96';c.lineWidth=.72;c.stroke(farForks)
  c.globalAlpha=k*.73;c.strokeStyle='#b6ebffdf';c.lineWidth=.92;c.stroke(forks)
  c.globalAlpha=k*.40;c.strokeStyle='#86c8ffad';c.lineWidth=.69;c.stroke(residual)
  c.globalAlpha=k*.56;c.strokeStyle='#a2ddffce';c.lineWidth=.7;c.stroke(hairs)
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
