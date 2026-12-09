/* ===== Autosave + quản lý nhiều dự án (IndexedDB), dự phòng localStorage nếu IndexedDB không dùng được ===== */
/*PROJ_STORE_BEGIN*/
const AUTO_KEY='datrobo_autosave_v2',CUR_KEY='datrobo_current_project',MIG_KEY='datrobo_idb_migrated';
const VER_KEEP=10,VER_GAP_MS=5*60*1000;   /* số bản cũ giữ lại cho mỗi dự án / khoảng cách tối thiểu giữa 2 bản cũ tự động */
let autoTimer=null,restoring=false,autoReady=false,dirty=false,idbOk=false,curPid=null,lastVh='',lastVerTs=0,base=null,pdbP=null;
const newPid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function hash32(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+s.length.toString(36)}
function projectSnapshot(){return {version:2,name:$('name').value,blocks:Blockly.serialization.workspaces.save(ws),dash:W,iot:IW,libs:LIBS,py:$('py').value,manual:$('manual').checked,mas:MAS,settings:{iot:IC}}}
/* -- tầng IndexedDB: meta (danh sách), snap (nội dung hiện tại), versions (bản cũ) -- */
function pdb(){if(pdbP)return pdbP;pdbP=new Promise((ok,no)=>{if(!window.indexedDB){no(new Error(i18t('Trình duyệt không hỗ trợ IndexedDB')));return}
 const q=indexedDB.open('datrobo-projects',1);
 q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('meta',{keyPath:'id'});d.createObjectStore('snap',{keyPath:'id'});d.createObjectStore('versions',{keyPath:'vid',autoIncrement:true}).createIndex('pid','pid')};
 q.onsuccess=()=>{q.result.onversionchange=()=>{q.result.close();pdbP=null};q.result.onclose=()=>{pdbP=null};ok(q.result)};
 q.onerror=()=>no(q.error||new Error(i18t('Không mở được IndexedDB')));q.onblocked=()=>no(new Error(i18t('IndexedDB đang bị chặn bởi tab khác')))});
 pdbP.catch(()=>{pdbP=null});return pdbP}
const idbReq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const txDone=tx=>new Promise((ok,no)=>{tx.oncomplete=()=>ok();tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error||new Error(i18t('Giao dịch IndexedDB bị huỷ')))});
async function pMetaAll(){const db=await pdb();return idbReq(db.transaction('meta').objectStore('meta').getAll())}
async function pGetSnap(id){const db=await pdb();return idbReq(db.transaction('snap').objectStore('snap').get(id))}
async function pVersions(pid){const db=await pdb();return idbReq(db.transaction('versions').objectStore('versions').index('pid').getAll(IDBKeyRange.only(pid)))}
async function pSave(pid,name,json){const db=await pdb(),tx=db.transaction(['meta','snap'],'readwrite'),ms=tx.objectStore('meta');
 const g=ms.get(pid);g.onsuccess=()=>{const m=g.result||{id:pid,vh:''};m.name=name;m.updated=Date.now();m.size=json.length;ms.put(m)};
 tx.objectStore('snap').put({id:pid,json});await txDone(tx)}
async function pAddVersion(pid,name,json,note){const db=await pdb(),h=hash32(json),tx=db.transaction(['meta','versions'],'readwrite'),ms=tx.objectStore('meta'),vs=tx.objectStore('versions');
 vs.add({pid,ts:Date.now(),name,size:json.length,hash:h,note:note||'',json});
 const g=ms.get(pid);g.onsuccess=()=>{const m=g.result;if(m){m.vh=h;ms.put(m)}};
 const ks=vs.index('pid').getAllKeys(IDBKeyRange.only(pid));ks.onsuccess=()=>{const k=ks.result;for(let i=0;i<k.length-VER_KEEP;i++)vs.delete(k[i])};
 await txDone(tx);return h}
async function pDelete(pid){const db=await pdb(),tx=db.transaction(['meta','snap','versions'],'readwrite');tx.objectStore('meta').delete(pid);tx.objectStore('snap').delete(pid);
 const vs=tx.objectStore('versions'),k=vs.index('pid').getAllKeys(IDBKeyRange.only(pid));k.onsuccess=()=>k.result.forEach(x=>vs.delete(x));await txDone(tx)}
