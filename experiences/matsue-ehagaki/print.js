'use strict';

const prints = {
  lake: {name:'宍道湖と嫁ヶ島', label:'宍道湖', en:'LAKE SHINJI', no:'01', tone:'sunset'},
  castle: {name:'松江城の天守', label:'松江城', en:'MATSUE CASTLE', no:'02', tone:'day'},
  canal: {name:'堀川の遊覧船', label:'堀川', en:'HORIKAWA CANAL', no:'03', tone:'night'}
};
const skies = {
  sunset:{name:'夕映え',top:'#b95944',mid:'#ef965f',air:'#f5cf92',sun:'#ffe7a6',far:'#ac7972',ridge:'#936b6c',water:'#e0a070',deep:'#537775',wave:'#385d64',reed:'#243f48',leaf:'#334f4c',light:'#f8ce88',shine:'#ffe1a0'},
  day:{name:'晴天',top:'#6fa2a7',mid:'#acd0c0',air:'#eee2b5',sun:'#f9e7a8',far:'#92a9a2',ridge:'#718e83',water:'#a1c2b3',deep:'#497d7a',wave:'#39656b',reed:'#253f43',leaf:'#45685b',light:'#d7dbab',shine:'#f6e7b3'},
  night:{name:'月夜',top:'#192d49',mid:'#345975',air:'#748b98',sun:'#f1db9e',far:'#536f82',ridge:'#435d70',water:'#657f8c',deep:'#243d58',wave:'#253e55',reed:'#152d3a',leaf:'#29444b',light:'#a3a487',shine:'#d9c59b'}
};

