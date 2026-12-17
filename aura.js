(()=>{
 const hero=document.querySelector('.night'),img=hero.querySelector('.art'),canvas=document.getElementById('aura')
 const c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 if(!c)return
 let visible=false,frame=0,last=-100,scale=0,epoch=0
 const sin=Math.sin,cos=Math.cos
 const mantle=new Path2D('M1025 663 L1048 679 Q1081 744 1171 788 L1180 819 L1111 787 L1090 775 L1108 850 L1044 858 L1012 798 L1004 754 Z')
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
  c.save();c.clip(mantle)
  for(let y=663;y<860;y+=4){
   const q=(y-663)/200
   piece(995,y,190,4.25,q*5*sin(t*.0027-y*.026),q*3*sin(t*.003-y*.019))
  }
  c.restore()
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
  const k=Math.min(1,a/65)*Math.pow(1-a/660,1.6),seed=Math.floor(t/81)
  c.save();c.translate(901,664);c.rotate(.642)
  c.scale(1,1.05)
  glow(0,0,114,k*.73);glow(174,0,142,k*.48)
  const length=282*Math.min(1,a/112)
  glow(length,2,65,k*.85)
  for(let i=0;i<9;i++){
   const x=i===0?0:Math.min(length,i*33-21)
   if(i&&x>=length)continue
   c.beginPath();c.moveTo(x,0)
   if(!i)branch(0,0,length,5,10,6,seed)
   else{
    const y=(i%2?-1:1)*(31+22*sin(seed+i))
    branch(x,0,x+38,y,13,4,seed+i)
    branch(x+38,y,x+61,y*.75,8,3,seed+i+5)
   }
   c.globalAlpha=k*(i?.72:1)
   for(const [w,col] of [[21,'#004cff36'],[8,'#006affad'],[3.5,'#25cfff'],[1.6,'#ffffff']]){
    c.lineWidth=w*(i?.57:1);c.strokeStyle=col;c.stroke()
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
  breathe(t)
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<38;i++){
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
