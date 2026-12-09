function groveScene(canvas,onNote) {
 const c=canvas.getContext("2d"),sky=document.createElement("canvas"),s=sky.getContext("2d"),TAU=2*Math.PI;
 function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
 const r=random(3245),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pt=(a,w,y)=>[w*Math.cos(a),y,w*Math.sin(a)],shade=(rgb,q)=>"rgb("+rgb.map(v=>Math.round(clamp(v*q,0,255))).join(",")+")";
 const faces=[],lines=[],bulbs=[],items=[],dust=[];let hits=[],W=1,H=1,dpr=1,angle=-.55,tilt=.19,depth=20,camX=0,camZ=0,grow=1,goal=1,selected="",pulse=0,last=0,frame,visible=true;
 const add=(v,col,tree=false)=>faces.push({v,col,tree}),line=(v,col,tree=false)=>lines.push({v,col,tree});
 const rings=[],nn=31,rad=Array.from({length:nn},()=>.88+.23*r());
 for(const [w,y] of [[1,-2.95],[2.9,-1.95],[3.75,-.59],[4.12,-.11],[3.97,.12],[2.60,.22]]) {
  const ring=[];for(let i=0;i<nn;i++){const a=i*TAU/nn,rr=w*rad[i]*(.99+.05*r());ring.push([rr*Math.cos(a),y+(r()-.5)*(y<-.5?.47:.14),.78*rr*Math.sin(a)]);}rings.push(ring);
 }
 const terrain=[[56,48,69],[66,61,84],[60,76,85],[72,109,111],[81,119,111]];
 rings.slice(0,-1).forEach((ring,k)=>ring.forEach((p,i)=>{const j=(i+1)%nn,b=ring[j],u=rings[k+1][i],v=rings[k+1][j],q=.7+.45*r();add([p,b,u],shade(terrain[k],q));add([b,u,v],shade(terrain[k],q+.16));if(k===1&&i%4===0)line([p,u],"#84789e");}));
 rings.at(-1).forEach((p,i)=>add([p,rings.at(-1)[(i+1)%nn],[0,.24,0]],shade([76,107,104],.81+.29*r())));
 function stone(x,y,z,w,h,base){const corners=[],waist=[];for(let i=0;i<5;i++){const a=i*TAU/5;corners.push([x+Math.cos(a)*w*.7,y,z+Math.sin(a)*w*.7]);waist.push([x+Math.cos(a)*w+.08*h,y+h*.57,z+Math.sin(a)*w]);}for(let i=0;i<5;i++){let j=(i+1)%5;add([corners[i],corners[j],waist[j],waist[i]],shade(base,.53+.1*i));add([waist[i],waist[j],[x+h*.14,y+h,z]],shade(base,.75+.13*i));}}
 for(const [x,z,h,b]of [[-2.45,1.12,1,[171,144,218]],[2.62,.7,1.32,[165,144,211]],[2.85,-1,.76,[119,184,172]],[-1.8,-2,.75,[104,185,176]],[-.85,2.35,.70,[173,153,216]]]){stone(x,.2,z,h*.19,h,b);stone(x-.30,.20,z+.13,h*.15,h*.59,b);stone(x+.18,.2,z-.22,h*.12,h*.45,b);}
 for(let i=0;i<22;i++){const p=pt(r()*TAU,2.45+r()*1.10,.23);stone(p[0],p[1],p[2]*.77,.08+r()*.17,.05+r()*.10,[114,135,127]);}
 for(let i=0;i<8;i++)stone(.38+Math.sin(i*.61)*.49,.24,.4+i*.34,.24,.07,[161,164,149]);
 for(let i=0;i<10;i++){const a=i*TAU/10,b=(i+1)*TAU/10;add([pt(a,.36,.2),pt(b,.36,.2),pt(b,.11,5.5),pt(a,.11,5.5)],shade([96,75,61],.64+r()*.57),true);}
 for(let k=0;k<9;k++){let f=k/9,n=23-k,y=.92+k*.52,w=2.35*(1-f)**.84;for(let i=0;i<n;i++){
   let a=i*TAU/n+k*1.72+(r()-.5)*.07,rr=w*(.88+.23*r()),b=y+(r()-.5)*.22,spread=TAU/n*.8;
   let root=pt(a,rr*.12,b+1.1*(1-.42*f)),left=pt(a-spread,rr*.74,b+.09),right=pt(a+spread,rr*.73,b+.08),ridge=pt(a,rr*.66,b+.36),tip=pt(a,rr,b-.10);
   let base=[45+43*f,105+66*f,105+54*f],q=.8+.22*Math.cos(a+.7)+.16*r();
   add([root,left,ridge],shade(base,q),true);add([root,right,ridge],shade(base,q*1.25),true);add([ridge,left,tip],shade(base,.92*q),true);add([ridge,right,tip],shade(base,1.34*q),true);
   add([left,pt(a-spread*.48,rr*.90,b-.14),tip],shade(base,q*.71),true);add([right,pt(a+spread*.51,rr*.93,b-.09),tip],shade(base,q*.83),true);
 }}
 const radius=y=>Math.max(.14,2.25*(1-(y-.99)/5.45));
 const filament=t=>{let y=1.03+t*4.9,a=TAU*3.7*t-.68;return pt(a,radius(y)*1.05+.12,y);};
 for(let i=0;i<155;i++){line([filament(i/155),filament((i+1)/155)],"#d5b579",true);if(i%3===0)bulbs.push({v:[filament(i/155)],tree:true,type:"bulb",col:"#ffdc94",size:.035});}
 bulbs.push({v:[[0,6.13,0]],tree:true,type:"star",size:.31,col:"#ffdda0"});
 for(let i=0;i<49;i++)dust.push([...pt(r()*TAU,1.8+r()*3.5,-1+r()*7),r()*TAU]);
 function star(ctx,x,y,radius){ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,k=i%2?.29:1;ctx[i?"lineTo":"moveTo"](x+Math.cos(a)*radius*k,y+Math.sin(a)*radius*k);}ctx.closePath();ctx.fill();}
 function resize(){const box=canvas.getBoundingClientRect();W=Math.max(180,box.width);H=Math.max(260,box.height);dpr=Math.min(1.6,devicePixelRatio||1);canvas.width=sky.width=W*dpr;canvas.height=sky.height=H*dpr;s.setTransform(dpr,0,0,dpr,0,0);const grad=s.createLinearGradient(0,0,0,H);[[0,"#0a1323"],[.34,"#24334a"],[.60,"#766578"],[.74,"#495269"],[1,"#152837"]].forEach(([t,col])=>grad.addColorStop(t,col));s.fillStyle=grad;s.fillRect(0,0,W,H);
   const halo=s.createRadialGradient(W*.67,H*.49,0,W*.67,H*.49,W*.37);halo.addColorStop(0,"#d5b5a44f");halo.addColorStop(1,"#a999ad00");s.fillStyle=halo;s.fillRect(0,0,W,H);
   const sr=random(981);for(let i=0;i<250;i++){let x=sr()*W,y=sr()*H*.68,v=sr();s.fillStyle="rgba(236,235,232,"+(.25+v*.65)+")";if(v>.96)star(s,x,y,2.6);else s.fillRect(x,y,1+v*.4,1+v*.4);}
   paintMatsueShore(s,W,H,random);
   const veil=s.createLinearGradient(0,0,W,0);veil.addColorStop(0,"#09132561");veil.addColorStop(.4,"#10182b25");veil.addColorStop(1,"#070f180a");s.fillStyle=veil;s.fillRect(0,0,W,H);
   paint(performance.now());
 }
 function cam(p,tree){const f=tree?grow:1,x=p[0]*f-camX,y=p[1]*f,z=p[2]*f-camZ,ca=Math.cos(angle),sa=Math.sin(angle),rx=x*ca-z*sa,rz=x*sa+z*ca,ct=Math.cos(tilt),st=Math.sin(tilt),zz=rz*ct+y*st,small=W<575,unit=small?Math.min(W*.085,H*.073):Math.min(W*.060,H*.075),scale=20*unit/(depth-zz);return [(small?.54:.579)*W+rx*scale,(small?.665:.66)*H-(y*ct-rz*st)*scale,zz,scale];}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+"ac");g.addColorStop(.26,col+"55");g.addColorStop(1,col+"00");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 function draw(t) {
  frame=requestAnimationFrame(draw);
  if (!visible || document.hidden || t-last<39) return;
  last=t;
  paint(t);
 }
 function paint(t){grow+=(goal-grow)*(reduce?1:.14);c.setTransform(dpr,0,0,dpr,0,0);c.drawImage(sky,0,0,W,H);let list=[];hits=[];
  function project(o,type){let v=o.v.map(p=>cam(p,o.tree));list.push({o,v,type,z:v.reduce((n,p)=>n+p[2],0)/v.length});}
  faces.forEach(o=>project(o,"face"));lines.forEach(o=>project(o,"line"));bulbs.forEach(o=>project(o,o.type));items.forEach(o=>project(o,"note"));list.sort((a,b)=>a.z-b.z);
  for(const {v,o,type}of list){const [x,y,,k]=v[0];if(type==="face"||type==="line"){c.beginPath();c.moveTo(x,y);for(const p of v.slice(1))c.lineTo(p[0],p[1]);if(type==="face"){c.closePath();c.fillStyle=o.col;c.fill();}c.lineWidth=type==="face"?.45:.75;c.strokeStyle=o.col;c.stroke();continue;}
   const rr=Math.max(type==="note"?3:.8,k*o.size);glow(x,y,rr*(type==="star"?4.5:3.2),o.col);c.fillStyle=o.col;
   if(type==="star"){star(c,x,y,rr);c.fillStyle="#fff5d5";star(c,x,y,rr*.52);}
   else if(type==="bulb"){c.fillRect(x-.65*rr,y-.65*rr,rr*1.3,rr*1.3);}
   else{c.strokeStyle="#dcbf8a";c.beginPath();c.moveTo(x,y-rr*2.25);c.lineTo(x,y-rr*.87);c.stroke();c.fillStyle=o.col;c.beginPath();c.moveTo(x,y-rr*1.26);c.lineTo(x+rr*.78,y);c.lineTo(x,y+rr*1.26);c.lineTo(x-rr*.78,y);c.closePath();c.fill();c.fillStyle="#ffffff88";c.beginPath();c.moveTo(x,y-rr*1.26);c.lineTo(x,y+rr*.55);c.lineTo(x-rr*.78,y);c.fill();hits.push({x,y,id:o.id,rr:Math.max(11,rr*1.6)});if(t<pulse&&o.id===selected){c.strokeStyle="#ffe3a7";c.beginPath();c.arc(x,y,rr+5+(1-(pulse-t)/1300)*20,0,TAU);c.stroke();}}
  }
  for(const p of dust){const a=reduce?0:t*.0003;let [x,y]=cam([p[0]+.10*Math.sin(a+p[3]),p[1]+.08*Math.cos(a+p[3]),p[2]],false);c.fillStyle="#f3d99e";c.globalAlpha=.42+.32*Math.sin(a+p[3]);star(c,x,y,1.3);c.globalAlpha=1;}
 }
 new ResizeObserver(resize).observe(canvas);resize();if(window.IntersectionObserver)new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(canvas);frame=requestAnimationFrame(draw);
 const fingers=new Map();let travel=0,pinch=0;
 canvas.onpointerdown=e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);travel=0;if(fingers.size===2){const [a,b]=[...fingers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);travel=99;}};
 canvas.onpointermove=e=>{const p=fingers.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);travel+=Math.abs(dx)+Math.abs(dy);if(fingers.size===1){angle+=dx*.009;tilt=clamp(tilt+dy*.003,-.05,.54);}else{const [a,b]=[...fingers.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]);depth=clamp(depth-(l-pinch)*.05,14,30);pinch=l;}};
 canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(travel>6)return;const box=canvas.getBoundingClientRect();const h=hits.slice().reverse().find(h=>Math.hypot(h.x-e.clientX+box.left,h.y-e.clientY+box.top)<h.rr);if(h)onNote(h.id);};canvas.onpointercancel=e=>fingers.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();depth=clamp(depth+Math.sign(e.deltaY)*.7,14,30);};
 function move(dir){if(dir==="home"){angle=-.55;tilt=.19;depth=20;camX=camZ=0;}else if(dir==="forward"||dir==="back"){const step=dir==="forward"?-.35:.35;camX=clamp(camX+Math.sin(angle)*step,-3,3);camZ=clamp(camZ+Math.cos(angle)*step,-3,3);depth=clamp(depth+step*.75,14,30);}else {const step=dir==="left"?-.4:.4;camX=clamp(camX+Math.cos(angle)*step,-3,3);camZ=clamp(camZ-Math.sin(angle)*step,-3,3);}}
 canvas.onkeydown=e=>{const dir={ArrowUp:"forward",w:"forward",ArrowDown:"back",s:"back",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"}[e.key];if(dir){e.preventDefault();move(dir);}};
 return {move,update(notes,lv,id){items.length=0;notes.forEach((n,i)=>{const rp=random(Math.imul(i+1,2654435761)),y=1.01+rp()*4.1,a=(i+1)*2.399963+rp()*.22;items.push({id:n.id,v:[pt(a,radius(y)*1.10+.06,y)],col:["#ffcb7c","#91f2d7","#ccadff"][n.color],size:.17,tree:true});if(id===n.id){selected=id;pulse=performance.now()+1300;angle=Math.PI/2-a;}});goal=1+Math.min(.28,(lv-1)*.053);}};
}
