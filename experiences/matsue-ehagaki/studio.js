'use strict';
const form = document.querySelector('#editor');
const note = document.querySelector('#note');
const card = document.querySelector('#card');
const save = document.querySelector('#save');
const statusLine = document.querySelector('#status');
const maxChars = 40;
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja',{granularity:'grapheme'}) : null;
const letters = text => segmenter ? Array.from(segmenter.segment(text),part=>part.segment) : Array.from(text);
let lastKey='';
const artwork = document.createElement('canvas');
artwork.width=1700; artwork.height=799;

function writeNote(c,text) {
  const glyphs=letters(text);
  let size=28,rows;
  do {
    c.font=size+'px '+serifFont;
    rows=[''];
    for(const glyph of glyphs){
      const i=rows.length-1;
      if(rows[i] && c.measureText(rows[i]+glyph).width>735) rows.push(glyph);
      else rows[i]+=glyph;
    }
    size-=1;
  } while(rows.length>2 && size>12);
  rows.forEach((line,i)=>c.fillText(line,33,rows.length===1?600:580+i*36,735));
}
function postmark(c) {
  c.save(); c.translate(889,569);c.rotate(-.10);
  c.strokeStyle='#9e5039';c.fillStyle=c.strokeStyle;c.lineWidth=1.8;
  for(const radius of [48,42]){c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke();}
  c.textAlign='center';c.textBaseline='middle';c.font='10px Georgia,serif';c.fillText('M A T S U E',0,-23);
  c.font='600 24px '+serifFont;c.fillText('松 江',0,-1);
  stroke(c,'#9e5039',1,[[-28,13],[28,13]]);c.font='9px Georgia,serif';c.fillText('SHIMANE',0,24);
  c.restore();
}
function render(){
  const id=form.elements.scene.value,tone=form.elements.sky.value,scene=prints[id];
  const c=card.getContext('2d');c.setTransform(1.8,0,0,1.8,0,0);
  c.fillStyle='#fbf1d9';c.fillRect(0,0,1000,667);
  const key=id+'-'+tone;
  if(key!==lastKey){
    const art=artwork.getContext('2d');art.setTransform(1.7,0,0,1.7,0,0);
    landscape(art,id,tone);lastKey=key;
  }
  c.drawImage(artwork,26,26,948,446);
  c.fillStyle='#526153';c.font='14px Georgia,serif';c.fillText('MATSUE  /  '+scene.en,33,507);
  c.textAlign='right';c.font='15px '+serifFont;c.fillText(scene.name+'　・　'+skies[tone].name,966,507);c.textAlign='left';
  stroke(c,'#bdb598',.9,[[33,527],[967,527]]);
  c.fillStyle='#243f38';writeNote(c,note.value);postmark(c);
  c.fillStyle='#677365';c.font='11px Georgia,serif';c.fillText('SHIMANE, JAPAN',33,643);
  card.setAttribute('aria-label',scene.name+'、'+skies[tone].name+'の絵はがき。'+note.value);
  document.querySelector('#print-number').textContent='No. '+scene.no+' / 03';
  document.querySelector('#count').textContent=letters(note.value).length+' / '+maxChars+'字';
}
function clearStatus(){statusLine.textContent='';}
function updateNote(){
  const glyphs=letters(note.value);
  if(glyphs.length>maxChars)note.value=glyphs.slice(0,maxChars).join('');
  clearStatus();render();
}
note.addEventListener('input',event=>{if(!event.isComposing)updateNote();});
note.addEventListener('compositionend',updateNote);
form.addEventListener('change',()=>{clearStatus();render();});
for(const [id,spec] of Object.entries(prints)){
  const tile=document.createElement('button');tile.type='button';tile.className='tile';
  tile.setAttribute('aria-label',spec.name+'の絵柄を使う');
  const thumb=document.createElement('canvas');thumb.width=600;thumb.height=282;thumb.setAttribute('aria-hidden','true');
  const c=thumb.getContext('2d');c.scale(.6,.6);landscape(c,id,spec.tone,false);
  const info=document.createElement('span');info.className='tile-info';
  const name=document.createElement('span');name.className='tile-name';name.textContent=spec.name;
  const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
  const latin=document.createElement('small');latin.lang='en';latin.textContent=spec.en;
  info.append(name,arrow);tile.append(thumb,info,latin);document.querySelector('#tiles').append(tile);
  tile.addEventListener('click',()=>{
    form.elements.scene.value=id;form.elements.sky.value=spec.tone;clearStatus();render();
    document.querySelector('#preview').scrollIntoView({block:'center'});
    form.querySelector('input[name="scene"]:checked').focus({preventScroll:true});
  });
}
save.addEventListener('click',()=>{
  updateNote();
  const filename='松江絵はがき_'+prints[form.elements.scene.value].label+'_'+skies[form.elements.sky.value].name+'.png';
  save.disabled=true;
  card.toBlob(blob=>{
    save.disabled=false;
    if(!blob){statusLine.textContent='画像を作成できませんでした。もう一度お試しください。';return;}
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    statusLine.textContent='PNG画像のダウンロードを開始しました。';
  },'image/png');
});
render();
