/* ===== Hộp thoại dùng chung (đổi tên, thư viện) ===== */
function modal(title,body,ok,okText){$('dT').textContent=title;$('dB').innerHTML='';$('dB').appendChild(body);$('dOk').textContent=okText||'OK';$('dlg').style.display='flex';
 const close=()=>$('dlg').style.display='none';$('dNo').onclick=close;$('dOk').onclick=()=>{if(ok()!==false)close()}}
function ask(msg,okText,fn){const p=document.createElement('p');p.textContent=msg;p.style.margin='0';modal(i18t('Xác nhận'),p,()=>{fn()},okText)}
function askName(title,val,cb,okText){const i=document.createElement('input');i.className='fi';i.value=val;
 modal(title,i,()=>{cb(i.value)},okText||i18t('Đổi tên'));i.onkeydown=e=>{if(e.key==='Enter')$('dOk').click()};setTimeout(()=>{i.focus();i.select()},30)}
function confirmAsync(msg,okText){return new Promise(res=>{const p=document.createElement('p');p.style.margin='0';p.textContent=msg;modal(i18t('Xác nhận'),p,()=>{res(true)},okText||'OK');$('dNo').onclick=()=>{$('dlg').style.display='none';res(false)}})}
if(Blockly.dialog){   /* Tạo biến, xác nhận... của Blockly cũng dùng hộp thoại của app */
 Blockly.dialog.setPrompt((m,d,cb)=>askName(m,d,cb,'OK'));Blockly.dialog.setAlert((m,cb)=>ask(m,'OK',()=>cb&&cb()));Blockly.dialog.setConfirm((m,cb)=>ask(m,'OK',()=>cb(true)))}
