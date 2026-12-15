'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const app=$('#app'), storeKey='cpe-study-v2', themeKey='cpe-study-theme';
let data=[], state={drafts:{},history:[],stars:[]}, category='all', filter='all', query='', activeId=null, activeTab='problem', pending=false, controller=null, compiler=null, toastTimer=null, resultById={};
const starter='#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n';
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
try{const x=JSON.parse(read(storeKey)||'null');if(x&&x.drafts&&Array.isArray(x.history)&&Array.isArray(x.stars))state=x}catch{}
function save(){if(!write(storeKey,JSON.stringify(state)))toast('瀏覽器無法儲存紀錄，本次內容僅保留於頁面。')}
function toast(s){const t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2600)}
function node(tag,text,cls){const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x}
const paths={search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',bookmark:'<path d="M6 4h12v16l-6-4-6 4z"/>',moon:'<path d="M20 15.1A8.5 8.5 0 0 1 8.9 4 8.5 8.5 0 1 0 20 15.1Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',play:'<path d="m8 5 12 7-12 7z"/>'};
function glyph(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'20',height:'20',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);s.innerHTML=paths[name];return s}
function button(text,fn,cls){let b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);return b}
function link(text,url,cls,external=false){let a=node('a',text,cls);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer'}return a}
function setTheme(v){document.documentElement.dataset.theme=v;$('#theme').replaceChildren(glyph(v==='dark'?'sun':'moon'));$('#theme').setAttribute('aria-label',v==='dark'?'切換淺色模式':'切換深色模式');write(themeKey,v)}
setTheme(read(themeKey)==='dark'||(!read(themeKey)&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light');
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function get(id){return data.find(p=>p.id===id)}
function starred(id){return state.stars.includes(id)}
function toggleStar(id){state.stars=starred(id)?state.stars.filter(v=>v!==id):[...state.stars,id];save()}
function last(id){return state.history.find(x=>x.id===id)}
function passed(id){return state.history.some(x=>x.id===id&&x.kind==='pass')}
function statusFor(id){let x=last(id);if(passed(id))return ['曾通過範例','pass'];if(x)return ['已嘗試',x.kind==='fail'?'fail':'attempt'];if(state.drafts[id]!=null)return ['編輯中','attempt'];return ['未練習','']}
function makeStatus(id){let [s,c]=statusFor(id);return node('span',s,'status '+c)}
function makeStar(id,fn){const b=button('',()=>{toggleStar(id);fn()},'star'+(starred(id)?' on':''));b.append(glyph('bookmark'));b.setAttribute('aria-label',starred(id)?'取消收藏':'收藏題目');b.setAttribute('aria-pressed',String(starred(id)));return b}
function fmtTime(t){try{return new Date(t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch{return ''}}
function stats(){const box=node('div',null,'stats');let n=data.filter(p=>passed(p.id)).length, tried=data.filter(p=>last(p.id)).length;
 for(const [label,val,desc,progressValue] of [['原題範例通過',n+' / '+data.length,'不是正式評判 AC',n],['已提交練習',tried+' 題','實際執行過的題目',null],['收藏題目',state.stars.length+' 題','建立自己的複習清單',null]]){const s=node('div',null,'stat');s.append(node('label',label),node('strong',val));if(progressValue!=null){let p=node('progress');p.max=data.length;p.value=progressValue;p.setAttribute('aria-label','範例通過進度');s.append(p)}s.append(node('small',desc));box.append(s)}return box}
function heading(title,desc){let h=node('div',null,'heading'),t=node('div');t.append(node('h1',title),node('p',desc));h.append(t);return h}
function renderList(){activeId=null;app.replaceChildren();const head=heading('CPE56 題庫','2027 年指定選集 · 14 個主題');const latest=get(state.lastVisited||'')||get(state.history[0]?.id||'');if(latest){const resume=link('繼續練習','#p/'+latest.id,'btn resume');resume.append(glyph('arrow'));resume.title=latest.title;head.append(resume)}app.append(head);
 let lay=node('div',null,'layout'),side=node('aside',null,'panel side'),panel=node('section',null,'panel');lay.append(side,panel);app.append(lay);
 let cats=[...new Set(data.map(p=>p.category))];side.append(stats(),node('h3','題目分類'));
 const sa=node('div');side.append(sa);
 let area=node('div',null,'search-area'),line=node('div',null,'searchline'),wrap=node('label',null,'searchwrap'),search=node('input');search.type='search';search.placeholder='搜尋題號、題名或關鍵字';search.setAttribute('aria-label','搜尋題目');search.value=query;search.autocomplete='off';wrap.append(glyph('search'),search);line.append(wrap);line.append(button('清除',()=>{query='';search.value='';update()}));area.append(line);
 let sel=node('select',null,'mobile-category');sel.setAttribute('aria-label','題目分類');for(let c of ['all',...cats]){let o=node('option',c==='all'?'全部分類':c);o.value=c;sel.append(o)}sel.value=category;area.append(sel);
 let f=node('div',null,'filters'),cnt=node('span',null,'filter-count');area.append(f);panel.append(area);cnt.setAttribute('aria-live','polite');
 let th=node('div',null,'table-head');for(let s of ['題號','題目','分類','練習狀態','收藏'])th.append(node('span',s));panel.append(th);let list=node('div');panel.append(list);
 function update(){
 sa.replaceChildren();for(let c of ['all',...cats]){let b=button('',()=>{category=c;sel.value=c;update()},'cat'+(category===c?' active':''));b.setAttribute('aria-pressed',String(category===c));b.append(node('span',c==='all'?'全部題目':c),node('span',c==='all'?data.length:data.filter(p=>p.category===c).length));sa.append(b)}
 f.replaceChildren();for(let [v,label] of [['all','全部'],['new','未練習'],['draft','草稿'],['review','待複習'],['pass','範例通過'],['star','收藏']]){let b=button(label,()=>{filter=v;update()},'pill'+(filter===v?' active':''));b.setAttribute('aria-pressed',String(filter===v));f.append(b)}
 const q=query.trim().toLowerCase();const rows=data.filter(p=>(category==='all'||category===p.category)&&(filter==='all'||filter==='star'&&starred(p.id)||filter==='pass'&&passed(p.id)||filter==='draft'&&state.drafts[p.id]!=null&&state.drafts[p.id]!==starter||filter==='review'&&!!last(p.id)&&last(p.id).kind==='fail'||filter==='new'&&!last(p.id)&&state.drafts[p.id]==null)&&(!q||[p.id,p.cpe,p.title,p.category,p.summary].join(' ').toLowerCase().includes(q)));
 cnt.textContent=rows.length+' / '+data.length+' 題';f.append(cnt);list.replaceChildren();
 if(!rows.length){list.append(node('div','找不到符合條件的題目。','empty'));return}
 let group=null;for(let p of rows){if(p.category!==group){group=p.category;let gh=node('div',null,'group-head');gh.append(node('span',group),node('span',rows.filter(x=>x.category===group).length+' 題'));list.append(gh)}let row=node('div',null,'problem-row'),col=node('div',null,'title-col'),a=link(p.title,'#p/'+p.id,'problem-title');a.append(node('small',p.cpe));col.append(a);row.append(node('span',p.id,'num'),col,node('span',p.category,'category'),makeStatus(p.id),makeStar(p.id,()=>{update();const old=$('.stats');if(old)old.replaceWith(stats())}));list.append(row)}
 }
 search.addEventListener('input',()=>{query=search.value;update()});sel.addEventListener('change',()=>{category=sel.value;update()});update()
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('已複製')}catch{let a=node('textarea');a.value=text;a.setAttribute('aria-label','複製文字');document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();toast(ok?'已複製':'無法自動複製，請手動選取')}}
function downloadCode(p,code){let u=URL.createObjectURL(new Blob([code],{type:'text/plain;charset=utf-8'}));let a=link('',u);a.download=p.id+'.c';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function sample(parent,label,value){let head=node('div',null,'sample-label');head.append(node('span',label),button('複製',()=>copy(value)));parent.append(head,node('pre',value))}
function solutionContent(p,editor,selectTab){let c=node('div',null,'answer-content');c.append(node('p','參考解答：GCC C99 編譯與收錄範例比對通過；未驗證正式隱藏測資。','notice'),node('pre',p.solution,'code'));let actions=node('div',null,'actions');actions.append(button('複製解答',()=>copy(p.solution)),button('下載 .c',()=>downloadCode(p,p.solution)),button('載入編輯器',()=>{if(editor.value!==starter&&editor.value.trim()&&editor.value!==p.solution&&!confirm('以參考解答取代目前草稿？'))return;editor.value=p.solution;editor.dispatchEvent(new Event('input'));selectTab('practice');toast('已載入參考解答')},'primary'));c.append(actions);return c}
function normalize(s){return String(s??'').replace(/\r\n/g,'\n').replace(/\n+$/,'')}
function interpret(r,expected){
 const stdout=typeof r.program_output==='string'?r.program_output:'', compilerOutput=String(r.compiler_error||r.compiler_message||''),stderr=String(r.program_error||''),code=String(r.status??''),signal=String(r.signal||'');
 if(signal||code!=='0')return {kind:'fail',title:signal?'執行中止':compilerOutput?'編譯／執行失敗':'程式未正常結束',detail:[signal,code&&'結束狀態 '+code,compilerOutput,stderr].filter(Boolean).join('\n'),stdout};
 if(normalize(stdout)===normalize(expected))return {kind:'pass',title:'原題範例通過',detail:'輸出比對一致。這不是正式評判 AC。'+(stderr?'\n'+stderr:''),stdout};
 return {kind:'fail',title:'輸出不符',detail:'請比對實際與預期輸出，包括大小寫、空格、換行及格式。'+(stderr?'\n'+stderr:''),stdout};
}
async function checkedFetch(url,options){let res=await fetch(url,options);if(!res.ok)throw Error('HTTP '+res.status);return res.json()}
async function runRemote(code,input,signal){if(!compiler){const list=await checkedFetch('https://wandbox.org/api/list.json',{signal,credentials:'omit'});if(!Array.isArray(list))throw Error('編譯器清單格式錯誤');const c=list.filter(x=>x.language==='C'&&/^gcc-\d/.test(x.name));c.sort((a,b)=>String(b.version).localeCompare(String(a.version),undefined,{numeric:true}));compiler=c.find(x=>x['compiler-option-raw'])||c[0];if(!compiler)throw Error('服務目前未提供 GCC C 編譯器')}
 const body={code,stdin:input,compiler:compiler.name,save:false};
 if(compiler['compiler-option-raw'])body['compiler-option-raw']='-std=c99\n-O2\n-lm';
 else {const sw=(compiler.switches||[]).flatMap(s=>s.options||[]);let std=sw.find(s=>s.name==='c99'||s.name==='std-c99');if(!std)throw Error('編譯服務未提供可確認的 C99 選項');body.options=std.name}
 const r=await checkedFetch('https://wandbox.org/api/compile.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal,credentials:'omit'});
 if(!r||typeof r!=='object'||(!('status'in r)&&!('signal'in r)))throw Error('編譯服務沒有回傳有效執行結果');
 return {...r,compiler:compiler.name};
}
function showResult(el,p,r){el.replaceChildren();if(!r){el.append(node('h3','執行結果'),node('p','提交後將執行你的程式，並比對原題範例輸出。','notice'));return}el.append(node('div',r.title,'verdict '+r.kind),node('p',r.detail,'notice'));if(r.compiler)el.append(node('p','此為上次提交的結果，不代表修改後的草稿也通過。','notice'));if(r.compiler)el.append(node('div','編譯器：'+r.compiler,'notice'));if(r.stdout!==undefined){let g=node('div',null,'result-grid');for(let [label,value] of [['你的輸出',r.stdout||'（無輸出）'],['原題預期輸出',p.output]]){let col=node('div');col.append(node('label',label),node('pre',value));g.append(col)}el.append(g)}}
function renderProblem(p){activeId=p.id;state.lastVisited=p.id;save();app.replaceChildren();
 const n=data.indexOf(p), top=node('div',null,'workspace-top');top.append(link('← 題庫','#problems','btn'));let nav=node('div',null,'nav-buttons');if(n>0)nav.append(link('‹ 上一題','#p/'+data[n-1].id,'btn'));if(n<data.length-1)nav.append(link('下一題 ›','#p/'+data[n+1].id,'btn'));{const star=makeStar(p.id,()=>{star.classList.toggle('on',starred(p.id));star.setAttribute('aria-pressed',String(starred(p.id)));star.setAttribute('aria-label',starred(p.id)?'取消收藏':'收藏題目')});nav.append(star)};top.append(nav);app.append(top);
 let heading=node('div',null,'work-heading'),labels=node('div',null,'labels');labels.append(node('span','UVa '+p.id),node('span','· '+p.cpe),node('span','· '+p.category),makeStatus(p.id));heading.append(node('div','題目 '+String(n+1).padStart(2,'0')+' / '+data.length,'eyebrow'),node('h1',p.title),labels);app.append(heading);
 let tabs=node('div',null,'mobile-tabs'),work=node('div',null,'workspace'),problem=node('section',null,'panel problem-panel'),practice=node('section',null,'panel practice-panel'),answer=node('section',null,'panel answer');app.append(work);work.append(tabs,problem,practice,answer);
 function selectTab(t){if(t==='practice'&&matchMedia('(min-width:901px)').matches)t='problem';activeTab=t;work.dataset.tab=t;$$('button',tabs).forEach(b=>{let a=b.dataset.tab===t;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});if(t==='solution')answer.hidden=false}
 for(let [t,l] of [['problem','題目說明'],['practice','程式碼'],['solution','參考解答']]){let b=button(l,()=>selectTab(t));b.dataset.tab=t;tabs.append(b)}selectTab(activeTab);
 let ph=node('div',null,'panel-head');ph.append(node('h2','題目說明'),link('英文原題 PDF ↗',p.url,'btn',true));problem.append(ph,node('p',p.summary,'description'));
 problem.append(node('p','此為中文摘要；完整輸入格式、限制與題目敘述請以原題為準。','notice'));
 sample(problem,'Sample Input · 原題範例輸入',p.input);sample(problem,'Sample Output · 原題範例輸出',p.output);
 let official=link('前往 VJudge 正式評判 ↗','https://vjudge.net/problem/UVA-'+p.id,'btn',true);let oh=node('div',null,'hint');oh.append(node('strong','正式 AC 驗證'),node('p','在評判網站提交程式並查看結果。本站不會自動取得其隱藏測資或 AC 狀態。'),official);problem.append(oh);
 let eh=node('div',null,'panel-head');eh.append(node('h2','程式編輯器'),node('span','C (GCC)  ·  main.c','file-tab'));practice.append(eh);
 let editor=node('textarea',null,'editor');editor.value=state.drafts[p.id]??starter;editor.spellcheck=false;editor.autocapitalize='off';editor.autocomplete='off';editor.setAttribute('autocorrect','off');editor.setAttribute('aria-label','C 語言程式碼');practice.append(editor);
 editor.addEventListener('input',()=>{state.drafts[p.id]=editor.value;save()});
 editor.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();let a=editor.selectionStart,b=editor.selectionEnd;editor.setRangeText('    ',a,b,'end');editor.dispatchEvent(new Event('input'))}});
 let actions=node('div',null,'actions'),result=node('div',null,'result');result.setAttribute('aria-live','polite');result.setAttribute('aria-atomic','true');
 let run=button('執行範例',submit,'primary run-button'),cancel=button('停止等待',()=>controller?.abort());cancel.hidden=!pending;run.disabled=pending;
 run.prepend(glyph('play'));actions.append(run,cancel,button('重設',()=>{if(editor.value!==starter&&!confirm('清除目前草稿？'))return;editor.value=starter;editor.dispatchEvent(new Event('input'))}),button('下載 .c',()=>downloadCode(p,editor.value)));
 practice.append(actions,node('p','程式碼與範例輸入將送往 Wandbox 執行。草稿和紀錄僅存在此瀏覽器；請勿輸入個資。','notice'),result);showResult(result,p,resultById[p.id]);
 async function submit(){if(pending)return;if(!editor.value.trim()){toast('請先輸入程式碼');return}if(editor.value.length>60000){toast('程式碼超出 60,000 字元限制');return}
 const code=editor.value;pending=true;controller=new AbortController();let timeout=setTimeout(()=>controller.abort(),35000);run.disabled=true;cancel.hidden=false;showResult(result,p,{kind:'attempt',title:'正在編譯並執行…',detail:'正在等待外部 GCC 服務回應。'});
 try{let raw=await runRemote(code,p.input,controller.signal),r={...interpret(raw,p.output),compiler:raw.compiler};resultById[p.id]=r;state.history.unshift({id:p.id,kind:r.kind,title:r.title,time:Date.now(),compiler:r.compiler});state.history=state.history.slice(0,300);save();if(activeId===p.id)showResult(result,p,r)}
 catch(e){let r={kind:'attempt',title:'尚未取得驗證結果',detail:e.name==='AbortError'?'已停止等待或服務逾時，未判定答案。':'編譯服務不可用：'+e.message+'。可稍後重試，或下載 .c 在本機 GCC 驗證。'};resultById[p.id]=r;if(activeId===p.id)showResult(result,p,r)}
 finally{clearTimeout(timeout);pending=false;controller=null;run.disabled=false;cancel.hidden=true;if(activeId){const current=get(activeId);if(current&&(activeId!==p.id||!document.contains(run)))renderProblem(current);else{let st=$('.work-heading .status');if(st)st.replaceWith(makeStatus(p.id))}}}
 }
 let details=node('details',null,'answer answer-inline'),summary=node('summary','查看參考解答');details.append(summary,solutionContent(p,editor,selectTab));practice.append(details);
 answer.append(node('h2','參考解答'),solutionContent(p,editor,selectTab));selectTab(activeTab)
}
function renderHistory(){activeId=null;app.replaceChildren(heading('練習紀錄','查看每次範例驗證結果；紀錄僅保存在這台裝置。'),stats());let panel=node('section',null,'panel');app.append(panel);let h=node('div',null,'search-area');h.append(node('h2','最近提交'),node('p','最多保留 300 次。範例通過不代表正式 AC。','notice'));panel.append(h);if(!state.history.length){let empty=node('div',null,'empty');empty.append(node('p','目前沒有提交紀錄。'),link('前往題庫','#problems','btn primary'));panel.append(empty);return}for(let x of state.history){let p=get(x.id);if(!p)continue;let row=node('div',null,'history-row'),l=node('div');l.append(link(p.title,'#p/'+p.id),node('small','UVa '+p.id+' · '+fmtTime(x.time)));row.append(l,node('span',x.title,'status '+(x.kind==='pass'?'pass':'fail')));panel.append(row)}}
function route(){if(pending){controller?.abort()}const hash=location.hash;let p=get(hash.startsWith('#p/')?hash.slice(3):'');document.body.classList.toggle('solving',!!p);$('#nav-problems').classList.toggle('active',hash!=='#history');$('#nav-history').classList.toggle('active',hash==='#history');if(p){activeTab='problem';renderProblem(p)}else if(hash==='#history')renderHistory();else renderList();window.scrollTo(0,0)}
(async()=>{try{const r=await fetch('./problems.json',{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);data=await r.json();if(!Array.isArray(data)||data.length!==56||new Set(data.map(p=>p.id)).size!==56||data.some(p=>!/^\d+$/.test(p.id)||!p.title||!p.solution||!p.input||!p.output||!/^https:\/\/onlinejudge\.org\/external\/\d+\/\d+\.pdf$/.test(p.url)))throw Error('題庫內容不完整');window.addEventListener('hashchange',route);route()}catch(e){app.replaceChildren(node('h2','無法載入題庫'),node('p',e.message),button('重新整理',()=>location.reload()))}})();