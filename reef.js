// The reef runs only while the hero is visible. Render in CSS pixels,
// limiting the backing buffer independently of the device pixel ratio.
(() => {
  const hero = document.querySelector('.hero');
  const scene = hero.querySelector('.scene');
  const canvas = scene.querySelector('.reef');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const light = navigator.connection?.saveData || navigator.hardwareConcurrency <= 4;
  const tau = Math.PI*2;
  const clamp = v => Math.max(0, Math.min(1,v));
  const rand = i => (Math.sin(i*329.2+18.1)*9843.8%1+1)%1;
  let w,h,mobile,visible=false,raf=0,clock=0,prev=0;
  const interval = 1000/(light?24:30);
  function resize(){
    w=scene.clientWidth; h=scene.clientHeight;
    mobile=w<700;
    const ratio=Math.min(1.65,Math.sqrt((light?450000:1050000)/Math.max(w*h,1)));
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  // Bake a transparent air pocket with a dark lower rim and two glints.
  const orb=document.createElement('canvas');
  orb.width=orb.height=64;
  const g=orb.getContext('2d');
  const tint=g.createRadialGradient(32,32,6,32,32,30);
  for(const [stop,c] of [[0,'#9aeaff05'],[.62,'#052d3b21'],[.8,'#0025336b'],[.94,'#a0f3ffb3'],[1,'#aef6ff00']]) tint.addColorStop(stop,c);
  g.fillStyle=tint;
  g.fillRect(0,0,64,64);
  g.lineCap='round';
  function arc(r,a,b,width,color){
    g.beginPath();g.arc(32,32,r,a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  arc(24,3.45,4.56,5,'#f6ffff');
  arc(20,3.9,4.14,6,'#fff');
  arc(24,.72,1.93,3,'#b1f8ffcf');
  arc(26,5.1,5.4,2,'#fff');
  const bubbles=Array.from({length:44},(_,i)=>({
    stream:[.08,.38,.91,.21,.82][i%5], phase:rand(i+18), depth:rand(2*i+70),
    drift:rand(i+111)-.5, rate:rand(i+36)
  }));
  function air(t){
    const count=light?18:mobile?28:44;
    for(let i=0;i<count;i++){
      const b=bubbles[i];
      const life=(b.phase+t*(.038+.043*b.depth+.014*b.rate))%1;
      const y=h*(.88-.9*life);
      const x=w*(b.stream+b.drift*(.035+.11*life)) + 7*Math.sin(t*1.3+i+life*4) + 3*Math.sin(t*2.6+i);
      const size=(2+Math.pow(b.depth,2)*(mobile?8:12))*(.74+.48*life);
      const wobble=1+.075*Math.sin(i+t*3.3);
      ctx.globalAlpha=(.28+.58*b.depth)*clamp(life*4)*clamp((1-life)*8);
      ctx.drawImage(orb,x-size*.5,y-size*.5,size*wobble,size/wobble);
    }
  }
  // Silhouettes face right. The tail and fins pivot independently.
  const body=new Path2D('M20 0 Q14 -7 3 -6 Q-5 -6 -15 -1 L-15 1 Q-6 5 1 6 Q14 7 20 0Z');
  const fins=new Path2D('M8 -5 Q1 -10 -7 -9 L-4 -5 M-2 4 L-9 8 L-7 3 M6 2 L-1 8 L2 2');
  const tail=new Path2D('M1 0 Q-6 -2 -10 -7 Q-9 0 -10 7 Q-5 3 1 1Z');
  const back=new Path2D('M-12 -1 Q5 -11 17 -2 Q6 -7 -12 -1Z');
  const fish=Array.from({length:16},(_,i)=>({x:rand(27+i),y:rand(i+10),z:rand(i+62),p:tau*rand(i+46)}));
  function school(t,far){
    const n=far?(mobile?4:7):(mobile?6:9);
    const speed=far ? .019 : .032;
    const center=((t*speed+(far?.48:.32))%1)*1.64-.32;
    const dir=far?-1:1;
    for(let i=0;i<n;i++){
      const f=fish[i+(far?9:0)];
      const u=center+(i===0?0:(f.x-.5)*(mobile?.43:.28))+.012*Math.sin(t*.9+f.p);
      const x=(far?1-u:u)*w;
      if(x< -50||x>w+50)continue;
      const v=(far ? .46 : .285)+(f.y-.5)*.102+.024*Math.sin(t*.69+u*5)+.009*Math.sin(t*1.25+f.p);
      const s=(far ? .45 : .76)*(.72+f.z*.55)*Math.min(1.28,Math.max(.64,w/1180));
      const phase=t*(5.4+f.z)+f.p;
      const clearFace=far?1:clamp((Math.abs(x/w-.72)-.095)*13);
      ctx.save();
      ctx.globalAlpha=clearFace*(far ? .48 : .86);
      ctx.translate(x,h*v);
      ctx.scale(s*dir,s);
      ctx.rotate(.11*Math.cos(t*.69+u*5)+.052*Math.sin(phase));
      ctx.fillStyle=far?'#103c41':'#03242c';
      ctx.fill(fins);ctx.fill(body);
      ctx.fillStyle='#70c5bb80';ctx.fill(back);
      ctx.fillStyle='#c5dfb78c';ctx.fillRect(12,-2,1.5,1.5);
      ctx.translate(-14,0);
      ctx.scale(.79+.2*Math.cos(phase*2),1);
      ctx.rotate(.24*Math.sin(phase));
      ctx.fillStyle=far?'#103c41':'#03242c';ctx.fill(tail);
      ctx.restore();
    }
  }
  function frame(now){
    raf=requestAnimationFrame(frame);
    if(prev && now-prev<interval-1) return;
    clock+=Math.min(now-prev,65)*.001;
    prev=now;
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=1;
    school(clock,true);school(clock,false);air(clock);
  }
  function sync(){
    const active=visible&&!document.hidden&&!reduce.matches;
    scene.classList.toggle('drifting',active);
    if(active && !raf){prev=0;raf=requestAnimationFrame(frame)}
    if(!active && raf){
      cancelAnimationFrame(raf);raf=0;
      ctx.clearRect(0,0,w,h);
    }
  }
  resize();
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
  else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      hero.classList.toggle('offscreen',!visible);
      sync();
    }).observe(hero);
  } else {visible=true;sync()}
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
})();
