'use strict';

// The landscape is painted into the scene's cached backdrop at display resolution.
// All dimensions below are logical pixels, independent of the foreground tree's growth.
function paintMatsueShore(ctx, width, height, random) {
  const compact = width < 575;
  const horizon = height * (compact ? 0.554 : 0.635);
  const palette = {
    stone: '#404959', stoneLight: '#66717a', wood: '#263342',
    woodLight: '#465362', plaster: '#bec1b8', shadow: '#7a8390',
    tiles: '#253544', tileEdge: '#8f9699', trees: '#263c49'
  };

  function path(points, fill, outline, thickness = 1) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
  }

  function ellipse(x, y, rx, ry, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The keep's upper lookout, white gables and dark weatherboards sit above a stone base.
  function castle() {
    const p = palette;
    path([[-61,0],[-51,-10],[-41,-35],[43,-35],[50,-13],[61,0]],p.stone);
    const rng = random(419);
    for (let j = 0; j < 4; j++) {
      const half = 40 + j * 2;
      for (let x = -half; x < half - 5; x += 8 + rng() * 4) {
        const y = -29 + j * 6 + rng() * 1.4;
        path([[x,y+4],[x+2,y],[x+6+rng()*3,y-.6]],null,p.stoneLight,.7);
      }
    }
    function walls(y, half, high, pale) {
      const top = y - high;
      ctx.fillStyle = pale ? p.plaster : p.woodLight;
      ctx.fillRect(-half,top,half*2,high);
      path([[half*.37,top],[half,top],[half,y],[half*.37,y]], pale ? p.shadow : p.wood);
      ctx.fillStyle = p.wood;
      ctx.fillRect(-half,y-high*.32,half*2,high*.32);
      for (let x=-half+4;x<half-3;x+=7) {
        ctx.fillStyle=p.wood;
        ctx.fillRect(x,top+2,pale?3.3:1.1,high*.55);
      }
    }
    function roof(y, half, cap, rise) {
      path([[-half,y-1],[-half*.66,y-4],[-cap,y-rise],[cap*.72,y-rise-2],
        [cap,y-rise],[half*.72,y-5],[half,y-2],[half-2,y+1],[half*.4,y+4],[-half*.5,y+4],[-half+2,y+2]],p.tiles);
      path([[-half,y-1],[-half*.58,y+1],[half*.35,y+2],[half,y-2]],null,p.tileEdge,1);
    }
    walls(-32,44,22,false); roof(-51,53,29,11);
    walls(-60,35,17,true); roof(-75,43,23,12);
    path([[-42,-50],[-20,-65],[1,-50]],p.plaster);
    path([[-46,-49],[-20,-68],[6,-49],[2,-49],[-20,-63],[-41,-49]],p.tiles);
    walls(-83,26,15,false); roof(-96,33,16,11);
    walls(-104,18,15,true); roof(-118,25,8,12);
    path([[-10,-129],[-13,-135],[-11,-137],[-9,-132],[-6,-130],[6,-130],[9,-132],[11,-137],[13,-135],[10,-129]],p.tiles);
  }

  function pine(x,y,size,seed) {
    const r = random(seed);
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    path([[-1.4,0],[-.2,-9],[-1.7,-17],[0,-28],[.9,-16],[2.4,-8],[2.3,0]],'#273e48');
    for (const [ax,ay,reach] of [[-6,-12,8],[6,-18,8],[-4,-23,7],[1,-29,5]]) {
      path([[0,ay+8],[ax,ay+2],[ax+Math.sign(ax)*3,ay]],null,'#283f48',1.2);
      for (let i=0;i<6;i++) {
        ellipse(ax+(r()-.5)*reach*1.5,ay+r()*2,reach*(.28+r()*.47),1.8+r()*1.3,'#2c444c');
      }
    }
    ctx.restore();
  }
  function island(scale) {
    const rim=[[-68,1],[-57,-2],[-45,-3],[-40,-6],[-24,-7],[-10,-10],[3,-10],
      [15,-12],[27,-9],[36,-8],[45,-4],[62,-2],[69,1],[44,2],[1,3],[-48,3]];
    path(rim,'#304650');
    [[-40,-4,.42],[-23,-6,.74],[-8,-10,.85],[8,-10,1.03],[23,-8,.70],[40,-4,.46]].forEach(
      ([x,y,s],i)=>pine(x,y,s,451+i)
    );
    // A small torii stands at the edge of Yomegashima.
    path([[-55,0],[-55,-9],[-54,-9],[-54,0]],'#293c46');
    path([[-49,0],[-49,-9],[-48,-9],[-48,0]],'#293c46');
    path([[-58,-10],[-52,-9],[-46,-10],[-46,-8.5],[-58,-8.5]],'#293c46');
    path([[-57,-6],[-46,-6]],null,'#293c46',1);
    path([[-65,3],[-26,4],[13,3.6],[56,3]],null,'#9d9899',1/Math.max(.6,scale));
  }

  ctx.save();
  const glowX = width * .84;
  const twilight=ctx.createRadialGradient(glowX,horizon,0,glowX,horizon,width*.48);
  twilight.addColorStop(0,'#e8a58480');twilight.addColorStop(.43,'#c9a2ab31');twilight.addColorStop(1,'#aa93bd00');
  ctx.fillStyle=twilight;ctx.fillRect(0,0,width,horizon);
  const rng=random(222);
  for (const [offset,amplitude,color,phase] of [[-.044,.033,'#6d697d',1.28],[-.016,.023,'#585d73',4.55]]) {
    const ridge=[];
    for(let x=-5;x<=width+5;x+=4) {
      const t=x/width, y=height*(offset+amplitude*(Math.sin(t*17+phase)*.59+Math.sin(t*42+phase)*.33));
      ridge.push([x,horizon+y+rng()*.6]);
    }
    path([...ridge,[width+5,horizon+1],[-5,horizon+1]],color);
  }
  const water=ctx.createLinearGradient(0,horizon,0,height);
  [[0,'#9b8794'],[.12,'#847f90'],[.38,'#586879'],[.67,'#3a5164'],[1,'#233b4d']].forEach(([t,color])=>water.addColorStop(t,color));
  ctx.fillStyle=water;ctx.fillRect(0,horizon,width,height-horizon);
  ctx.lineCap='round';
  const bands=Math.round(width*.85);
  for(let i=0;i<bands;i++) {
    const t=rng(),x=rng()*width,y=horizon+2+(height-horizon)*t;
    const gold=Math.abs(x-glowX)<width*(.025+t*.18)*(.28+rng());
    ctx.globalAlpha=gold?.18+rng()*.32:.08+rng()*.17;
    path([[x,y],[x+(1.2+rng()*13)*(.29+t*1.4),y+rng()*.42]],null,gold?'#ffdaa9':i%3?'#b3c1c8':'#31465f',.35+t*.8);
  }
  ctx.globalAlpha=1;

  const castleX=width*(compact?.147:.19),castleY=horizon+height*(compact?.160:.126);
  const castleScale=compact?Math.min(width*.00117,height*.00128):Math.min(width*.00073,height*.00164);
  const bankWidth=castleX+69*castleScale;
  ctx.save();ctx.translate(castleX,castleY);ctx.scale(castleScale,castleScale);castle();ctx.restore();
  const bank = [];
  const bankEnd = bankWidth + 22*castleScale;
  for (let x=-3; x<bankEnd; x+=3) {
    const t=x/bankEnd;
    const undulation=Math.sin(t*19)*1.6+Math.sin(t*42)*.9+rng()*1.2;
    bank.push([x,castleY+(-10+16*t+undulation)*castleScale]);
  }
  bank.push([bankEnd,castleY+7*castleScale]);
  for (let x=bankEnd; x>=-3; x-=5) {
    const t=x/bankEnd;
    bank.push([x,castleY+(7+17*(1-t)+2*Math.sin(t*13)+rng()*.8)*castleScale]);
  }
  path(bank,'#2c414b');
  for(let i=0;i<11;i++){
    const x=castleX-60*castleScale-i*castleScale*12;
    if(x<0)break;
    pine(x,castleY-4*castleScale,(.48+rng()*.3)*castleScale,400+i);
  }
  pine(castleX-61*castleScale,castleY-8*castleScale,.91*castleScale,51);
  pine(castleX+56*castleScale,castleY+1*castleScale,.64*castleScale,65);
  const islandX=width*(compact?.887:.865),islandY=horizon+height*(compact?.044:.055);
  const islandScale=compact?Math.min(width*.00108,height*.0017):Math.min(width*.00091,height*.00177);
  ctx.save();ctx.translate(islandX,islandY);ctx.scale(islandScale,islandScale);island(islandScale);ctx.restore();

  // Broken reflections keep the rock and island on the lake rather than floating in the sky.
  for(let i=0;i<100;i++){
    const islandSide=i%2===0,scale=islandSide?islandScale:castleScale;
    const t=rng(),x=(islandSide?islandX:castleX)+(rng()-.5)*scale*(islandSide?97:83);
    const y=(islandSide?islandY+4*scale:castleY+10*scale)+t*height*.075;
    ctx.globalAlpha=(1-t)*.24;
    path([[x,y],[x+(2+rng()*9)*scale,y]],null,'#263c46',1);
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
