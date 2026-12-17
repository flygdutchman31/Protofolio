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
 function lightning(t){
  const a=(t+1570)%2000
  if(a>=740)return
  const ease=x=>x*x*(3-2*x)
  const k=ease(Math.min(1,a/110))*(1-ease(Math.max(0,(a-180)/560)))
  if(k<.005)return
  const L=282, reach=L*(.32+.68*ease(Math.min(1,a/155)))
  const step=Math.max(2,reach/105), turn=a*.005, tc=Math.PI*2
  const back=new Path2D(),front=new Path2D(),echo=new Path2D()
  // Screen projection of a helix around the sword. Break the far-side
  // trace against the silhouette so it disappears *behind* the blade.
  for(let strand=0;strand<2;strand++){
   let prevX=0,prevY=0,prev=null
   const start=strand?reach*.29:2, end=strand?reach*.83:reach
   for(let s=start;s<=end+.2;s+=step){
    const u=s/L, phi=tc*(4.05*u+.1*u*u)+turn+(strand?Math.PI*.62:0)
    const z=cos(phi), envelope=Math.min(1,s/18,(L-s+4)/27)
    const rad=(13.4+2.6*sin(u*3.8)-6*u+1.4*sin(phi*2.9+t*.009))*envelope
    const axis=-4.1*u-1.4*sin(Math.PI*u)
    const jitter=.83*sin(s*1.19+t*.012)+.47*sin(s*2.41-t*.011)
    const x=Math.max(1,Math.min(L,s+4.1*z*envelope))
    const y=axis+sin(phi)*rad+jitter
    const far=z<-.09
    const path=far?(Math.abs(y-axis)>6.4-2.2*u?back:null):(strand?echo:front)
    if(path){if(path===prev){path.lineTo(x,y)}else{path.moveTo(prev?prevX:x,prev?prevY:y);path.lineTo(x,y)}}
    prev=path;prevX=x;prevY=y
   }
  }
  c.save();c.translate(901,664);c.rotate(.642)
  c.lineCap='round';c.lineJoin='round'
  c.globalAlpha=k*.52;c.strokeStyle='#609dff80';c.lineWidth=.86;c.stroke(back)
  c.globalAlpha=k*.46;c.strokeStyle='#43aaff52';c.lineWidth=3.15;c.stroke(front)
  c.globalAlpha=k*.86;c.strokeStyle='#a9e6fff2';c.lineWidth=1.12;c.stroke(front)
  c.globalAlpha=k*.42;c.strokeStyle='#85ceffb9';c.lineWidth=.74;c.stroke(echo)
  // Two close, transient glints sell the transfer of charge without a wash.
  for(let i=0;i<2;i++){
   const u=Math.min(.98,reach/L)*(.31+i*.58),p=tc*(4.05*u+.1*u*u)+turn
   if(cos(p)<0)continue
   const x=u*L+4.1*cos(p),y=-4.1*u-1.4*sin(Math.PI*u)+sin(p)*(13.4+2.6*sin(u*3.8)-6*u)
   c.globalAlpha=k*.45;c.fillStyle='#daf3ff';c.beginPath();c.arc(x,y,1,0,tc);c.fill()
  }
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