async function askPersist(){try{if(!navigator.storage||!navigator.storage.persist)return null;if(navigator.storage.persisted&&await navigator.storage.persisted())return true;return await navigator.storage.persist()}catch(e){dwarn(e);return null}}
/* -- lưu -- */
function saveAuto(){if(restoring||!autoReady)return;dirty=true;clearTimeout(autoTimer);$('saveState').textContent=i18t('Đang lưu…');autoTimer=setTimeout(()=>{doSave()},450)}
async function doSave(opt={}){
 if(restoring||(!autoReady&&!opt.force))return null;
 dirty=false;
 try{const snap=projectSnapshot(),json=JSON.stringify(snap);
  if(idbOk){if(!curPid)curPid=newPid();const h=hash32(json),now=Date.now();
   if(base&&h!==base.h){const b=base;base=null;if(b.h!==lastVh){lastVh=await pAddVersion(curPid,b.name,b.json,i18t('Khi mở'));lastVerTs=now}}   /* trạng thái lúc mở, trước khi bạn sửa */
   await pSave(curPid,snap.name,json);
   if(h!==lastVh&&(opt.version||now-lastVerTs>=VER_GAP_MS)){lastVh=await pAddVersion(curPid,snap.name,json,opt.note||i18t('Tự động'));lastVerTs=now}
   try{localStorage.setItem(CUR_KEY,curPid)}catch(e){dwarn(e)}
  }else localStorage.setItem(AUTO_KEY,json);
  $('saveState').textContent=i18t('Đã tự lưu ')+new Date().toLocaleTimeString(LOC);return json
 }catch(e){$('saveState').textContent=i18t('Không thể autosave (')+(e&&e.name==='QuotaExceededError'?i18t('bộ nhớ trình duyệt đầy'):i18t('xem Console'))+')';log('[Autosave] '+(e&&e.message||e)+'\n');return null}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty&&autoReady&&!restoring){clearTimeout(autoTimer);doSave()}});
/* -- nạp -- */
async function keepUnconfirmed(raw){try{if(idbOk&&curPid)await pAddVersion(curPid,i18t('(chưa xác nhận thư viện)'),raw,i18t('Chưa xác nhận thư viện'));else localStorage.setItem(AUTO_KEY+'_chua_xac_nhan',raw);
 log(i18t('[Dự án] Chưa nạp thư viện lạ. Bản gốc được giữ lại (')+(idbOk?i18t('mục Bản cũ'):AUTO_KEY+'_chua_xac_nhan')+').\n')}catch(e){dwarn(e)}}
async function applySnapshot(d,label,raw){let ok=true;
 try{restoring=true;if(Array.isArray(d.libs)){const inc=d.libs.filter(l=>l&&typeof l.code==='string'),fresh=libsToConfirm(inc);let okLibs=true;
   if(fresh.length&&!await confirmLibs(fresh,label)){okLibs=false;await keepUnconfirmed(raw||JSON.stringify(d))}
   if(okLibs){LIBS=[...LIBS.filter(l=>!inc.some(x=>x.name===l.name)),...inc];saveLibs();applyLibs()}}
  await ensureCatalogLibs(d.blocks);
  Blockly.serialization.workspaces.load(d.blocks,ws);migrateProgramLog();W=Array.isArray(d.dash)?d.dash:[];IW=Array.isArray(d.iot)?d.iot:[];
  wid=Math.max(0,...W.map(w=>parseInt(String(w.id||'w0').slice(1),10)||0));iwid=Math.max(0,...IW.map(w=>parseInt(String(w.id||'i0').slice(1),10)||0));
  if(d.mas&&typeof d.mas==='object')Object.assign(MAS,d.mas);if(d.settings&&d.settings.iot)IC={...IC,...d.settings.iot};
  $('name').value=d.name||'untitled';$('manual').checked=!!d.manual;if(d.manual)$('py').value=d.py||'';
  renderDash();renderIot();masShow();if(!d.manual)gen();$('saveState').textContent=i18t('Đã khôi phục: ')+label;
 }catch(e){ok=false;log(i18t('[Dự án] Không thể khôi phục: ')+e.message+'\n')}finally{restoring=false}
 return ok}
