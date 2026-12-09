/* ===== Kết nối USB (Web Serial) và BLE (Nordic UART) ===== */
const enc=new TextEncoder(),dec=new TextDecoder(),NUS='6e400001-b5a3-f393-e0a9-e50e24dcca9e';
let via=null,writer,bleRx,usbPort,usbReader;
let lbuf='';
let LH=null,pend='',flT=0;
const log=t=>{pend+=t;if(!flT)flT=setTimeout(flushLog,80)};
function flushLog(){flT=0;const t=pend;pend='';if(!t)return;const c=$('con');c.textContent+=t.replace(/\x1f/g,'💬 ');
 if(c.textContent.length>20000)c.textContent=c.textContent.slice(-12000);c.scrollTop=c.scrollHeight;
 lbuf+=t;const ls=lbuf.split('\n');lbuf=ls.pop();if(lbuf.length>500)lbuf='';let info=null;
 if(LH)ls.forEach(l=>{if(LH)LH(l)});
 ls.slice(-200).forEach(l=>{const k=l.indexOf('\x1f');if(k>=0){info=l.slice(k+1).trim();return}const m=l.trim().match(/^([\w.\-\/]+)\s*=\s*(.+)$/);if(m)iotIn('dev',m[1],m[2])});
 if(info!==null)say(info)};
function status(t){$('st').textContent=via?i18t2("Đã kết nối {0}{1}",[via==='usb'?'USB':'BLE',t?': '+t:'']):i18t('Chưa kết nối thiết bị');
 $('bUsb').classList.toggle('on',via==='usb');['bBle','dBle'].forEach(i=>{$(i).classList.toggle('on',via==='ble');$(i).title=via==='ble'?i18t('Ngắt kết nối BLE'):i18t('Kết nối BLE')});$('bUsb').title=via==='usb'?i18t('Ngắt kết nối USB'):i18t('Kết nối USB')}
let sendQ=Promise.resolve();
function send(s){const job=sendQ.then(()=>sendNow(s));sendQ=job.catch(()=>{});return job}
async function sendNow(s){
 if(via==='usb'){for(let i=0;i<s.length;i+=128){await writer.write(enc.encode(s.slice(i,i+128)));await sleep(8)}}
 else if(via==='ble'){await bleWrite(enc.encode(s))}
 else throw new Error(i18t('Chưa kết nối thiết bị'))}
const guard=f=>async(...a)=>{try{await f(...a)}catch(e){log(i18t('\n[Lỗi] ')+e.message+'\n');$('st').textContent=i18t('Lỗi: ')+e.message}};
$('bUsb').onclick=guard(async()=>{if(via==='usb')return usbClose();if(via==='ble')bleDisc();
 if(!navigator.serial)throw new Error(i18t('Cần Chrome/Edge qua localhost để dùng Web Serial'));
 const port=usbPort=await navigator.serial.requestPort();await port.open({baudRate:115200});
 writer=port.writable.getWriter();via='usb';status();
 (async()=>{const r=usbReader=port.readable.getReader();try{for(;;){const{value,done}=await r.read();if(done)break;log(dec.decode(value,{stream:true}))}}catch(e){dwarn(e)}
  r.releaseLock();via=null;status()})();
 if(run)await startDashProgram()});
let bleDev=null,lastRx='';
const RXU='6e400002-b5a3-f393-e0a9-e50e24dcca9e',TXU='6e400003-b5a3-f393-e0a9-e50e24dcca9e';
let bleWrLog=0,bleChunk=20,bleWriteCount=0;
async function bleWrite(b){
 const chunk=Math.max(20,Math.min(bleChunk,244));
 for(let i=0;i<b.length;i+=chunk){
  const c=b.slice(i,i+chunk);let ok=false,lastErr=null;
  for(let t=0;t<6&&!ok;t++){
   if(!bleDev||!bleDev.gatt.connected)throw new Error(i18t('Thiết bị BLE đã ngắt kết nối, hãy kết nối lại'));
   try{
    if(bleRx.writeValueWithoutResponse){await bleRx.writeValueWithoutResponse(c);if(!bleWrLog){bleWrLog=1;dbg(i18t('ghi BLE: writeWithoutResponse, gói ')+chunk+' byte')}ok=true}
    else if(bleRx.writeValueWithResponse){await bleRx.writeValueWithResponse(c);ok=true}
    else {await bleRx.writeValue(c);ok=true}
   }catch(e){lastErr=e;if(e&&/in progress|busy|queue/i.test(e.message||'')){await sleep(8+t*8);continue}
    try{if(bleRx.writeValueWithResponse){await bleRx.writeValueWithResponse(c);ok=true;dbg('BLE fallback writeWithResponse')}else throw e}
    catch(e2){lastErr=e2;await sleep(12+t*10)}}
  }
  if(!ok)throw lastErr||new Error(i18t('Ghi BLE thất bại'));
  bleWriteCount++;if(bleWriteCount%16===0)await sleep(2);
 }
}
async function bleOpen(){lbuf='';pend='';lastRx='';bleChunk=20;
 try{const sv=await(await bleDev.gatt.connect()).getPrimaryService(NUS);
  bleRx=await sv.getCharacteristic(RXU);const tx=await sv.getCharacteristic(TXU);
  tx.addEventListener('characteristicvaluechanged',e=>{let t=dec.decode(e.target.value,{stream:true});const m=t.match(/\x1e(\d+)\n/);if(m){bleChunk=Math.max(20,Math.min(+m[1]-3,244));dbg('MTU '+m[1]+i18t(' -> gói ghi ')+bleChunk+' byte');t=t.replace(m[0],'')}lastRx=(lastRx+t).slice(-80);if(t)log(t)});
  await tx.startNotifications();await sleep(300);via='ble';status(bleDev.name)}
 catch(e){try{bleDev.gatt.disconnect()}catch(_){dwarn(_)}via=null;throw e}}
function bleDisc(){try{bleDev.gatt.disconnect()}catch(e){dwarn(e)}via=null;status()}
const bleConn=guard(async()=>{
 if(via==='ble')return bleDisc();if(via==='usb')await usbClose();
 if(!navigator.bluetooth)throw new Error(i18t('Cần Chrome/Edge qua localhost để dùng Web Bluetooth'));
 bleDev=await navigator.bluetooth.requestDevice({filters:[{services:[NUS]}]});
 bleDev.addEventListener('gattserverdisconnected',()=>{dbg(i18t('sự kiện gattserverdisconnected (via=')+via+')');if(via==='ble'){via=null;status()}});await bleOpen();
 if(run)await startDashProgram()});
$('bBle').onclick=bleConn;$('dBle').onclick=bleConn;

