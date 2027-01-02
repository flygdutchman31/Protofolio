// White Storm V3.2: the original dark-theme Yamato discharge logic, retargeted to the supplied 1024×1536 artwork.
// Hair and mantle move on a cached, non-destructive transparent layer.
(() => {
  const canvas = document.querySelector("#aura"), hero = canvas?.closest(".hero");
  const figure = document.querySelector("#figure"), ctx = canvas?.getContext("2d");
  if (!ctx || !hero || !figure) return;
  // Native compositing of the owner's exact image (white studio matte).
  // Edge-connected near-white pixels are made transparent at render time.
  // No altered character file is stored or a different picture generated.
  const cutout = document.querySelector("#figure-cutout");
  const mirror = document.querySelector("#figure-reflection");
  const scene = figure.closest(".scene");
  let sourceVersion = "";
  const original = document.createElement("canvas");
  let motionContext = null;
  function compositeSource() {
    const src = figure.currentSrc || figure.src;
    if (!figure.complete || !figure.naturalWidth || src === sourceVersion || !cutout || !mirror) return;
    // Use the actual known source pixel dimensions, not density-corrected naturalWidth.
    const width = src.includes("figure-v31-mobile.webp") ? 768 : 1024;
    const height = width * 3 / 2;
    cutout.width = width; cutout.height = height;
    const cc = cutout.getContext("2d", {willReadFrequently:true});
    if (!cc) return;
    try {
      cc.drawImage(figure, 0, 0, width, height);
      const im = cc.getImageData(0,0,width,height), data=im.data, n=width*height;
      const removed=new Uint8Array(n), queue=new Uint32Array(n);
      let head=0,tail=0;
      const white = i => {
        const p=i*4, r=data[p],g=data[p+1],b=data[p+2];
        return Math.min(r,g,b)>=228 && Math.max(r,g,b)-Math.min(r,g,b)<=20;
      };
      const add=i=>{if(!removed[i]&&white(i)){removed[i]=1;queue[tail++]=i;}};
      for(let x=0;x<width;x++){add(x);add((height-1)*width+x);}
      for(let y=0;y<height;y++){add(y*width);add(y*width+width-1);}
      while(head<tail){const i=queue[head++],x=i%width;if(x>0)add(i-1);if(x<width-1)add(i+1);if(i>=width)add(i-width);if(i<n-width)add(i+width);}
      for(let i=0;i<n;i++) if(removed[i]) data[i*4+3]=0;
      cc.putImageData(im,0,0);
      original.width = width; original.height = height;
      original.getContext("2d").drawImage(cutout,0,0);
      motionContext = cc;
      mirror.width=width; mirror.height=Math.round(height*.17);
      const mc=mirror.getContext("2d");
      mc.setTransform(1,0,0,-1,0,mirror.height);
      mc.drawImage(cutout,0,height-mirror.height,width,mirror.height,0,0,width,mirror.height);
      mirror.hidden=false;cutout.hidden=false;
      scene.classList.add("cutout-ready");
      sourceVersion=src;
    } catch { /* Original multiply blend remains as an offline fallback. */ }
  }
  figure.addEventListener("load",compositeSource);
  if(figure.complete) compositeSource();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const c = ctx, {sin,cos,PI} = Math;
  let visible = true, frame = 0, last = 0, stamp = null, clock = 0, slow = 0, economical = false;
  const knots = [[266,851],[320,895],[377,941],[433,985],[487,1030],[544,1075],[600,1120],[655,1165],[710,1210],[760,1252],[802,1283]];
  function piece(x,y,w,h,dx=x,dy=y,dw=w,dh=h) {
    const f=original.width/1024;
    motionContext.drawImage(original,x*f,y*f,w*f,h*f,dx,dy,dw,dh);
  }
  function moveCharacter(t) {
    if (!motionContext || !original.width) return;
    const m=motionContext;
    m.setTransform(original.width/1024,0,0,original.height/1536,0,0);
    m.clearRect(0,0,1024,1536);
    if (reduce.matches) { piece(0,0,1024,1536); return; }
    const phase=t*.00275, wind=.68+.23*sin(phase)+.12*sin(phase*1.71);
    const step=economical?13:8;
    // Hair tips flex along the wind, while the roots and face remain anchored.
    for(let y=0;y<190;y+=step) {
      const h=Math.min(step,190-y),q=Math.max(0,(180-y)/180);
      const dx=q*q*(5.5*wind+3.9*sin(phase-q*1.7));
      piece(0,y,1024,h,dx,y);
    }
    // A restrained breathing motion in the shoulders, isolated from Yamato.
    for(let y=190;y<690;y+=Math.max(step,16)) {
      const h=Math.min(Math.max(step,16),690-y);
      const q=Math.sin(Math.PI*((y-190)/500));
      const dx=q*1.7*(1-cos(t*.00152));
      piece(0,y,1024,h,dx,y);
    }
    piece(0,690,1024,125);
    // The free right-hand mantle is deformed in narrow connected ribbons.
    // The sword and its hand stay fixed, left of the deformation boundary.
    for(let y=815;y<1285;y+=step) {
      const h=Math.min(step,1285-y);
      const u=(y-815)/470;
      const boundary=Math.max(655, (y-851)*1.24+320);
      const w=1024-boundary;
      const tension=Math.pow(Math.sin(Math.PI*u),1.4);
      const gust=tension*(8.5*sin(phase-4.8*u)+3.0*sin(phase*1.67-7.1*u)-3.6*wind);
      piece(0,y,boundary,h);
      if(w>0) piece(boundary,y,w,h,boundary,y,w+gust,h);
    }
    piece(0,1285,1024,251);
  }
  function resize() {
    const b=canvas.parentElement.getBoundingClientRect();
    if(!b.width||!b.height)return;
    const ratio=Math.min(devicePixelRatio||1,economical?1:2,1024/b.width);
    canvas.width=Math.max(1,Math.round(b.width*ratio));
    canvas.height=Math.max(1,Math.round(b.height*ratio));
    canvas.hidden=false;
    render(clock);
  }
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
  c.save();c.translate(266,851);c.rotate(.681);c.scale(2.44,2.44)
  c.lineCap='round';c.lineJoin='round'
  c.globalAlpha=k*.65;c.strokeStyle='#7136eeb6';c.lineWidth=1.20;c.stroke(far)
  c.globalAlpha=k*.23;c.strokeStyle='#924bff75';c.lineWidth=12;c.stroke(front)
  c.globalAlpha=k*.65;c.strokeStyle='#924bffb5';c.lineWidth=6.3;c.stroke(front)
  c.globalAlpha=k*.83;c.strokeStyle='#b47cfff0';c.lineWidth=1.68;c.stroke(front)
  c.globalAlpha=k*.44;c.strokeStyle='#b47cffc5';c.lineWidth=1.12;c.stroke(quiet)
  c.globalAlpha=k*.94;c.strokeStyle='#fffffff5';c.lineWidth=1.77+.20*smooth01((k-.58)/.39);c.stroke(hot)
  c.globalAlpha=k*.74;c.strokeStyle='#ded1ffde';c.lineWidth=1.31;c.stroke(forks)
  c.globalAlpha=k*.52;c.strokeStyle='#ffffffd5';c.lineWidth=.91;c.stroke(hairs)
  c.restore()
 }

  function render(t) {
    moveCharacter(t);
    if(!canvas.width||!canvas.height)return;
    c.setTransform(canvas.width/1024,0,0,canvas.height/1536,0,0);
    c.clearRect(0,0,1024,1536);
    // The quiet crimson filament is retained; old violet-white branches
    // periodically erupt along the same metal axis, not outside the scene.
    c.lineCap=c.lineJoin="round";
    c.beginPath();
    knots.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.globalAlpha=reduce.matches?.46:.48+.10*sin(t*.00155);
    c.lineWidth=5;c.strokeStyle="#b4144144";c.stroke();
    c.lineWidth=2.1;c.strokeStyle="#ec4362";c.stroke();
    c.globalAlpha=1;
    if(!reduce.matches && window.Path2D) lightning(t);
  }
  function tick(now) {
    frame=0;
    if(!visible||document.hidden||reduce.matches)return;
    if(stamp!==null)clock+=Math.min(54,Math.max(0,now-stamp));
    stamp=now;
    const interval=economical?50:33;
    if(now-last>=interval) {
      const start=performance.now();
      render(clock);last=now;
      slow=Math.max(0,slow+(performance.now()-start>17?1:-.5));
      if(slow>10&&!economical){economical=true;resize();}
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);frame=0;last=0;stamp=null;
    hero.classList.toggle("offscreen",!visible||document.hidden);
    if(visible&&!document.hidden) {
      render(clock);
      if(!reduce.matches)frame=requestAnimationFrame(tick);
    }
  }
  if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize",resize,{passive:true});
  if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  }).observe(hero);
  reduce.addEventListener?.("change",sync);
  document.addEventListener("visibilitychange",sync);
  resize();sync();
})();
