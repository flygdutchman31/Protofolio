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
 function branch(x,y,X,Y,j,n,seed){
  if(!n){c.lineTo(X,Y);return}
  const a=(x+X)/2+j*sin(seed*71.3),b=(y+Y)/2+j*cos(seed*42.37)
  branch(x,y,a,b,j*.56,n-1,seed*2+1);branch(a,b,X,Y,j*.56,n-1,seed*2+2)
 }
 function glow(x,y,r,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#a5edff');g.addColorStop(.22,'#168affaa');g.addColorStop(1,'#003eff00')
  c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function lightning(t){
  const a=(t+1570)%2000
  if(a>660)return
  const k=Math.min(1,a/65)*Math.pow(1-a/660,1.6),seed=Math.floor(t/99)
  c.save();c.translate(901,664);c.rotate(.642)
  c.scale(1,1.05)
  glow(0,0,64,k*.4);glow(174,0,78,k*.24)
  const length=282*Math.min(1,a/112)
  glow(length,2,39,k*.71)
  for(let i=0;i<4;i++){
   const x=i===0?0:Math.min(length,i*75-31)
   if(i&&x>=length)continue
   c.beginPath();c.moveTo(x,0)
   if(!i)branch(0,0,length,3,7,5,seed)
   else{
    const y=(i%2?-1:1)*(13+7*sin(seed+i))
    branch(x,0,x+21,y,6,3,seed+i)
    branch(x+21,y,x+38,y*.35,4,2,seed+i+5)
   }
   c.globalAlpha=k*(i?.72:1)
   for(const [w,col] of [[8,'#236bff47'],[3,'#449fffab'],[1.15,'#ccf6ff']]){
    c.lineWidth=w*(i?.67:1);c.strokeStyle=col;c.stroke()
   }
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
