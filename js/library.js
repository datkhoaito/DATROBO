/* ===== Thư viện: viết block mới bằng JS rồi thêm vào, không cần sửa lõi ===== */
const lib={blocks:a=>Blockly.common.defineBlocksWithJsonArray(a),gen:(t,f)=>{F[t]=f},python:P,
 category:(n,c,items)=>{LIBCATS=LIBCATS.filter(x=>x[0]!==n);LIBCATS.push([n,c,items])}};
const saveLibs=()=>{try{localStorage.setItem('esp32ide_libs',JSON.stringify(LIBS))}catch(e){dwarn(e)}};
/* ===== Xác nhận trước khi chạy thư viện JS đến từ project/autosave (mã thư viện có toàn quyền trong trang) ===== */
function libsToConfirm(list){return list.filter(l=>!LIBS.some(x=>x.name===l.name&&x.code===l.code))}
function confirmLibs(list,src){return new Promise(res=>{const d=document.createElement('div'),p=document.createElement('p'),ul=document.createElement('ul');
 p.style.margin='0 0 8px';p.textContent=src+i18t(' chứa thư viện JavaScript. Thư viện chạy với toàn quyền trong trang này (đọc dữ liệu đã lưu, điều khiển thiết bị). Chỉ tiếp tục nếu bạn tin nguồn của file.');
 ul.style.cssText='margin:0;padding-left:18px';list.forEach(l=>{const li=document.createElement('li');li.textContent=String(l.name||i18t('(không tên)'))+' ('+(l.code.length/1024).toFixed(1)+' KB)';ul.appendChild(li)});
 d.append(p,ul);modal(i18t('Chạy thư viện từ project?'),d,()=>{res(true)},i18t('Tin tưởng và chạy'));
 $('dNo').onclick=()=>{$('dlg').style.display='none';res(false)}})}
function applyLibs(){LIBCATS=[];const er=[];LIBS.forEach(l=>{try{new Function('lib','Blockly',l.code)(lib,Blockly)}catch(e){er.push(l.name+': '+e.message)}});buildCats();gen();return er.join('\n')}

/* ===== Danh mục thư viện / ví dụ: đọc từ thư mục lib/ và examples/ (mỗi mục một thư mục có info.json) ===== */
Object.assign(I18N_EN,{'Thêm':'Add','Gỡ':'Remove','Xong':'Done','Đang tải…':'Loading…','Thư viện có sẵn':'Available libraries','Thư viện của bạn (từ file)':'Your libraries (from files)',
 'Thêm thư viện từ file .js (tự viết)':'Add a library from a .js file (your own)','Không tải được danh sách. Hãy kiểm tra kết nối hoặc thư mục lib/.':'Could not load the list. Check your connection or the lib/ folder.',
 'Phiên bản ':'Version ','Tác giả: ':'Author: ','Cần thư viện: ':'Needs library: ','Mở':'Open','Chưa có thư viện nào.':'No libraries yet.',
 'Chọn ví dụ để nạp vào vùng soạn thảo. Ví dụ cần thư viện sẽ tự thêm thư viện đó.':'Pick an example to load. If it needs a library, that library is added automatically.',
 'Không mở được ví dụ: ':'Could not open the example: ','Thiếu thư viện: ':'Missing library: ','Không thêm được thư viện: ':'Could not add the library: ','Tất cả':'All','Cảm biến':'Sensors','Hiển thị':'Display','Nâng cao':'Advanced','Cấp 1':'Level 1','Cấp 2':'Level 2','Cấp 1 · tiểu học – THCS':'Level 1 · primary – lower secondary','Cấp 2 · THCS – THPT':'Level 2 · lower – upper secondary','Phần cứng: ':'Hardware: ','Đã tự thêm thư viện: ':'Library added automatically: '});
const GROUP_LABEL={sensor:'Cảm biến',display:'Hiển thị',advanced:'Nâng cao',iot:'IoT'};
const L10=v=>v&&typeof v==='object'?(v[LANG]||v.vi||''):(v||'');
async function loadCatalog(kind){const base='./'+kind+'/',idx=await(await fetch(base+'index.json')).json(),out=[];
 for(const id of (idx.items||[])){try{const info=await(await fetch(base+id+'/info.json')).json();info.id=id;info.base=base+id+'/';out.push(info)}catch(e){dwarn(e)}}return out}
function catalogCard(info,btns,tag){const c=document.createElement('div');c.className='cat-card';
 if(info.preview){const im=document.createElement('img');im.src=info.base+info.preview;im.alt=L10(info.name);im.loading='lazy';im.onerror=()=>im.remove();c.appendChild(im)}
 const b=document.createElement('div');b.className='cat-body';const t=document.createElement('b');t.textContent=L10(info.name);const p=document.createElement('p');p.textContent=L10(info.description);b.append(t,p);
 const meta=[info.version?i18t('Phiên bản ')+info.version:'',info.author?i18t('Tác giả: ')+info.author:''].filter(Boolean).join(' · ');
 if(info.level||info.group){const bd=document.createElement('div');bd.className='cat-badges';
  if(info.level){const x=document.createElement('span');x.className='cat-lv lv'+info.level;x.textContent=i18t('Cấp '+info.level);bd.appendChild(x)}
  if(info.group&&GROUP_LABEL[info.group]){const x=document.createElement('span');x.className='cat-gr';x.textContent=i18t(GROUP_LABEL[info.group]);bd.appendChild(x)}
  b.insertBefore(bd,t)}
 if(info.hardware){const hw=document.createElement('small');hw.textContent=i18t('Phần cứng: ')+info.hardware;b.appendChild(hw)}
 if(meta){const m=document.createElement('small');m.textContent=meta;b.appendChild(m)}
 if(tag){const g=document.createElement('small');g.className='cat-tag';g.textContent=tag;b.appendChild(g)}
 btns.forEach(x=>b.appendChild(x));c.appendChild(b);return c}
