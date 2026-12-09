function groveApp(){
 const $=s=>document.querySelector(s),make=(name,txt,cls)=>{const e=document.createElement(name);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;},overlay=$("#overlay"),panel=$("#panel"),status=$("#msg");
 let timer,lastFocus,current="",notes=[],lastNick="",db=null,local=false,bridge=false,ready=false,pending=false;
 const KEY="matsue-gratitude-private-v1",colors=["琥珀","翡翠","藤紫"],stages=["芽吹き","若葉","枝ひろがる樹","輝きの樹","星冠の樹"];
 const datefmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 const world=groveScene($("#isle"),id=>{const n=notes.find(x=>x.id===id);if(n){open("detail","ORNAMENT","飾りに宿る感謝");panel.append(article(n));}});
 function level(n){let a=[0,5,15,30,50],i=a.findLastIndex(x=>x<=n);if(n>=50){let e=Math.floor((n-50)/25);return [5+e,50+25*e,75+25*e,stages[4]];}return [i+1,a[i],a[i+1],stages[i]];}
 function toast(t){status.hidden=false;status.textContent=t;clearTimeout(timer);timer=setTimeout(()=>status.hidden=true,4300);}
 function sane(n){return n&&typeof n.id==="string"&&n.id.length<100&&typeof n.nick==="string"&&n.nick.length>0&&n.nick.length<=40&&typeof n.body==="string"&&n.body.length>0&&n.body.length<=500&&Number.isSafeInteger(n.time)&&n.time>0&&n.time<8640000000000000&&[0,1,2].includes(n.color);}
 function merge(...arrays){let m=new Map();for(const arr of arrays)if(Array.isArray(arr))for(const n of arr)if(sane(n))m.set(n.id,n);return [...m.values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));}
 function hubRows(v){return v?.privateContent?.groveRows||v?.groveRows||[];}
 function dataView(id){const [lv,start,next,stage]=level(notes.length);$("#lv").textContent="Lv. "+lv+"　"+stage;$("#lights").textContent=notes.length;$("#next").textContent="次のレベルまで "+(next-notes.length)+" 灯";$("#progress").style.width=100*(notes.length-start)/(next-start)+"%";world.update(notes,lv,id);}
 function txWrite(rows){return new Promise((resolve,reject)=>{const tx=db.transaction("notes","readwrite");for(const n of rows)tx.objectStore("notes").put(n);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);});}
 function readDb(){return new Promise((resolve,reject)=>{const q=db.transaction("notes").objectStore("notes").getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
 async function load() {
   try {
     localStorage.setItem(KEY+"-test","1");
     localStorage.removeItem(KEY+"-test");
     local=true;
     notes=merge(notes,JSON.parse(localStorage.getItem(KEY)||"[]"));
   } catch {}
   bridge=typeof window.openai?.setWidgetState==="function";
   notes=merge(notes,hubRows(window.openai?.widgetState));
   lastNick=notes.at(-1)?.nick||"";
   ready=local||bridge;
   dataView();
   try {
     db=await new Promise((resolve,reject)=>{
       const request=indexedDB.open(KEY,1);
       request.onupgradeneeded=()=>request.result.createObjectStore("notes",{keyPath:"id"});
       request.onsuccess=()=>resolve(request.result);
       request.onerror=()=>reject(request.error);
       request.onblocked=()=>reject(Error("Database busy"));
     });
     notes=merge(notes,await readDb());
     lastNick=lastNick||notes.at(-1)?.nick||"";
   } catch { db=null; }
   ready=true;
   dataView();
 }
 window.addEventListener("openai:set_globals",e=>{let s=e.detail?.globals?.widgetState??window.openai?.widgetState;bridge=typeof window.openai?.setWidgetState==="function";if(!s)return;notes=merge(notes,hubRows(s));dataView();});
 window.addEventListener("storage",e=>{if(e.key===KEY&&e.newValue){try{notes=merge(notes,JSON.parse(e.newValue));dataView();}catch{}}});
 async function persist(rows){
 let next=merge(notes,rows),saved=false;
 if(db){try{await txWrite(rows);next=merge(next,await readDb());saved=true;}catch{}}
 if(local){try{next=merge(next,JSON.parse(localStorage.getItem(KEY)||"[]"));localStorage.setItem(KEY,JSON.stringify(next));saved=true;}catch{}}
 bridge=typeof window.openai?.setWidgetState==="function";
 if(bridge){try{next=merge(next,hubRows(window.openai.widgetState));const payload={modelContent:{total:next.length},privateContent:{groveRows:next}};if(new TextEncoder().encode(JSON.stringify(payload)).length<=15000){await window.openai.setWidgetState(payload);saved=true;}}catch{}}
 notes=next;dataView(rows.at(-1)?.id);return saved;
 }
 function dismiss(){overlay.hidden=true;current="";lastFocus?.focus?.({preventScroll:true});}
 function open(key,tag,title){if(overlay.hidden)lastFocus=document.activeElement;overlay.hidden=false;current=key;const h=make("h2",title);h.id="panelTitle";panel.replaceChildren(make("span",tag,"tag"),h);$("#dismiss").focus({preventScroll:true});}
 $("#dismiss").onclick=dismiss;overlay.onclick=e=>{if(e.target===overlay)dismiss();};
 document.addEventListener("keydown",e=>{if(overlay.hidden)return;if(e.key==="Escape")dismiss();if(e.key==="Tab"){let ns=[...overlay.querySelectorAll("button:not(:disabled),input:not([hidden]),textarea,select,a[href]")];if(!ns.length)return;const first=ns[0],last=ns.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 function button(t,fn,cls){const b=make("button",t,cls);b.type="button";b.onclick=fn;return b;}
 function para(t){panel.append(make("p",t));}
 function article(n){const a=make("div",undefined,"note"),l=make("div",undefined,"line");l.append(make("strong",n.nick),make("small",datefmt.format(n.time)));a.append(l,make("p",n.body));return a;}
 function compose(){open("compose","LIGHT AN ORNAMENT","感謝を灯す");para("今日、あなたを支えてくれたのは、誰のどんな行動でしたか。");const form=make("form");panel.append(form);
 function field(lbl,tag,limit){const l=make("label",lbl),f=make(tag);if(limit){f.maxLength=limit;f.required=true;}l.append(f);form.append(l);return f;}
 const nick=field("ニックネーム","input",16);nick.value=lastNick;nick.placeholder="例：たけまさ";const body=field("感謝したいこと","textarea",240);body.placeholder="例：発言できずにいた私に、会議のあとで声をかけてくれてありがとう。";const color=field("飾りの色","select");colors.forEach((label,i)=>{const o=make("option",label);o.value=i;color.append(o);});const send=make("button","この感謝を灯す","gold");send.type="submit";form.append(send);
 form.onsubmit=async e=>{e.preventDefault();if(pending)return;if(!ready){toast("記録を読み込んでいます。");return;}const nm=nick.value.trim().normalize("NFC"),txt=body.value.trim();if(!nm||!txt){toast("ニックネームと感謝の内容を入力してください。");return;}pending=true;send.disabled=true;
 const n={id:typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),time:Date.now(),nick:nm,body:txt,color:Number(color.value)};try{const before=level(notes.length)[0],saved=await persist([n]);lastNick=nm;dismiss();if(!saved){journal();para("この表示環境では自動保存できません。閉じる前にバックアップを保存してください。");}toast(!saved?"灯りました。記録からバックアップを保存してください。":level(notes.length)[0]>before?"あなたの樹がひとまわり成長しました。":"あなたの感謝が樹に灯りました。");}catch{toast("保存できませんでした。もう一度お試しください。");}finally{pending=false;send.disabled=false;}};
 }
 function stats(){const counts=new Map();for(const n of notes)counts.set(n.nick,(counts.get(n.nick)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"ja"));}
 function rank(){open("rank","CONTRIBUTOR RANKING","灯りのランキング");para("ニックネームごとに、感謝を言葉にした回数を数えます。");const ranks=stats();if(!ranks.length)para("最初の投稿からランキングが始まります。");let place=0,prev=-1;ranks.forEach(([name,n],i)=>{if(n!==prev)place=i+1;prev=n;const row=make("div",undefined,"line note");row.append(make("strong",place+"位　"+name),make("span",n+" 灯"));panel.append(row);});}
 function csvCell(v){let s=String(v);if(/^[\s\uFEFF]*[=+@\-\t\r]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
 function csv(){return "\uFEFF"+[["投稿ID","投稿日時（日本時間）","ニックネーム","感謝の内容","飾りの色"],...notes.map(n=>[n.id,datefmt.format(n.time),n.nick,n.body,colors[n.color]])].map(r=>r.map(csvCell).join(",")).join("\r\n");}
 function download(t,file,mime){const blob=new Blob([t],{type:mime}),url=URL.createObjectURL(blob),anchor=make("a");anchor.href=url;anchor.download=file;panel.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);
 let copy=$("#dataCopy");if(!copy){copy=make("label","ダウンロードできない場合は、下の内容をコピーして保存してください。");copy.id="dataCopy";const area=make("textarea");area.className="csvtext";area.readOnly=true;copy.append(area);panel.append(copy);}copy.querySelector("textarea").value=t;}
 function journal(){open("journal","GRATITUDE JOURNAL","感謝の記録");const counts=stats();para("合計 "+notes.length+" 投稿・"+counts.length+" ニックネーム");const controls=make("div",undefined,"choice");panel.append(controls);controls.append(button("CSV出力",()=>download(csv(),"感謝の樹_投稿.csv","text/csv;charset=utf-8")),button("バックアップ",()=>download(JSON.stringify({version:1,notes},null,2),"感謝の樹_記録.json","application/json")),button("復元",()=>{const file=make("input");file.type="file";file.accept=".json,application/json";file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>4000000)throw Error();const b=JSON.parse(await f.text());if(b.version!==1||!Array.isArray(b.notes)||!b.notes.every(sane))throw Error();const ok=await persist(b.notes);journal();toast(ok?"重複を除いて記録を復元しました。":"この画面に読み込みました。終了前にバックアップしてください。");}catch{toast("感謝の樹から保存したJSONを選んでください。");}};file.click();}));
 if(notes.length){let groups=new Map();for(const n of notes){const day=datefmt.format(n.time).split(" ")[0];groups.set(day,(groups.get(day)||0)+1);}panel.append(make("h3","日別の投稿数"));for(const [day,n] of [...groups].reverse()){const row=make("div",undefined,"line");row.append(make("small",day),make("span",n+" 灯"));panel.append(row);}panel.append(make("h3","投稿一覧"));for(const n of notes.slice().reverse())panel.append(article(n));}else para("まだ投稿はありません。最初の一灯を届けてみてください。");}
 function guide(){open("help","FIELD GUIDE","広場の歩き方");para("ドラッグで樹のまわりを見渡せます。「近づく」「離れる」で歩き、樹をタップしてから矢印キー・WASDで前後左右に移動できます。ピンチやホイールで拡大できます。");para("「感謝を灯す」から投稿すると、選んだ色の飾りがひとつ増えます。飾りをタップすると、その言葉を読めます。");para("まずは5灯でLv.2。15・30・50灯でも成長し、50灯以降は25灯ごとにレベルが上がります。ランキングはニックネームごとの投稿数で、同数は同順位です。");para("松江城と宍道湖を望む、このブラウザーだけの樹です。「記録」で日別集計とCSV出力ができます。別の端末で続きを試すときは、バックアップを保存して復元してください。");}
 $("#write").onclick=compose;$("#log").onclick=journal;$("#rank").onclick=rank;$("#guide").onclick=guide;document.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>world.move(b.dataset.move));dataView();load();
}
groveApp();