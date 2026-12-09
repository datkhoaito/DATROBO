/* ===== Menu nổi ===== */
const menu=$('menu');
function showMenu(items,x,y){menu.innerHTML='';items.forEach(([t,f,cls])=>{const d=document.createElement('div');d.textContent=t;if(cls)d.className=cls;d.onclick=()=>{menu.style.display='none';f()};menu.appendChild(d)});
 menu.style.display='block';const mw=menu.offsetWidth,mh=menu.offsetHeight;menu.style.left=Math.max(8,Math.min(x,innerWidth-mw-8))+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-Math.min(mh,innerHeight-16)-8))+'px'}
addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.style.display='none';if(!$('pick').contains(e.target)&&e.target!==$('add'))$('pick').style.display='none'},true);
$('bSet').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showMenu([
 [i18t('Lưu project JSON (tải xuống)'),()=>$('bDl').click()],
 [i18t('Mở project JSON (tải lên)'),()=>$('bOpen').click()],
 [i18t('Xuất mã Python (.py)'),exportPython],
 [i18t('Kho chương trình mẫu'),openExamples],
 [i18t('Hướng dẫn sử dụng'),openTutorials],
 [i18t('Tùy chỉnh giao diện'),openAppearanceSettings],
 [i18t('Dự án của tôi (nhiều dự án, bản cũ)'),openProjects],
 [i18t('Hiện / ẩn Console'),()=>{$('conp').classList.contains('show')?hideCon():showCon()}],
 [i18t('Đặt tên Bluetooth cho thiết bị'),openBleName],
 [i18t('Cài loader BLE vào thiết bị (USB)'),()=>ask(i18t('Ghi loader vào main.py trên ESP32 để nạp code qua Bluetooth?'),i18t('Cài'),guard(instLoader))],
 [i18t('Chẩn đoán kết nối BLE'),guard(bleDiag)],
 [i18t('Chẩn đoán thiết bị (USB)'),guard(usbDiag)],
 [i18t('Khởi động lại thiết bị'),guard(async()=>{if(via==='usb'){await send('\x03\x03');await sleep(200);await send('\x02');await sleep(100);await send('\x04');log(i18t('\n[Đã khởi động lại thiết bị]\n'))}else if(via==='ble'){await raw("import machine\nmachine.reset()",false);log(i18t('\n[Đã khởi động lại thiết bị]\n'))}else throw new Error(i18t('Cần kết nối USB hoặc BLE'))})],
 [i18t('Cấu hình IoT (MQTT, Firebase)'),openIotCfg],
 [i18t('Nạp firmware MicroPython'),openFw],
 [i18t('Lưu chương trình vào thiết bị (nạp đè)'),()=>ask(i18t('Ghi chương trình vào ESP32 (app.py)?'),i18t('Nạp đè'),guard(()=>runCode($('py').value,true)))],
 [i18t('Xoá project'),()=>ask(i18t('Xoá dự án hiện tại?'),i18t('Xoá'),()=>{ws.clear();W=[];IW=[];addProgramBlock();renderDash();renderIot();gen()})]],r.left-120,r.bottom+6)};

