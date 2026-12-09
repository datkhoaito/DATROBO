/* ===== Dự án: lưu / mở ===== */
/* Xuất project: phát hiện mật khẩu/token dạng chữ thường và hỏi trước khi xuất */
const SECRET_INPUTS={iot_wifi_connect:{PW:i18t('Mật khẩu WiFi (trong block)')},iot_fb_config:{AUTH:i18t('Token Firebase (trong block)')}};
function eachBlock(n,fn){if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>eachBlock(x,fn));return}if(typeof n.type==='string')fn(n);Object.keys(n).forEach(k=>{if(n[k]&&typeof n[k]==='object')eachBlock(n[k],fn)})}
function secretTexts(b){const out=[],spec=SECRET_INPUTS[b.type];if(!spec)return out;
 Object.keys(spec).forEach(inp=>{const slot=b.inputs&&b.inputs[inp];if(!slot)return;[slot.block,slot.shadow].forEach(c=>{if(c&&c.type==='text'&&c.fields&&typeof c.fields.TEXT==='string'&&c.fields.TEXT)out.push({label:spec[inp],node:c})})});return out}
function projectSecrets(snap){const f=new Set();eachBlock(snap.blocks,b=>secretTexts(b).forEach(x=>f.add(x.label)));const ic=(snap.settings&&snap.settings.iot)||{};
 if(ic.fbAuth)f.add(i18t('Token Firebase (cấu hình IoT)'));if(ic.mqttPass)f.add(i18t('Mật khẩu MQTT (cấu hình IoT)'));return [...f]}
function stripSecrets(snap){const c=JSON.parse(JSON.stringify(snap));eachBlock(c.blocks,b=>secretTexts(b).forEach(x=>{x.node.fields.TEXT=''}));
 if(c.settings&&c.settings.iot){if(c.settings.iot.fbAuth)c.settings.iot.fbAuth='';if(c.settings.iot.mqttPass)c.settings.iot.mqttPass=''}if(!c.manual)c.py='';return c}
function downloadProject(snap){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:'application/json'}));a.download=($('name').value||'untitled')+'.json';a.click()}
$('bDl').onclick=()=>{const snap=projectSnapshot(),found=projectSecrets(snap);if(!found.length){downloadProject(snap);return}
 const d=document.createElement('div'),p=document.createElement('p'),ul=document.createElement('ul'),note=document.createElement('p'),withBtn=document.createElement('button');
 p.style.margin='0 0 8px';p.textContent=i18t('File project đang chứa thông tin nhạy cảm ở dạng chữ thường, ai nhận file cũng đọc được:');
 ul.style.cssText='margin:0 0 8px;padding-left:18px';found.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li)});
 note.style.cssText='margin:0 0 10px;font-size:12px;opacity:.75';
 note.textContent=i18t('Bản không kèm bí mật sẽ xoá các giá trị trên (nhập lại sau khi mở)')+($('manual').checked?i18t('. Mã Python soạn tay không được lọc tự động, hãy tự kiểm tra.'):i18t(' và bỏ mã Python sinh tự động (sinh lại khi mở).'));
 withBtn.textContent=i18t('Xuất kèm bí mật');withBtn.style.cssText='border:0;border-radius:8px;padding:7px 12px;background:#fee2e2;color:#b91c1c;cursor:pointer;font:inherit';
 withBtn.onclick=()=>{$('dlg').style.display='none';downloadProject(snap)};
 d.append(p,ul,note,withBtn);modal(i18t('Xuất project'),d,()=>{downloadProject(stripSecrets(snap))},i18t('Xuất không kèm bí mật'))};
$('bOpen').onclick=()=>$('fOpen').click();
$('fOpen').onchange=async e=>{try{const f=e.target.files[0],d=JSON.parse(await f.text());await openProjectData(d,f.name)}
 catch(x){ask(i18t('File dự án không hợp lệ'),'OK',()=>{})}e.target.value=''};
/* Mở dữ liệu dự án (từ file hoặc từ thư mục examples/): dự án hiện tại được lưu thành một phiên bản trước khi mở */
async function openProjectData(d,fname){
 const incoming=Array.isArray(d.libs)?d.libs.filter(l=>l&&typeof l==='object'&&typeof l.code==='string'):[];const fresh=libsToConfirm(incoming);if(fresh.length&&!await confirmLibs(fresh,i18t('Dự án \"')+fname+'\"')){log(i18t('[Thư viện] Đã huỷ mở dự án vì chưa xác nhận thư viện.\n'));return false}if(incoming.length){LIBS=[...LIBS.filter(l=>!incoming.some(x=>x.name===l.name)),...incoming];saveLibs();const libErr=applyLibs();if(libErr)log(i18t('[Thư viện] ')+libErr+'\n')}const miss=(d.libs||[]).filter(l=>typeof l==='string').filter(n=>!LIBS.some(l=>l.name===n));if(miss.length){ask(i18t('Dự án cần thư viện chưa cài: ')+miss.join(', ')+i18t('. Hãy cài thư viện rồi mở lại.'),'OK',()=>{});return false}
 if(idbOk){await doSave({version:true,note:i18t('Trước khi mở file'),force:true});curPid=newPid();lastVh='';lastVerTs=Date.now();base=null;try{localStorage.setItem(CUR_KEY,curPid)}catch(x){dwarn(x)}}   /* file mở thành dự án mới, dự án hiện tại được giữ nguyên */
  await ensureCatalogLibs(d.blocks);
  Blockly.serialization.workspaces.load(d.blocks,ws);migrateProgramLog();if(d.mas){Object.assign(MAS,d.mas);masShow()}W=d.dash||[];wid=Math.max(0,...W.map(w=>+w.id.slice(1)));IW=d.iot||[];iwid=Math.max(0,...IW.map(w=>+w.id.slice(1)));renderIot();$('manual').checked=!!d.manual;$('name').value=d.name||fname.replace(/\.json$/,'');if(d.settings&&d.settings.iot)IC={...IC,...d.settings.iot};renderDash();$('manual').checked?$('py').value=d.py:gen();saveAuto();return true
}