async function initProjects(){let raw=null,d=null;
 try{await pdb();idbOk=true;let metas=await pMetaAll();
  if(!metas.length&&!localStorage.getItem(MIG_KEY)){   /* chuyển bản tự lưu cũ (localStorage) sang IndexedDB, xác minh rồi mới đánh dấu đã chuyển */
   const old=localStorage.getItem(AUTO_KEY);let od=null;if(old){try{od=JSON.parse(old)}catch(e){dwarn(e)}}
   if(od&&od.blocks){const id=newPid(),nm=od.name||'untitled';await pSave(id,nm,old);const chk=await pGetSnap(id);if(!chk||chk.json!==old)throw new Error(i18t('Không xác minh được dữ liệu sau khi chuyển sang IndexedDB'));
    await pAddVersion(id,nm,old,i18t('Chuyển từ bản tự lưu cũ'));localStorage.setItem(CUR_KEY,id);metas=await pMetaAll()}
   localStorage.setItem(MIG_KEY,'1')}
  let id=null;try{id=localStorage.getItem(CUR_KEY)}catch(e){dwarn(e)}
  if(!metas.some(m=>m.id===id))id=metas.length?metas.slice().sort((a,b)=>b.updated-a.updated)[0].id:null;
  if(id){const sn=await pGetSnap(id);if(sn){raw=sn.json;curPid=id;const m=metas.find(x=>x.id===id);lastVh=(m&&m.vh)||''}}
 }catch(e){idbOk=false;curPid=null;raw=null;log(i18t('[Dự án] Không dùng được IndexedDB, quay về localStorage: ')+e.message+'\n')}
 if(!idbOk){try{raw=localStorage.getItem(AUTO_KEY)}catch(e){dwarn(e)}}
 if(raw){try{d=JSON.parse(raw)}catch(e){dwarn(e)}}
 if(d&&d.blocks){await applySnapshot(d,i18t('Bản tự lưu'),raw);if(idbOk)base={json:raw,h:hash32(raw),name:d.name||'untitled'}}
 else if(idbOk&&!curPid)curPid=newPid();
 if(!(d&&d.blocks))addProgramBlock();
 lastVerTs=Date.now();autoReady=true}
/* -- chuyển / tạo / xoá dự án -- */
async function loadProject(pid){const sn=await pGetSnap(pid);if(!sn)throw new Error(i18t('Không tìm thấy dữ liệu dự án'));
 let o;try{o=JSON.parse(sn.json)}catch(e){throw new Error(i18t('Dữ liệu dự án bị hỏng'))}
 const m=(await pMetaAll()).find(x=>x.id===pid);
 curPid=pid;lastVh=(m&&m.vh)||'';lastVerTs=Date.now();base={json:sn.json,h:hash32(sn.json),name:o.name||'untitled'};
 try{localStorage.setItem(CUR_KEY,pid)}catch(e){dwarn(e)}
 if(!await applySnapshot(o,i18t('Dự án "')+(o.name||'untitled')+'"',sn.json))throw new Error(i18t('Không nạp được dự án (xem Console)'))}
async function switchProject(pid){if(pid===curPid)return;
 const prev=curPid,prevJson=await doSave({version:true,note:i18t('Trước khi chuyển dự án'),force:true});
 const was=autoReady;autoReady=false;clearTimeout(autoTimer);
 try{await loadProject(pid)}
 catch(e){curPid=prev;base=null;try{localStorage.setItem(CUR_KEY,prev)}catch(x){dwarn(x)}
  if(prevJson){try{await applySnapshot(JSON.parse(prevJson),i18t('Dự án trước đó'),prevJson)}catch(x){dwarn(x)}}
  throw e}
 finally{autoReady=was;clearTimeout(autoTimer)}}
async function blankProject(){curPid=newPid();lastVh='';lastVerTs=Date.now();base=null;try{localStorage.setItem(CUR_KEY,curPid)}catch(e){dwarn(e)}
 restoring=true;try{ws.clear();W=[];IW=[];wid=0;iwid=0;$('manual').checked=false;$('name').value='untitled';$('py').value='';addProgramBlock();gen();renderDash();renderIot()}finally{restoring=false}
 await doSave({force:true});$('saveState').textContent=i18t('Đã tạo dự án mới')}
async function newProject(){await doSave({version:true,note:i18t('Trước khi tạo dự án mới'),force:true});
 const was=autoReady;autoReady=false;clearTimeout(autoTimer);
 try{await blankProject()}finally{autoReady=was;clearTimeout(autoTimer)}
 askPersist()}
async function restoreVersion(pid,v){if(pid!==curPid)await switchProject(pid);
 await doSave({version:true,note:i18t('Trước khi khôi phục'),force:true});
 let o;try{o=JSON.parse(v.json)}catch(e){throw new Error(i18t('Bản cũ bị hỏng'))}
 const was=autoReady;autoReady=false;clearTimeout(autoTimer);let ok;
 try{ok=await applySnapshot(o,i18t('Bản cũ ')+new Date(v.ts).toLocaleString(LOC),v.json)}finally{autoReady=was}
 if(!ok)throw new Error(i18t('Không khôi phục được (xem Console)'));
 base=null;await doSave({force:true})}