function catButton(text,fn,danger){const x=document.createElement('button');x.className='cat-btn'+(danger?' danger':'');x.textContent=text;x.onclick=fn;return x}
/* Thêm một thư viện trong lib/ vào dự án (mã được lưu cùng dự án như thư viện từ file) */
async function installCatalogLib(info){const r=await fetch(info.base+(info.lib||'lib.js'));if(!r.ok)throw new Error('HTTP '+r.status);const code=await r.text(),l={name:info.id,code},old=LIBS;
 LIBS=[...LIBS.filter(x=>x.name!==l.name),l];const e=applyLibs();if(e){LIBS=old;applyLibs();throw new Error(e)}saveLibs()}
/* Dự án dùng block của thư viện trong lib/ (khai báo "prefixes" trong info.json) mà máy chưa có thư viện đó: tự thêm. */
let _catLib=null;const libCatalog=()=>_catLib||(_catLib=loadCatalog('lib').catch(e=>{_catLib=null;throw e}));
async function ensureCatalogLibs(state){try{const types=new Set();(function w(o){if(o&&typeof o==='object'){if(typeof o.type==='string')types.add(o.type);for(const k in o)w(o[k])}})(state);
 if(!types.size)return;const cat=await libCatalog(),added=[];
 for(const info of cat){if(LIBS.some(l=>l.name===info.id))continue;const pre=info.prefixes||[];
  if(pre.length&&[...types].some(t=>pre.some(p=>t.startsWith(p)))){await installCatalogLib(info);added.push(L10(info.name))}}
 if(added.length)log(i18t('Đã tự thêm thư viện: ')+added.join(', ')+'\n')}catch(e){dwarn(e)}}
function openLib(){const d=document.createElement('div');d.className='cat-wrap';
 const h1=document.createElement('h4'),grid=document.createElement('div'),h2=document.createElement('h4'),mine=document.createElement('div'),h3=document.createElement('h4'),f=document.createElement('input'),er=document.createElement('div');
 h1.textContent=i18t('Thư viện có sẵn');const chips=document.createElement('div');chips.className='cat-chips';let flt='all';
 [['all','Tất cả'],['lv1','Cấp 1'],['lv2','Cấp 2'],['sensor','Cảm biến'],['display','Hiển thị'],['advanced','Nâng cao'],['iot','IoT']].forEach(([k,lb])=>{const c=document.createElement('button');c.className='cat-chip'+(k===flt?' on':'');c.textContent=i18t(lb);c.onclick=()=>{flt=k;[...chips.children].forEach(x=>x.classList.toggle('on',x===c));draw()};chips.appendChild(c)});h2.textContent=i18t('Thư viện của bạn (từ file)');h3.textContent=i18t('Thêm thư viện từ file .js (tự viết)');
 grid.className='cat-grid';grid.textContent=i18t('Đang tải…');f.type='file';f.accept='.js';f.className='fi';er.className='er';
 let cat=[],failed=false;
 const draw=()=>{grid.innerHTML='';
  if(failed){grid.textContent=i18t('Không tải được danh sách. Hãy kiểm tra kết nối hoặc thư mục lib/.')}
  cat.filter(i=>flt==='all'||(flt==='lv1'&&i.level===1)||(flt==='lv2'&&i.level===2)||i.group===flt).forEach(info=>{const has=LIBS.some(l=>l.name===info.id);
   const btn=catButton(has?i18t('Gỡ'):i18t('Thêm'),async()=>{er.textContent='';
    try{if(has){LIBS=LIBS.filter(l=>l.name!==info.id);saveLibs();applyLibs()}else await installCatalogLib(info)}catch(e){er.textContent=i18t('Không thêm được thư viện: ')+e.message}draw()},has);
   grid.appendChild(catalogCard(info,[btn]))});
  mine.innerHTML='';const own=LIBS.filter(l=>!cat.some(c=>c.id===l.name));
  own.forEach(l=>{const r=document.createElement('div');r.className='lr';const sp=document.createElement('span');sp.textContent=l.name;r.appendChild(sp);
   const x=document.createElement('button');x.textContent=i18t('Xoá');x.onclick=()=>{LIBS=LIBS.filter(y=>y!==l);saveLibs();applyLibs();draw()};r.appendChild(x);mine.appendChild(r)});
  h2.style.display=mine.style.display=own.length?'':'none'};
 f.onchange=()=>{const fl=f.files[0];if(!fl)return;er.textContent='';
  fl.text().then(code=>{const l={name:fl.name.replace(/\.js$/,''),code},old=LIBS;LIBS=[...LIBS.filter(x=>x.name!==l.name),l];const e=applyLibs();
   if(e){LIBS=old;applyLibs();er.textContent=i18t('Lỗi trong thư viện:\n')+e}else saveLibs();f.value='';draw()})};
 d.append(h1,chips,grid,h2,mine,h3,f,er);draw();
 modal(i18t('Thư viện block'),d,()=>true,i18t('Xong'));
 loadCatalog('lib').then(c=>{cat=c;draw()}).catch(e=>{dwarn(e);failed=true;draw()})}
try{LIBS=JSON.parse(localStorage.getItem('esp32ide_libs')||'[]')}catch(e){LIBS=[]}
