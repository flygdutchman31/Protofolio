// Fine crimson current along the supplied 1024×1536 Yamato image.
// Non-destructive layer: the original pixels stay untouched, including the hair and coat.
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
  let visible = true, frame = 0, last = 0, started = 0;
  const knots = [[266,851],[320,895],[377,941],[433,985],[487,1030],[544,1075],[600,1120],[655,1165],[710,1210],[760,1252],[802,1283]];
  function resize() {
    const b = canvas.parentElement.getBoundingClientRect();
    if (!b.width || !b.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2, 1024 / b.width);
    canvas.width = Math.max(1, Math.round(b.width * ratio));
    canvas.height = Math.max(1, Math.round(b.height * ratio));
    canvas.hidden = false;
    render(performance.now());
  }
  function render(now) {
    if (!canvas.width || !canvas.height) return;
    ctx.setTransform(canvas.width / 1024, 0, 0, canvas.height / 1536, 0, 0);
    ctx.clearRect(0, 0, 1024, 1536);
    const t = reduce.matches ? 0 : (now - started) / 1000;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    knots.forEach(([x,y], i) => {
      const offset = 2.1 * Math.sin(i * 3.14 + t * 1.5);
      if (i === 0) ctx.moveTo(x,y+offset); else ctx.lineTo(x,y+offset);
    });
    ctx.globalAlpha = .68 + .16 * Math.sin(t * 1.55);
    ctx.lineWidth = 7; ctx.strokeStyle = "#aa163758"; ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#fd4164"; ctx.stroke();
    ctx.lineWidth = .85; ctx.strokeStyle = "#fff5f7"; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || reduce.matches) return;
    if (now - last >= 44) { render(now); last = now; }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    hero.classList.toggle("offscreen", !visible || document.hidden);
    if (visible && !document.hidden) {
      render(performance.now());
      if (!reduce.matches) frame = requestAnimationFrame(tick);
    }
  }
  started = performance.now();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize", resize, {passive:true});
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; sync();
  }).observe(hero);
  reduce.addEventListener?.("change", sync);
  document.addEventListener("visibilitychange", sync);
  resize(); sync();
})();