/* -- giao diện quản lý dự án -- */
const fmtT=ts=>new Date(ts).toLocaleString(LOC);
const fmtKB=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function mkBtn(t,fn,danger){const b=document.createElement('button');b.textContent=t;b.style.cssText='border:0;border-radius:8px;padding:5px 9px;margin:4px 6px 0 0;cursor:pointer;font:inherit;background:'+(danger?'#fee2e2':'#e2e8f0')+';color:'+(danger?'#b91c1c':'#0f172a');b.onclick=fn;return b}
const closeDlg=()=>{$('dlg').style.display='none'};
const runUi=fn=>{closeDlg();Promise.resolve().then(fn).catch(e=>ask(i18t('Lỗi: ')+(e&&e.message||e),'OK',()=>{}))};
async function openProjects(){
 if(!idbOk){ask(i18t('Trình duyệt không dùng được IndexedDB nên chỉ có một bản tự lưu duy nhất (localStorage).'),'OK',()=>{});return}
 const d=document.createElement('div');d.style.cssText='max-height:60vh;overflow:auto';
 const add=mkBtn(i18t('+ Dự án mới'),()=>runUi(newProject));add.style.background='#0ea5e9';add.style.color='#fff';
 const list=document.createElement('div');list.style.marginTop='8px';d.append(add,list);
 let metas=[];try{await doSave();metas=(await pMetaAll()).sort((a,b)=>b.updated-a.updated)}catch(e){list.textContent=i18t('Không đọc được danh sách: ')+e.message}
 metas.forEach(m=>{const row=document.createElement('div'),t=document.createElement('div'),inf=document.createElement('div'),cur=m.id===curPid;row.style.cssText='padding:8px 0;border-top:1px solid #cbd5e1';
  t.style.fontWeight='600';t.textContent=(m.name||'untitled')+(cur?i18t('  ● đang mở'):'');inf.style.cssText='font-size:12px;opacity:.7';inf.textContent=fmtT(m.updated)+' · '+fmtKB(m.size||0);row.append(t,inf);
  if(!cur)row.appendChild(mkBtn(i18t('Mở'),()=>runUi(()=>switchProject(m.id))));
  row.appendChild(mkBtn(i18t('Đổi tên'),()=>runUi(()=>renameProject(m.id,m.name||'untitled'))));
  row.appendChild(mkBtn(i18t('Bản cũ'),()=>runUi(()=>openVersions(m.id,m.name||'untitled'))));
  row.appendChild(mkBtn(i18t('Xoá'),()=>runUi(()=>deleteProjectUi(m)),true));list.appendChild(row)});
 if(!metas.length&&!list.textContent)list.textContent=i18t('Chưa có dự án nào.');
 modal(i18t('Dự án của tôi'),d,()=>{},i18t('Đóng'))}
function renameProject(id,old){askName(i18t('Đổi tên dự án'),old,v=>{v=String(v||'').trim()||old;(async()=>{
  if(id===curPid){$('name').value=v;await doSave({force:true})}
  else{const sn=await pGetSnap(id);if(sn){const o=JSON.parse(sn.json);o.name=v;await pSave(id,v,JSON.stringify(o))}}
  setTimeout(openProjects,0)})().catch(e=>log(i18t('[Dự án] ')+e.message+'\n'))},i18t('Đổi tên'))}
function deleteProjectUi(m){ask(i18t('Xoá dự án "')+(m.name||'untitled')+i18t('" cùng toàn bộ bản cũ? Không thể hoàn tác.'),i18t('Xoá'),()=>{(async()=>{
  const wasCur=m.id===curPid;await pDelete(m.id);
  if(wasCur){const was=autoReady;autoReady=false;clearTimeout(autoTimer);
   try{const rest=(await pMetaAll()).sort((a,b)=>b.updated-a.updated);if(rest.length)await loadProject(rest[0].id);else await blankProject()}finally{autoReady=was;clearTimeout(autoTimer)}}
  setTimeout(openProjects,0)})().catch(e=>log(i18t('[Dự án] ')+e.message+'\n'))})}
async function openVersions(pid,name){const vs=(await pVersions(pid)).sort((a,b)=>b.ts-a.ts);
 const d=document.createElement('div'),p=document.createElement('p');d.style.cssText='max-height:60vh;overflow:auto';p.style.cssText='margin:0 0 8px;font-size:13px';
 p.textContent=i18t('Dự án "')+name+i18t('": giữ tối đa ')+VER_KEEP+i18t(' bản cũ. Khôi phục sẽ lưu trạng thái hiện tại thành một bản cũ trước, nên có thể quay lại.');d.appendChild(p);
 if(!vs.length){const e=document.createElement('div');e.textContent=i18t('Chưa có bản cũ nào.');d.appendChild(e)}
 vs.forEach(v=>{const row=document.createElement('div'),t=document.createElement('div');row.style.cssText='padding:6px 0;border-top:1px solid #cbd5e1';t.style.fontSize='13px';
  t.textContent=fmtT(v.ts)+' · '+fmtKB(v.size||0)+(v.note?' · '+v.note:'');row.append(t,mkBtn(i18t('Khôi phục bản này'),()=>runUi(()=>restoreVersion(pid,v))));d.appendChild(row)});
 modal(i18t('Bản cũ'),d,()=>{},i18t('Đóng'))}
/*PROJ_STORE_END*/

