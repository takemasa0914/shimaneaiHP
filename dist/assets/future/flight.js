(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const trip = $(".trip"), guide = $("#guide"), dragon = $(".flight");
  const stories = all(".story"), landscapes = all(".view"), stops = all(".timeline a");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, still = reduced.matches, activeAnimations = [], lastChange = -Infinity;
  const hasDialog = () => !!$("dialog[open]");
  const fromHash = () => Math.max(0, stories.findIndex(el => "#" + el.id === location.hash));
  const ease = "cubic-bezier(.17,.75,.24,1)";
  function animate(el, frames, duration, delay = 0, easing = ease) {
    if (still || !el.animate) return;
    const anim = el.animate(frames, { duration, delay, easing, fill: "backwards" });
    activeAnimations.push(anim);
    return anim;
  }
  function cancelFlight() {
    for (const a of activeAnimations) a.cancel();
    activeAnimations = [];
    for (const view of landscapes) view.classList.remove("departing");
    for (const ghost of all(".flyby")) ghost.remove();
  }

  // Time flight: a foreground pass, a camera push, then an arrival from the horizon.
  function flyPast(direction) {
    const bounds = dragon.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden","true");
    ghost.append(dragon.firstElementChild.cloneNode());
    ghost.className = "flyby";
    Object.assign(ghost.style, {
      position:"absolute", left:bounds.left + "px", top:(bounds.top + window.scrollY) + "px",
      width:bounds.width + "px", pointerEvents:"none", zIndex:3, transformOrigin:"28% 48%"
    });
    ghost.firstElementChild.style.width = "100%";
    trip.append(ghost);
    const factor = Math.max(1, innerWidth / Math.max(1,bounds.width) * .56);
    const pass = animate(ghost, [
      {transform:"translate3d(0,0,0) scale(1)", opacity:1, offset:0},
      {transform:"translate3d(-6vw,5vh,0) rotate(-7deg) scale(" + (1.18*factor) + ")", opacity:1, offset:.36},
      {transform:"translate3d(-53vw," + (direction*5) + "vh,0) rotate(8deg) scale(" + (1.98*factor) + ")", opacity:1, offset:.72},
      {transform:"translate3d(-188vw,-39vh,0) rotate(22deg) scale(" + (2.55*factor) + ")", opacity:.1, offset:1}
    ], 930, 0, "cubic-bezier(.42,0,.78,.57)");
    if (pass) pass.onfinish = () => ghost.remove();
    else ghost.remove();
    burst = performance.now();
    arrive(630);
  }
  function arrive(delay) {
    animate(dragon, [
      {transform:"translate3d(36vw,-16vh,0) rotate(-16deg) scale(.16)",opacity:0,offset:0},
      {transform:"translate3d(19vw,-9vh,0) rotate(-13deg) scale(.52)",opacity:1,offset:.28},
      {transform:"translate3d(-1.4vw,1vh,0) rotate(2deg) scale(1.04)",opacity:1,offset:.8},
      {transform:"none",opacity:1}
    ], 1250, delay, "cubic-bezier(.18,.72,.24,1)");
  }
  function reveal(story, delay) {
    [...story.children].forEach((el,i) => animate(el, [
      {transform:"translateY(26px)",opacity:0}, {transform:"translateY(0)",opacity:1}
    ], 680, delay+i*64));
  }
  function go(to, {initial = false, write = true, focus = false} = {}) {
    if (!stories[to] || (to === current && !initial)) return;
    cancelFlight();
    const old = current, direction = to > old ? 1 : -1;
    const oldStoryFocused = stories[old].contains(document.activeElement);
    const oldNavHidden = document.activeElement === $(".scroll") || (to===3 && document.activeElement === $("#forward"));
    const move = !still && !!dragon.animate;
    if (!initial && move) flyPast(direction);
    current = to;
    lastChange = initial ? -Infinity : performance.now();
    const story = stories[to], view = landscapes[to];
    trip.dataset.page = String(to);
    trip.style.setProperty("--track", (100*to/(stories.length-1)) + "%");
    stories.forEach((section, i) => {
      section.hidden = i !== to;
      landscapes[i].classList.toggle("current",i === to);
      if (i === to) stops[i].setAttribute("aria-current","step");
      else stops[i].removeAttribute("aria-current");
    });
    if (write && location.hash !== "#" + story.id) history.pushState(null, "", "#" + story.id);
    if (!initial) {
      if (focus || oldStoryFocused || oldNavHidden) story.querySelector("h1,h2").focus({preventScroll:true});
      else $("#voice").textContent = (story.querySelector(".place")?.textContent || "いま") + " " + story.querySelector("h1,h2").textContent;
      if (window.scrollY) window.scrollTo(0,0);
      playChord(to);
    }
    if (!move) return;
    if (initial) {
      arrive(0);
      animate(view, [{transform:"scale(1.12)"},{transform:"none"}], 1950);
      reveal(story,60);
      return;
    }
    const leaving = landscapes[old];
    leaving.classList.add("departing");
    animate(leaving,[{transform:"scale(1)"},{transform:"scale(1.6)"}],950,0,"cubic-bezier(.5,0,.91,.58)");
    const entry = animate(view,[
      {transform:"scale(1.55) translateY(4%)",opacity:0},
      {transform:"scale(1.16) translateY(1%)",opacity:1,offset:.48},
      {transform:"none",opacity:1}
    ],1320,380);
    entry.onfinish = () => leaving.classList.remove("departing");
    reveal(story,640);
  }
  function step(distance) {
    if (!hasDialog() && performance.now()-lastChange > (still ? 120 : 680)) go(current + distance);
  }
  all('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const n = stories.findIndex(s => "#" + s.id === link.hash);
    if (n < 0) return;
    event.preventDefault();
    const fromGuide = guide.open;
    if (fromGuide) guide.close();
    if (fromGuide && n===current) stories[n].querySelector(".cta").focus({preventScroll:true});
    go(n,{focus:fromGuide});
  }));
  window.addEventListener("popstate",() => {
    $("dialog[open]")?.close();
    go(fromHash(),{write:false});
  });
  window.addEventListener("hashchange",() => go(fromHash(),{write:false}));
  dragon.onclick=()=>{
    if (still || performance.now()-burst<1800 || performance.now()-lastChange<1350) return;
    cancelFlight();
    flyPast(1);
    playChord(current);
    animate(landscapes[current],[
      {transform:"scale(1)"},{transform:"scale(1.12)",offset:.4},{transform:"none"}
    ],1850,0,"ease-in-out");
  };
  $("#back").onclick = () => go(current-1);
  $("#forward").onclick = $(".scroll").onclick = () => go(current+1);
  all("[data-lab]").forEach(btn => btn.onclick = () => window.openLab(+btn.dataset.lab));
  all(".guide-button").forEach(btn => btn.onclick = () => {
    const explore = btn.classList.contains("next");
    $("#research").open = explore;
    guide.showModal();
    guide.scrollTop = explore ? $("#research").offsetTop-12 : 0;
  });
  guide.addEventListener("click",e => {if(e.target === guide) guide.close()});
  document.addEventListener("keydown",e => {
    if (e.defaultPrevented || hasDialog() || e.altKey || e.metaKey || e.ctrlKey) return;
    let d = 0;
    if (["ArrowRight","ArrowDown","PageDown"].includes(e.key)) d=1;
    if (["ArrowLeft","ArrowUp","PageUp"].includes(e.key)) d=-1;
    if (e.key==="Home") d=-current;
    if (e.key==="End") d=stories.length-current-1;
    if (d) { e.preventDefault(); if (!e.repeat) go(current+d); }
  });
  function canReadMore(d) {
    return d>0 ? scrollY + innerHeight + 3 < document.documentElement.scrollHeight : scrollY>3;
  }
  let wheel = 0, wheelTime = 0, triggered = false;
  trip.addEventListener("wheel",e => {
    if (hasDialog() || e.ctrlKey || e.metaKey || Math.abs(e.deltaY)<Math.abs(e.deltaX) || canReadMore(e.deltaY)) return;
    const now = performance.now();
    if (now-wheelTime>175 || e.deltaY*wheel<0) {wheel=0;triggered=false}
    wheelTime = now;
    wheel += e.deltaY*(e.deltaMode ? 35 : 1);
    if (!triggered && Math.abs(wheel)>42) { triggered=true; step(Math.sign(wheel)); }
  }, {passive:true});
  let down;
  trip.addEventListener("touchstart",e => {
    down = e.touches.length===1 ? {x:e.touches[0].clientX, y:e.touches[0].clientY,scroll:scrollY} : null;
  },{passive:true});
  trip.addEventListener("touchcancel",()=>{down=null},{passive:true});
  trip.addEventListener("touchend",e => {
    if(!down || e.touches.length || window.visualViewport?.scale>1.03) return;
    const x = down.x-e.changedTouches[0].clientX, y = down.y-e.changedTouches[0].clientY;
    const horizontal = Math.abs(x)>Math.abs(y);
    const d = horizontal ? x : y;
    if (Math.abs(d)>47 && (horizontal || (!canReadMore(d) && Math.abs(scrollY-down.scroll)<5))) step(Math.sign(d));
    down=null;
  },{passive:true});

  // Soft pentatonic bells and air. No audio requests, playback starts on explicit opt-in.
  const sound = $("#sound");
  let audio, output, on = false, musicTimer;
  function tone(frequency, start, length, amplitude) {
    const source=audio.createOscillator(), env=audio.createGain();
    source.type="sine";
    source.frequency.value=frequency;
    env.gain.setValueAtTime(0,start);
    env.gain.linearRampToValueAtTime(amplitude,start+.06);
    env.gain.exponentialRampToValueAtTime(.0001,start+length);
    source.connect(env);env.connect(output);source.start(start);source.stop(start+length+.02);
  }
  function playChord(i) {
    if (!on || document.hidden) return;
    const now=audio.currentTime;
    const notes=[[293.66,440,587.33,659.25],[329.63,493.88,587.33,880],[220,329.63,440,739.99],[246.94,369.99,587.33,880]][i];
    notes.forEach((f,j) => {tone(f,now+j*.19,3.4,.07);tone(f*2,now+j*.19,1.7,.016)});
    tone(notes[0]/2,now,5,.066);
  }
  function toggleAudio(enabled) {
    on=enabled;
    clearInterval(musicTimer);
    if (output) {
      output.gain.cancelScheduledValues(audio.currentTime);
      output.gain.setTargetAtTime(on ? .52 : 0,audio.currentTime,.045);
    }
    if (on) {
      playChord(current);
      musicTimer=setInterval(()=>playChord(current),9600);
    }
    sound.setAttribute("aria-pressed",String(on));
    sound.setAttribute("aria-label",on?"音をオフにする":"音をオンにする");
    sound.querySelector("b").textContent=on?"ON":"OFF";
  }
  if (!window.AudioContext && !window.webkitAudioContext) sound.hidden=true;
  sound.onclick=async () => {
    if(on){toggleAudio(false);return}
    try {
      if(!audio){
        audio=new (window.AudioContext || window.webkitAudioContext)();
        output=audio.createGain();output.gain.value=0;output.connect(audio.destination);
      }
      await audio.resume();
      toggleAudio(true);
    } catch { toggleAudio(false); sound.hidden=true }
  };

  // Depth-dependent particles, wind lines and the long orbit of the dragon.
  const canvas=$("#wind"), ctx=canvas.getContext("2d");
  const random=(a,b)=>a+Math.random()*(b-a);
  let w,h,raf=0,previous=0,t=0,burst=-Infinity, mx=0,my=0,px=0,py=0;
  const stars=Array.from({length:68},(_,i)=>({
    x:Math.random(),y:Math.random(),v:random(.35,1),phase:random(0,6.28),spark:i%7===0
  }));
  const rays=Array.from({length:96},()=>({a:random(0,Math.PI*2),v:random(.18,1.28),length:random(.06,.43)}));
  function scaleCanvas() {
    w=trip.clientWidth;h=trip.clientHeight;
    const scale=Math.min(1.6,devicePixelRatio||1);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    ctx?.setTransform(scale,0,0,scale,0,0);
  }
  new ResizeObserver(scaleCanvas).observe(trip);
  trip.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse"){mx=e.clientX/w-.5;my=e.clientY/h-.5}
  },{passive:true});
  trip.addEventListener("pointerleave",()=>{mx=my=0});
  function glitter(now) {
    if (!ctx) return;
    ctx.clearRect(0,0,w,h);
    for (const dust of stars) {
      const {x,y,v,phase,spark}=dust;
      const dx=((x+t*.018*v+1)%1)*w, dy=((y+2-(t*.023*v)%1)%1)*h+Math.sin(t*.9+phase)*8;
      const bright=.5+.5*Math.sin(phase+t*1.65);
      ctx.globalAlpha=bright*v*(spark ? .95 : .75);
      ctx.fillStyle=spark?"#fff2ab":"#fff";
      if(spark){
        const size=(2+6*bright)*v;
        ctx.beginPath();
        ctx.moveTo(dx-size,dy);ctx.quadraticCurveTo(dx,dy,dx,dy-size*1.45);
        ctx.quadraticCurveTo(dx,dy,dx+size,dy);ctx.quadraticCurveTo(dx,dy,dx,dy+size*1.45);
        ctx.quadraticCurveTo(dx,dy,dx-size,dy);ctx.fill();
      }else{
        ctx.beginPath();ctx.arc(dx,dy,.45+1.35*v,0,Math.PI*2);ctx.fill();
      }
    }
    const p=(now-burst)/1340;
    if (p>=0 && p<1) {
      const power=Math.sin(p*Math.PI)**2;
      ctx.save();ctx.translate(w*.57,h*.44);
      ctx.globalAlpha=.35*power;
      const glow=ctx.createRadialGradient(0,0,0,0,0,Math.max(w,h)*.74);
      glow.addColorStop(0,"#fffde3");glow.addColorStop(.46,"#92d8ff");glow.addColorStop(1,"#309ce000");
      ctx.fillStyle=glow;ctx.fillRect(-w,-h,2*w,2*h);
      for(const ray of rays){
        const x=Math.cos(ray.a)*w,y=Math.sin(ray.a)*h,r=.035+ray.v*p*p*1.5;
        ctx.strokeStyle=ray.v<.67?"#fff1ac":"#f6ffff";
        ctx.globalAlpha=power*.69;
        ctx.lineWidth=ray.v*1.9;
        ctx.beginPath();ctx.moveTo(x*r,y*r);ctx.lineTo(x*(r+ray.length*power),y*(r+ray.length*power));ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function tick(now) {
    if(still || document.hidden) return;
    raf=requestAnimationFrame(tick);
    const dt=Math.min(65,now-previous);
    if(dt<23) return;
    previous=now;
    if(hasDialog()) return;
    t+=dt/1000;
    px+=(mx-px)*.09;py+=(my-py)*.09;
    landscapes[current].style.setProperty("--x",(-px*w*.016).toFixed(2)+"px");
    landscapes[current].style.setProperty("--y",(-py*h*.016).toFixed(2)+"px");
    const sway=Math.sin(t*.71), lift=Math.sin(t*1.12);
    const dx=current ? (Math.sin(.56*t)*(w>h ? .032 : .049)+px*.025)*w : (sway*.012+px*.019)*w;
    const dy=(lift*.012+py*.026)*h;
    const bank=lift*1.3+Math.cos(t*.65)*1.25;
    const depth=current ? .92+.13*Math.cos(t*.56) : 1+.02*Math.sin(t*.93);
    dragon.style.transform="translate3d("+dx.toFixed(2)+"px,"+dy.toFixed(2)+"px,0) rotate("+bank.toFixed(2)+"deg) scale("+depth.toFixed(3)+")";
    glitter(now);
  }
  function updateMotion() {
    cancelAnimationFrame(raf);
    document.body.classList.toggle("still",still);
    dragon.disabled=still;
    const label=still?"動きを再開する":"動きを止める";
    $("#motion").setAttribute("aria-label",label);$("#motion").title=label;
    if(still){
      cancelFlight();dragon.style.transform="";burst=-Infinity;
      landscapes.forEach(v=>{v.style.removeProperty("--x");v.style.removeProperty("--y")});ctx?.clearRect(0,0,w,h);
    }else if(!document.hidden) raf=requestAnimationFrame(tick);
  }
  $("#motion").onclick=()=>{still=!still;updateMotion()};
  reduced.addEventListener("change",e=>{still=e.matches;updateMotion()});
  document.addEventListener("visibilitychange",()=>{
    if(on && audio) (document.hidden ? audio.suspend() : audio.resume()).catch(()=>toggleAudio(false));
    updateMotion();
  });
  scaleCanvas();
  updateMotion();
  go(fromHash(),{initial:true,write:false});
})();

