// Independent pointer feedback. Only draw during a strike.
(() => {
 const fx=document.getElementById('slashes'),c=fx.getContext('2d')
 if(!c||!window.PointerEvent)return
 const low=matchMedia('(prefers-reduced-motion: reduce)'),rand=Math.random,TAU=2*Math.PI
 let strikes=[],start,frame=0,side=0,R=0
 function reset(){
   cancelAnimationFrame(frame)
   frame=0;strikes=[];start=null
   fx.width=fx.height=1;side=0;fx.hidden=true
 }
 function run(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(t){
 frame=0
 strikes=strikes.filter(s=>t-s.t<820)
 if(!strikes.length){reset();return}
 const left=Math.max(0,Math.floor(Math.min(...strikes.map(s=>s.x))-R*2.3))
 const top=Math.max(0,Math.floor(Math.min(...strikes.map(s=>s.y))-R*2.3))
 const w=Math.min(innerWidth-left,Math.ceil(Math.max(...strikes.map(s=>s.x))-left+R*2.3))
 const h=Math.min(innerHeight-top,Math.ceil(Math.max(...strikes.map(s=>s.y))-top+R*2.3))
 const d=Math.min(devicePixelRatio,1.5,Math.sqrt(1600000/(w*h)))
 if(side!==w||fx.style.height!==h+'px'){
  side=w;fx.width=Math.ceil(w*d);fx.height=Math.ceil(h*d)
  fx.style.width=w+'px';fx.style.height=h+'px'
 }
 fx.style.transform='translate('+left+'px,'+top+'px)'
 fx.hidden=false
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 for(const s of strikes){
 const a=Math.max(0,t-s.t)
 c.save();c.translate(s.x-left,s.y-top)
 c.globalCompositeOperation='lighter'
 function glow(x,y,r,opacity){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ddfaff');g.addColorStop(.12,'#57baff99');g.addColorStop(.5,'#286aff44');g.addColorStop(1,'#0412a000')
 c.fillStyle=g;c.globalAlpha=opacity;c.fillRect(x-r,y-r,r*2,r*2)
 }
 glow(0,0,1.5*R,.64*Math.exp(-a/185))
 for(let j=0;j<5;j++){
 const k=(a-[0,65,120,174,268][j])/(j==4?475:315)
 if(k<0||k>=1)continue
 c.save();c.rotate(s.angle+[-.55,.83,-1.24,.22,-.3][j])
 let L=R*[1.15,1.03,1.29,.92,1.95][j],bow=R*[.63,-.5,-.31,.73,.26][j],offset=R*[-.14,.19,-.26,.24,0][j]
 let end=Math.min(1,k*4.6),begin=k*k*k
 const X=u=>L*(2*u-1),Y=u=>offset+bow*(4*u*(1-u)-.72)+R*k*.08
 const x=X(begin),y=Y(begin),z=X(end),w=Y(end),mid=(begin+end)/2,my=2*Y(mid)-(y+w)/2
 c.globalAlpha=(1-k)**1.3
 for(const [width,color] of [[24,'#1557ff13'],[11,'#1c6aff30'],[4,'#55ccff85'],[1.35,'#efffff']]){
 let b=width*(j==4?1.45:1)*(1-k*.7)
 c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X(mid),my-b,z,w);c.quadraticCurveTo(X(mid),my+b,x,y);c.fill()
 }
 if(end<1)glow(z,w,R*.28,.94)
 c.restore()
 }
 for(let i=0;i<34;i++){
 const k=(a-i%6*42)/565;if(k<0||k>1)continue
 let angle=i*2.4+s.angle,dist=R*(.2+(i%11)*.16)*(1-Math.exp(-k*3.6))
 c.save();c.globalAlpha=(1-k)**1.7;c.translate(Math.cos(angle)*dist,Math.sin(angle)*dist+R*.42*k*k);c.rotate(angle+k*.48);c.fillStyle=i%6?'#bcefff':'#ffdcb3';c.beginPath();c.moveTo(0,0);c.lineTo((i%10+4)*(1-k),.55);c.lineTo(-2,1.35);c.fill();c.restore()
 }c.restore()
 }
 run()
 }
 addEventListener('pointerdown',e=>{
  start=e.isPrimary&&e.button===0&&!low.matches&&!e.target.closest('a,button,dialog,input,textarea,select,[contenteditable]')?e:null
 },{passive:true})
 addEventListener('pointermove',e=>{
  if(start&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>10)start=null
 },{passive:true})
 addEventListener('pointercancel',()=>start=null)
 addEventListener('pointerup',e=>{
  if(start&&start.pointerId===e.pointerId&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)<10&&e.timeStamp-start.timeStamp<520&&!low.matches){
   R=Math.min(innerWidth*.27,160,innerHeight*.27)
   strikes.push({x:e.clientX,y:e.clientY,t:performance.now(),angle:rand()*TAU})
   strikes=strikes.slice(-3);run()
  }
  start=null
 },{passive:true})
 addEventListener('resize',reset)
 addEventListener('scroll',()=>{start=null},{passive:true})
 document.addEventListener('visibilitychange',reset)
 low.onchange=reset
 reset()
})()
