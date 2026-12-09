/* ===== Tiện ích giao diện: Undo/Redo, toàn màn hình, theme, ngôn ngữ ===== */
const UI_PREF_KEY='datrobo_ui_preferences';
let uiPrefs={theme:'light',accent:'#0ea5e9',fontSize:14,language:'vi'};
try{uiPrefs={...uiPrefs,...JSON.parse(localStorage.getItem(UI_PREF_KEY)||'{}')}}catch(e){dwarn(e)}
function saveUiPrefs(){try{localStorage.setItem(UI_PREF_KEY,JSON.stringify(uiPrefs))}catch(e){dwarn(e)}}
function applyUiPrefs(){
 document.body.classList.toggle('app-dark',uiPrefs.theme==='dark');
 document.documentElement.style.setProperty('--app-accent',uiPrefs.accent||'#0ea5e9');
 document.documentElement.style.setProperty('--app-font',(uiPrefs.fontSize||14)+'px');
 $('bLang').textContent=uiPrefs.language==='en'?'EN':'VI';
 $('bLang').title=uiPrefs.language==='en'?'Switch to Vietnamese':i18t('Chuyển sang English');
 try{const tc=document.querySelector('meta[name="theme-color"]'),bg=getComputedStyle($('top')).backgroundColor;if(tc&&bg)tc.setAttribute('content',bg)}catch(e){dwarn(e)}
}
function updateHistoryButtons(){
 const undo=$('bUndo'),redo=$('bRedo');
 if(!undo||!redo)return;
 try{
  const canUndo=ws.undoStack_&&ws.undoStack_.length>0;
  const canRedo=ws.redoStack_&&ws.redoStack_.length>0;
  undo.disabled=!canUndo;redo.disabled=!canRedo;
  undo.style.opacity=canUndo?'1':'.4';redo.style.opacity=canRedo?'1':'.4';
 }catch(e){dwarn(e)}
}
$('bUndo').onclick=()=>{try{ws.undo(false);updateHistoryButtons();gen()}catch(e){dwarn(e)}};
$('bRedo').onclick=()=>{try{ws.undo(true);updateHistoryButtons();gen()}catch(e){dwarn(e)}};
document.addEventListener('keydown',e=>{
 const tag=(e.target&&e.target.tagName||'').toLowerCase();
 if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&tag!=='input'&&tag!=='textarea'){
  e.preventDefault();$('bUndo').click();
 }else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))&&tag!=='input'&&tag!=='textarea'){
  e.preventDefault();$('bRedo').click();
 }
});
ws.addChangeListener(updateHistoryButtons);
$('bFull').onclick=async()=>{
 try{
  if(!document.fullscreenElement){await document.documentElement.requestFullscreen();document.body.classList.add('app-fullscreen')}
  else{await document.exitFullscreen();document.body.classList.remove('app-fullscreen')}
  setTimeout(()=>{try{Blockly.svgResize(ws);if(ed)Blockly.svgResize(ed);if(M==='a')$('aiStudio').style.height='100%'}catch(e){dwarn(e)}},100);
 }catch(e){log(i18t('[Toàn màn hình] Trình duyệt không hỗ trợ hoặc đã từ chối yêu cầu.\n'))}
};
document.addEventListener('fullscreenchange',()=>{
 $('bFull').textContent=document.fullscreenElement?'⤢':'⛶';
 document.body.classList.toggle('app-fullscreen',!!document.fullscreenElement);
 setTimeout(()=>{try{Blockly.svgResize(ws);if(ed)Blockly.svgResize(ed);if(M==='a')$('aiStudio').style.height='100%'}catch(e){dwarn(e)}},100);
});
function openAppearanceSettings(){
 const d=document.createElement('div');
 d.innerHTML=i18t('<label class="fi" style="display:block">Giao diện <select id="uiTheme" class="fi"><option value="light">Sáng</option><option value="dark">Tối</option></select></label>')
 +i18t('<label class="fi" style="display:block">Màu nhấn <input id="uiAccent" type="color" class="fi" style="height:42px;padding:4px"></label>')
 +i18t('<label class="fi" style="display:block">Cỡ chữ <select id="uiFont" class="fi"><option value="13">Nhỏ</option><option value="14">Mặc định</option><option value="15">Lớn</option><option value="16">Rất lớn</option></select></label>')
 +i18t('<p style="font-size:12px;color:#64748b;margin-bottom:0">Thiết lập được lưu trên trình duyệt này và không làm thay đổi project hoặc chương trình ESP32.</p>');
 modal(i18t('Tùy chỉnh giao diện'),d,()=>{
  uiPrefs.theme=$('uiTheme').value;uiPrefs.accent=$('uiAccent').value;uiPrefs.fontSize=+$('uiFont').value;
  saveUiPrefs();applyUiPrefs();
 },i18t('Áp dụng'));
 $('uiTheme').value=uiPrefs.theme;$('uiAccent').value=uiPrefs.accent;$('uiFont').value=String(uiPrefs.fontSize);
}
function applyLanguage(){
 document.documentElement.lang=LANG;
 $('bLang').textContent=LANG==='en'?'EN':'VI';
 $('bLang').title=LANG==='en'?'Switch to Vietnamese':i18t('Chuyển sang English');
 if(LANG==='en'){$('bClr').textContent='Clear';$('edOk').textContent='Done'}   /* 'Xoá'/'Xong' dùng chung từ điển với nhiều chỗ khác nên đặt riêng */
}
/* Đổi ngôn ngữ = lưu lựa chọn, lưu dự án rồi tải lại trang để block, menu và hộp thoại dựng lại bằng ngôn ngữ mới */
$('bLang').onclick=async()=>{
 const next=LANG==='vi'?'en':'vi';
 if(via&&!await confirmAsync(i18t('Đổi ngôn ngữ sẽ tải lại trang và ngắt kết nối thiết bị. Dự án được tự lưu. Tiếp tục?'),i18t('Đổi ngôn ngữ')))return;
 uiPrefs.language=next;saveUiPrefs();
 try{await doSave({force:true})}catch(e){dwarn(e)}
 location.reload()};
$('bSet').addEventListener('click',()=>{});
applyUiPrefs();applyLanguage();