function randomSource(seed) {
  return () => { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed / 4294967296; };
}
function shape(c, color, path) { c.fillStyle=color; c.fill(new Path2D(path)); }
function stroke(c, color, width, points) {
  c.strokeStyle=color; c.lineWidth=width; c.beginPath();
  points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y)); c.stroke();
}
function oval(c,x,y,rx,ry,color) {
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
}
function strip(c,top,bottom,stops) {
  const g=c.createLinearGradient(0,top,0,bottom);
  stops.forEach(([pos,color])=>g.addColorStop(pos,color));
  c.fillStyle=g; c.fillRect(0,top,1000,bottom-top);
}
function ridge(c,y,height,color,phase) {
  const r=randomSource(phase*827+63);
  c.beginPath(); c.moveTo(0,470);
  for(let x=-6;x<1010;x+=6){
    const h=Math.sin(x/86+phase)*.32+Math.sin(x/52+phase*2)*.23+Math.cos(x/159+phase)*.49;
    c.lineTo(x, y+h*height+r()*3);
  }
  c.lineTo(1010,470); c.closePath(); c.fillStyle=color; c.fill();
}
function pine(c,x,y,size,p,seed) {
  const r=randomSource(seed); c.save(); c.translate(x,y); c.scale(size,size);
  shape(c,p.reed,'M-4 0 Q2 -17 -4 -30 L-2 -44 L0 -42 Q-2 -25 5 -11 L5 0Z');
  const boughs=[[-13,-25,-1],[11,-35,1],[-9,-41,-1],[1,-49,1]];
  for(const [dx,dy,sign] of boughs) {
    stroke(c,p.reed,2.2,[[1,dy+15],[dx*.45,dy+8],[dx,dy+2]]);
    for(let i=0;i<10;i++) {
      const tx=dx+(r()-.5)*25, ty=dy+r()*4-Math.cos((tx-dx)/15)*4;
      oval(c,tx,ty,4+r()*8,2+r()*4,p.reed);
      if(i%4===0) oval(c,tx+sign,ty-2,4,1,p.leaf);
    }
  }
  c.restore();
}
function sky(c,p,skyId,scene) {
  strip(c,0,290,[[0,p.top],[.63,p.mid],[1,p.air]]);
  const sx=scene==='castle'?240:scene==='canal'?665:315, sy=skyId==='night'?86:scene==='lake'?143:105;
  const sr=skyId==='night'?39:scene==='lake'?79:56;
  if(skyId==='night'){
    const r=randomSource(97);for(let i=0;i<46;i++) oval(c,r()*1000,16+r()*170,.7+r(),.6+r(),p.sun);
  }
  oval(c,sx,sy,sr,sr,p.sun);
  const r=randomSource(670);
  c.save();c.globalAlpha=skyId==='night'?.16:.26;
  for(let i=0;i<29;i++){
    const x=r()*1180-120, y=28+r()*177, w=35+r()*150;
    shape(c,p.air,'M'+x+' '+y+'q'+w*.31+' -4 '+w+' -2q-'+w*.18+' 3 -'+w*.66+' 3Z');
  }
  c.restore();
  if(skyId!=='night'){
    for(const [x,y,s] of [[517,92,1],[551,78,.69],[576,86,.48]]){
      c.save();c.translate(x,y);c.scale(s,s);
      shape(c,p.reed,'M-12 -4 Q-4 -5 0 1 Q5 -4 13 -2 Q5 -2 0 4 Q-6 -2 -12 -4Z');c.restore();
    }
  }
  return sx;
}
function surface(c,p,horizon,sunX) {
  strip(c,horizon,470,[[0,p.water],[.65,p.water],[1,p.deep]]);
  const r=randomSource(2027);
  for(let i=0;i<1700;i++){
    const t=r(), y=horizon+(470-horizon)*t, x=r()*1040-20;
    const shine=Math.abs(x-sunX)<(14+132*t)*(.32+r()*.93);
    c.globalAlpha=shine?.32+r()*.56:.13+r()*.25;
    c.fillStyle=shine?p.shine:(r()>.48?p.wave:p.light);
    c.fillRect(x,y,(2+r()*31)*(.32+t*1.72),(.4+r()*1.55)*(.5+t));
  }
  c.globalAlpha=1;
}
function lake(c,p,sx) {
  ridge(c,247,32,p.far,5); ridge(c,258,26,p.ridge,1);
  surface(c,p,268,sx);
  c.save();c.globalAlpha=.26;
  for(let i=0;i<120;i++){
    const r=randomSource(i*1731+8), y=312+r()*50;
    c.fillStyle=p.wave;c.fillRect(430+r()*330,y,4+r()*39,1+r()*2);
  }
  c.restore();
  shape(c,p.reed,'M367 309 Q396 304 426 303 L458 294 Q483 295 499 290 Q536 283 579 283 L611 277 L644 281 Q673 281 707 294 L747 298 L791 309 L702 312 L625 311 L541 314 L456 313Z');
  const trees=[[442,303,.39],[472,297,.58],[500,293,.77],[537,289,1.02],[573,286,1.29],[606,285,.94],[637,282,1.17],[675,290,.73],[703,297,.5],[736,300,.34]];
  trees.forEach(([x,y,s],i)=>pine(c,x,y,s,p,121+i*11));
  const r=randomSource(6951);
  for(let i=0;i<86;i++){
    const x=433+r()*291, y=301+r()*6;
    c.fillStyle=i%4?p.leaf:p.ridge;c.fillRect(x,y,r()*11+.7,.9);
  }
  // The small torii at the water's edge belongs to the island's silhouette.
  c.save();c.translate(421,305);c.scale(.78,.78);
  shape(c,p.reed,'M-14 -22 Q0 -19 15 -22 L13 -18 L-13 -18Z M-9 -17H-6V0H-9Z M6 -17H9V0H6Z M-12 -14H12V-12H-12Z');c.restore();
  stroke(c,p.shine,1.4,[[388,315],[477,315],[526,316]]);
}
function grove(c,p,y,height,seed){
  const r=randomSource(seed);
  for(let x=-16;x<1030;x+=12+r()*12){const h=height*(.45+r()*.6);
    oval(c,x,y-h*.3,20+r()*12,h,p.leaf);
    oval(c,x+9,y-h*.1,15+r()*9,h*.83,p.reed);}
}
function castle(c,p,sx) {
  ridge(c,238,37,p.far,7);ridge(c,262,31,p.ridge,2);grove(c,p,292,43,42);
  surface(c,p,302,sx);
  shape(c,p.ridge,'M0 276 Q166 265 300 286 T565 280 L1000 272V296Q610 282 422 302T0 292Z');
  shape(c,p.reed,'M495 292 L521 235 L677 232 L725 280 L801 302 L769 317 L435 311Z');
  const r=randomSource(470);c.save();c.globalAlpha=.54;
  for(let row=0;row<6;row++) for(let i=0;i<12;i++){
    const x=522-row*5+i*14+r()*4,y=244+row*9+r()*2;
    stroke(c,p.ridge,1.4,[[x,y+5],[x+2,y],[x+13,y-1]]);
  }
  c.restore();c.save();c.translate(602,245);c.scale(1.13,1.13);
  const roof=p.reed,white=p.air,shadow=p.leaf;
  function floor(y,w,h,light){
    c.fillStyle=light?white:shadow;c.fillRect(-w/2,y-h,w,h);
    c.fillStyle=roof;c.fillRect(-w/2,y-h*.45,w,h*.45);
    for(let x=-w/2+5;x<w/2-2;x+=8){
      c.fillStyle=light?roof:p.light;c.fillRect(x,y-h+3,light?5:1,light?h*.47:h*.68);
    }
  }
  function eaves(y,w,cap,rise){
    shape(c,roof,'M-'+w+' '+y+' Q-'+(w*.74)+' '+(y-3)+' -'+cap+' '+(y-rise)+' L'+cap+' '+(y-rise)+' Q'+(w*.76)+' '+(y-3)+' '+w+' '+y+' Q'+(w*.79)+' '+(y+6)+' 0 '+(y+6)+' T-'+w+' '+y+'Z');
    stroke(c,p.ridge,1.4,[[-w,y],[-w*.62,y+2],[0,y+3],[w*.71,y+2],[w,y]]);
  }
  floor(0,150,29,false);eaves(-26,87,53,16);
  floor(-37,115,27,true);eaves(-63,73,42,17);
  shape(c,white,'M-58 -34 L-24 -57 L7 -34Z');shape(c,roof,'M-66 -32 L-24 -61 L16 -32 L10 -32 L-24 -54 L-58 -32Z');
  floor(-75,84,22,false);eaves(-96,55,27,16);
  floor(-106,53,22,true);eaves(-128,38,8,17);
  shape(c,roof,'M-15 -144 Q-22 -155 -13 -157 Q-15 -151 -8 -146 H8 Q16 -151 13 -157 Q22 -153 15 -144Z');
  c.restore();
  [[420,301,.87],[454,293,1.06],[477,283,.74],[734,286,.84],[772,302,1.12],[808,302,.61]].forEach(([x,y,s],i)=>pine(c,x,y,s,p,51+i));
}
function canal(c,p,sx) {
  ridge(c,226,20,p.far,4); grove(c,p,239,39,26); surface(c,p,236,sx);
  shape(c,p.leaf,'M0 169 Q120 182 221 213 T449 241 L497 243 Q189 278 0 408Z');
  shape(c,p.reed,'M0 212 Q105 219 254 233 L483 242 Q285 252 190 286 Q68 320 0 360Z');
  shape(c,p.ridge,'M0 272 Q170 241 304 239 L476 243 Q229 257 116 309 L0 371Z');
  shape(c,p.leaf,'M1000 176 Q885 181 738 213 Q651 229 566 241 Q832 249 1000 317Z');
  shape(c,p.reed,'M1000 218 Q782 233 579 242 Q836 252 1000 296Z');
  // Tile roofs behind the stone bank.
  for(const [x,y,w,h] of [[767,220,63,19],[829,216,78,22],[914,213,91,26]]){
    c.fillStyle=p.air;c.fillRect(x,y-h,w,h);
    shape(c,p.reed,'M'+(x-8)+' '+(y-h)+'l13 -11 h'+(w-14)+' l17 12Z');
    for(let b=x+7;b<x+w-4;b+=13){c.fillStyle=p.leaf;c.fillRect(b,y-h+3,7,h-3);}
  }
  // A low covered sightseeing boat, viewed across the canal.
  c.save();c.translate(535,305);c.rotate(-.045);
  shape(c,p.reed,'M-86 -1 Q-62 5 57 4 L89 -3 L74 9 Q14 21 -65 13Z');
  stroke(c,p.light,3,[[-73,7],[-44,11],[22,12],[68,7]]);
  for(const n of [-54,-20,26,55])stroke(c,p.reed,3,[[n,-25],[n,4]]);
  shape(c,p.leaf,'M-65 -24 Q-53 -38 -39 -39 L54 -37 L70 -26 L63 -24Z');
  stroke(c,p.light,2,[[-63,-26],[-40,-30],[60,-28]]);
  for(const n of [-38,-7,23]){oval(c,n,-8,3.4,4,p.reed);oval(c,n,-1,5,5,p.reed);}
  c.restore();
  // Willow branches crop the view like the edge of a woodblock.
  shape(c,p.reed,'M-8 0 H190 Q133 19 87 27 Q54 36 3 71Z');
  const r=randomSource(691);
  for(let i=0;i<42;i++){
    const x=r()*184, len=28+r()*125, start=19-x*.1, sway=-9+r()*31;
    c.strokeStyle=i%4?p.leaf:p.reed;c.lineWidth=1+r()*1.5;c.beginPath();c.moveTo(x,start);
    c.quadraticCurveTo(x-6,start+len*.5,x+sway,start+len);c.stroke();
    for(let j=1;j<=5;j++){const t=j/6,xx=x+sway*t*t,yy=start+len*t;shape(c,c.strokeStyle,'M'+xx+' '+yy+'q-8 3 -8 12q6 -3 8 -12Z');}
  }
}
let fiber;
function grain(c){
  if(!fiber){
    fiber=document.createElement('canvas');fiber.width=128;fiber.height=128;
    const f=fiber.getContext('2d'), pixels=f.createImageData(128,128), r=randomSource(1827);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=r()>.49?255:38;
      pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=12+r()*22;
    }
    f.putImageData(pixels,0,0);
  }
  c.fillStyle=c.createPattern(fiber,'repeat');c.fillRect(0,0,1000,470);
}
function landscape(c,scene,tone,cartouche=true){
  const p=skies[tone];c.save();c.beginPath();c.rect(0,0,1000,470);c.clip();
  const sx=sky(c,p,tone,scene);
  ({lake,castle,canal})[scene](c,p,sx);
  if(cartouche){
    const chars=Array.from(prints[scene].label), h=chars.length*26+19;
    c.fillStyle='#f5e6c5';c.fillRect(922,24,42,h);
    c.strokeStyle='#8b4936';c.lineWidth=1;c.strokeRect(925,27,36,h-6);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#333e37';c.font='600 22px '+serifFont;
    chars.forEach((s,i)=>c.fillText(s,943,44+26*i));
    c.fillStyle='#ac4934';c.fillRect(932,29+h,22,22);c.font='15px '+serifFont;c.fillStyle='#fff0d2';c.fillText('松',943,41+h);
  }
  grain(c);c.restore();
}
const serifFont='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",YuMincho,serif';
