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
    maneuver=null;
    trail.length=0;
  }

  // Each pose is a point in the scene: centre x/y, apparent length, bank, heading.
  // Headings change in the distance, keeping turns out of the foreground.
  const circuits = [
    // Return over the lake and skim the shore.
    [[.77,.35,.56,0,0],[.73,.37,.54,-1,0],[.74,.32,.50,5,0],[.68,.28,.34,13,0],[.53,.17,.16,8,0],[.38,.14,.08,0,48],[.47,.16,.11,7,180],[.65,.36,.16,14,180],[.81,.59,.21,-3,180],[.98,.47,.17,-20,180],[1.13,.32,.17,-8,160],[1.08,.25,.33,-3,0],[.89,.29,.46,-8,0]],
    // Bird's-eye view: descend to water level and climb with the swans.
    [[.49,.18,.15,0,0],[.37,.16,.12,4,0],[.19,.22,.10,-11,0],[-.09,.35,.12,-12,0],[-.13,.75,.18,0,175],[.19,.83,.13,-3,180],[.51,.77,.12,-13,180],[.64,.62,.09,-25,180],[.60,.46,.10,38,0],[.55,.29,.14,25,0]],
    // Trace the terraces in a zigzag.
    [[.57,.20,.18,0,0],[.37,.16,.12,9,0],[.18,.18,.08,-4,0],[.27,.21,.11,8,180],[.49,.27,.13,7,180],[.67,.33,.105,0,180],[.64,.38,.09,-6,0],[.53,.42,.12,0,0],[.51,.31,.08,23,48],[.64,.23,.11,-16,180],[.72,.18,.07,-7,150]],
    // A broad orbit over the Oki channel.
    [[.69,.25,.27,0,0],[.54,.37,.20,-18,0],[.51,.64,.12,-26,0],[.48,.76,.064,0,95],[.62,.73,.10,-3,180],[.77,.64,.14,-17,180],[.91,.45,.10,-22,180],[1.09,.24,.13,-24,180],[1.14,.12,.20,0,0],[.89,.17,.23,-9,0]],
    // A miniature orbit around the model village.
    [[.43,.16,.13,0,0],[.36,.18,.10,-10,0],[.42,.49,.09,15,180],[.56,.68,.075,-7,180],[.73,.78,.12,9,180],[.91,.76,.17,-16,180],[.96,.57,.08,-29,120],[.84,.59,.095,-5,0],[.65,.53,.09,13,0],[.53,.30,.10,28,0]]
  ];
  const verticalCircuits = [
    [[.59,.238,1,0,0],[.55,.25,.98,-2,0],[.57,.225,.96,6,0],[.43,.18,.52,12,0],[.12,.16,.29,-5,0],[-.17,.22,.22,-20,0],[-.22,.41,.3,0,180],[.31,.37,.21,-9,180],[.69,.29,.24,-20,180],[1.26,.18,.41,-4,180],[1.38,.15,.62,2,0],[.94,.2,.81,-6,0]],
    [[.20,.16,.27,0,0],[-.19,.2,.31,-13,0],[-.19,.34,.25,0,180],[.19,.37,.19,0,180],[.43,.30,.18,-21,180],[.74,.19,.25,-17,180],[1.19,.14,.26,0,180],[1.24,.13,.29,0,0],[.76,.17,.24,-5,0],[.45,.15,.21,7,0]],
    [[.24,.17,.31,0,0],[.1,.21,.21,-15,0],[.09,.27,.16,6,125],[.36,.29,.16,4,180],[.57,.26,.18,-8,180],[.59,.2,.12,5,80],[.43,.16,.19,9,0]],
    [[.39,.17,.46,0,0],[.12,.25,.27,-18,0],[-.19,.4,.25,-19,0],[-.1,.46,.17,0,180],[.28,.41,.21,-14,180],[.64,.31,.21,-22,180],[.9,.19,.18,-23,180],[.85,.13,.24,9,0],[.62,.14,.36,-5,0]],
    [[.18,.15,.23,0,0],[-.2,.21,.26,-26,0],[-.18,.3,.20,0,180],[.24,.31,.17,5,180],[.62,.32,.15,-5,180],[.95,.28,.2,-12,180],[1.13,.16,.26,-27,180],[1.14,.14,.22,0,0],[.73,.13,.2,0,0],[.48,.14,.17,-4,0]]
  ];
  // Independent routes for screen changes and for successive taps.
  const tricks = [
    [[.42,.56,.58,-24,0],[-.57,.89,1.08,-10,0],[-.4,.64,.34,-10,180],[.34,.49,.19,-12,180],[.86,.24,.11,-16,180],[1.16,.18,.17,0,180],[1.17,.19,.22,0,0]],
    [[.25,.10,.18,22,0],[-.32,-.11,.3,29,0],[-.34,.68,.42,3,180],[.40,.73,.81,-5,180],[1.48,.35,.89,-21,180],[1.3,.13,.4,-8,0]],
    [[.43,.44,.21,-25,0],[.32,.74,.12,-19,0],[.36,.81,.1,10,180],[.78,.58,.29,-24,180],[1.46,-.14,.73,-39,180],[1.39,-.09,.59,0,0],[.78,.15,.42,-11,0]],
    [[.25,.21,.15,-14,0],[.12,.47,.13,-21,0],[.14,.71,.1,4,175],[.53,.75,.2,-4,180],[.93,.54,.13,-26,180],[.92,.26,.09,31,0],[.6,.14,.13,9,0]],
    [[.52,.47,.28,-15,0],[.35,.65,.31,-17,0],[.19,.72,.12,0,56],[.34,.61,.14,-25,180],[.7,.37,.32,-17,180],[1.35,.14,.6,-16,180],[1.43,.17,.65,0,0]]
  ];
  // Hermite interpolation, with zero tangent at the beginning and end of a one-off flight.
  function follow(path, position, loop) {
    const count=path.length;
    const fetch=i=>path[loop ? (i+count)%count : Math.min(count-1,Math.max(0,i))];
    const index=Math.floor(position), f=position-index;
    const a=fetch(index-1), b=fetch(index), c=fetch(index+1), d=fetch(index+2);
    return b.map((v,n)=>{
      if(n===4) return v+(c[n]-v)*f*f*(3-2*f);
      const m0=!loop&&index===0 ? 0 : (c[n]-a[n])*.42;
      const m1=!loop&&index===count-2 ? 0 : (d[n]-v)*.42;
      return v+f*(m0+f*(3*(c[n]-v)-2*m0-m1+f*(2*(v-c[n])+m0+m1)));
    });
  }
  let maneuver=null, phase=0, lastPose=null, tap=0, sceneTime=0;
  const trail=[];
  const circuit=()=> (w>h ? circuits : verticalCircuits)[current];
  const safeWidth=()=>Math.min(w,h*1.9);
  function prepareRoute(kind,mode) {
    const end=circuit()[0], start=lastPose || end;
    const fly=tricks[kind];
    const middle=mode==="intro" ? [[1.29,.02,.2,-16,0],[.98,.12,.29,-10,0]] : fly;
    const duration=mode==="intro" ? 1.25 : mode==="tap" ? 3.25 : 2.23;
    maneuver={path:[...(mode==="intro"?[]:[start]),...middle,end],elapsed:0,duration};
    phase=sceneTime=0;trail.length=0;
    if(mode!=="intro") burst=performance.now();
  }
  function steer(dt) {
    let pose;
    if(maneuver) {
      const m=maneuver;
      m.elapsed+=dt;
      pose=follow(m.path,Math.min(1,m.elapsed/m.duration)*(m.path.length-1),false);
      if(m.elapsed>=m.duration) maneuver=null;
    } else {
      const path=circuit();
      sceneTime+=dt;
      if(current || sceneTime>3.6) phase=(phase+dt/[1.38,1.19,1.15,1.59,1.4][current])%path.length;
      pose=follow(path,phase,true);
    }
    lastPose=pose;
    const [x,y,size,bank,yaw]=pose;
    const width=safeWidth()*size;
    const dx=(x+px*.023)*w,dy=(y+py*.021+.008*Math.sin(t*1.7))*h;
    const angle=bank+2*Math.cos(t*1.24);
    const zoom=width/baseWidth;
    dragon.style.transform="translate3d("+(dx-baseX).toFixed(1)+"px,"+(dy-baseY).toFixed(1)+"px,0) rotate("+angle.toFixed(2)+"deg) rotateY("+yaw.toFixed(2)+"deg) scale("+zoom.toFixed(3)+")";
    // A short, fading wake makes direction visible even at small scales.
    const pathSpeed = trail.length ? Math.hypot(dx-trail.at(-1).x,dy-trail.at(-1).y) : 0;
    if(pathSpeed>1 || !trail.length) trail.push({x:dx,y:dy,life:t});
    while(trail.length && t-trail[0].life>.62)trail.shift();
  }
  function wake(){
    if(!trail.length)return;
    ctx.save();
    ctx.lineCap="round";
    const gold=current===2 || current===4;
    ctx.strokeStyle=gold ? "#ffe29a" : "#c8f7ff";
    for(let i=1;i<trail.length;i++){
      const a=trail[i-1],b=trail[i];
      const life=Math.max(0,1-(t-a.life)/.62);
      ctx.globalAlpha=life*.58;
      ctx.lineWidth=.65+life*(maneuver?2.3:1.1);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    ctx.restore();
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
    const oldNavHidden = document.activeElement === $(".scroll") || (to===stories.length-1 && document.activeElement === $("#forward"));
    const move = !still && !!dragon.animate;

    if (to===4 && old>=1 && old<=3) chooseTheme(old-1);
    current = to;
    lastChange = initial ? -Infinity : performance.now();
    const story = stories[to], view = landscapes[to];
    // The last three scenes are full-screen, so native lazy loading alone
    // would fetch them on arrival. Keep one scene ahead of the reader.
    for (const scene of [view, landscapes[to + 1], landscapes[to - 1]]) {
      const image = scene?.querySelector("img[data-landscape]");
      if (image) {
        image.src = image.dataset.landscape;
        image.removeAttribute("data-landscape");
      }
    }
    trip.dataset.page = String(to);
    trip.style.setProperty("--track", (100*to/(stories.length-1)) + "%");
    stories.forEach((section, i) => {
      section.hidden = i !== to;
      landscapes[i].classList.toggle("current",i === to);
      if (i === to) stops[i].setAttribute("aria-current","step");
      else stops[i].removeAttribute("aria-current");
    });
    positionBase();
    if(move) {
      prepareRoute(initial ? 0 : (direction===1 ? to : (to+2)%tricks.length), initial?"intro":"change");
      steer(0);
    }
    if (write && location.hash !== "#" + story.id) history.pushState(null, "", "#" + story.id);
    if (!initial) {
      if (focus || oldStoryFocused || oldNavHidden) story.querySelector("h1,h2").focus({preventScroll:true});
      else $("#voice").textContent = (story.querySelector(".place")?.textContent || "いま") + " " + story.querySelector("h1,h2").textContent;
      if (window.scrollY) window.scrollTo(0,0);
      playChord(to);
    }
    if (!move) return;
    if (initial) {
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
    const dialog = $("dialog[open]");
    const fromGuide = !!dialog;
    if (dialog) dialog.close();
    if (n===current) stories[n].querySelector(".cta").focus({preventScroll:true});
    go(n,{focus:fromGuide || n===4});
  }));
  window.addEventListener("popstate",() => {
    $("dialog[open]")?.close();
    go(fromHash(),{write:false});
  });
  window.addEventListener("hashchange",() => go(fromHash(),{write:false}));
  dragon.onclick=()=>{
    if (still || performance.now()-burst<550) return;
    cancelFlight();
    prepareRoute((current+1+tap++)%tricks.length,"tap");
    playChord(current);
    animate(landscapes[current],[
      {transform:"scale(1)"},{transform:"scale(1.12)",offset:.4},{transform:"none"}
    ],1850,0,"ease-in-out");
  };
  $("#back").onclick = () => go(current-1);
  $("#forward").onclick = $(".scroll").onclick = () => go(current+1);
  all("[data-lab]").forEach(btn => btn.onclick = () => window.openLab(+btn.dataset.lab));
  all(".guide-button").forEach(btn => btn.onclick = () => {
    $("#research").open=false;
    guide.showModal();
    guide.scrollTop=0;
  });
  guide.addEventListener("click",e => {if(e.target === guide) guide.close()});
  for(const b of all(".insight,.qr-open")){
    b.onclick=()=>{
      const reader=document.getElementById(b.getAttribute("aria-controls"));
      reader.showModal();
      reader.scrollTop=0;
    };
  }
  for(const d of all("dialog.reader")) d.onclick=e=>{ if(e.target===d) d.close() };
  for(const b of all("[data-try]")) b.onclick=()=>{
    b.closest("dialog").close();
    stories[current].querySelector(".cta").focus({preventScroll:true});
    window.openLab(+b.dataset.try);
  };
  const themes=[
    "鳴き声を集めて、渡り鳥が戻ってくる時期を予想しよう。",
    "田んぼの水が減ったとき、農家に知らせる仕組みをつくろう。",
    "部活の後も島に帰れるように、船とバスの乗り継ぎを考えよう。"
  ];
  const choices=all(".ideas button");
  function chooseTheme(i) {
    choices.forEach((b,n)=>b.setAttribute("aria-pressed",String(n===i)));
    $("#idea").textContent=themes[i];
    const subject=encodeURIComponent("未来の旅を見て ｜ "+choices[i].textContent+"ことに興味があります");
    $("#mail").href="mailto:takemasa@shimaneai.com?subject="+subject;
  }
  choices.forEach((b,i)=>b.onclick=()=>chooseTheme(i));
  chooseTheme(0);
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
    const notes=[[293.66,440,587.33,659.25],[329.63,493.88,587.33,880],[220,329.63,440,739.99],[246.94,369.99,587.33,880],[293.66,369.99,440,587.33]][i];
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
  let baseX,baseY,baseWidth;
  function positionBase(){
    baseWidth=Math.max(1,dragon.offsetWidth);
    baseX=dragon.offsetLeft+baseWidth/2;
    baseY=dragon.offsetTop+dragon.offsetHeight/2;
  }
  function scaleCanvas() {
    w=trip.clientWidth;h=trip.clientHeight;
    positionBase();
    trail.length=0;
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
    wake();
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
    if(dt<14) return;
    previous=now;
    if(hasDialog()) return;
    t+=dt/1000;
    px+=(mx-px)*.09;py+=(my-py)*.09;
    landscapes[current].style.setProperty("--x",(-px*w*.016).toFixed(2)+"px");
    landscapes[current].style.setProperty("--y",(-py*h*.016).toFixed(2)+"px");
    steer(dt/1000);
    glitter(now);
  }
  function updateMotion() {
    cancelAnimationFrame(raf);
    document.body.classList.toggle("still",still);
    dragon.disabled=still;
    const label=still?"動きを再開する":"動きを止める";
    $("#motion").setAttribute("aria-label",label);$("#motion").title=label;
    if(still){
      cancelFlight();dragon.style.transform="";burst=-Infinity;lastPose=null;sceneTime=phase=0;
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
