/* ===== Chạy / nạp qua raw REPL (USB) ===== */
async function raw(code,save){
 if(via!=='usb'&&via!=='ble')throw new Error(i18t('Cần kết nối USB hoặc BLE để chạy/nạp chương trình'));
 const bl=via==='ble',stopWait=bl?120:80,rawWait=bl?100:80;
 await send('\x03\x03');await sleep(stopWait);await send('\x01');await sleep(rawWait);
 if(save){const w="f=open('app.py','w')\nf.write("+JSON.stringify(code)+")\nf.close()\n";
  code=bl?w+code:CLEAN+w+"try:\n ok=open('main.py').read(20).startswith('# DAT-ROBO-LOADER2')\nexcept OSError:\n ok=False\nif not ok:\n f=open('main.py','w')\n f.write("+JSON.stringify(LOADER)+")\n f.close()\n"}
 await send(code);await send('\x04');
 if(save&&!bl){await sleep(600);await send('\x02\x04');log(i18t('\n[Đã ghi app.py (và loader BLE nếu chưa có), khởi động lại thiết bị]\n'))}
 else if(save)log(i18t('\n[Đã lưu app.py vào thiết bị và đang chạy]\n'))}
const LOADER=String.raw`# DAT-ROBO-LOADER2
# Firmware REPL qua Bluetooth (BLE) cho ESP32 - MicroPython.
# Luu thanh main.py. BLE UART duoc gan vao REPL (os.dupterm) nen giong cong USB:
# Ctrl-C dung chuong trinh, Ctrl-A / Ctrl-D nap va chay code, khong can reset.
# Neu trong CUA_SO ms khong ai ket noi thi chay app.py (neu co).
import bluetooth, machine, os, sys, io, time
CUA_SO = 6000

class _Dr:
  pass
dr = _Dr()
dr.conn = None
dr.hook = None
dr.on_conn = None
dr.on_disc = None
dr.mtu = 23
sys.modules['dr'] = dr

def ten():
  try:
    n = open('ble_name.txt').read().strip()
    if n: return n[:20]
  except OSError:
    pass
  return 'DAT-ROBO'

def quang_cao():
  n = ten().encode()
  adv = bytes([2, 1, 6, 17, 7]) + bytes.fromhex('9ECADC240EE5A9E093F3A3B50100406E')
  ble.gap_advertise(100000, adv, resp_data=bytes([len(n) + 1, 9]) + n)

ble = dr.ble = bluetooth.BLE()
ble.active(True)
try: ble.config(mtu=247)
except Exception: pass
_U = bluetooth.UUID('6E400001-B5A3-F393-E0A9-E50E24DCCA9E')
_T = (bluetooth.UUID('6E400003-B5A3-F393-E0A9-E50E24DCCA9E'), bluetooth.FLAG_NOTIFY)
_R = (bluetooth.UUID('6E400002-B5A3-F393-E0A9-E50E24DCCA9E'), bluetooth.FLAG_WRITE | bluetooth.FLAG_WRITE_NO_RESPONSE)
((tx, rx),) = ble.gatts_register_services(((_U, (_T, _R)),))
dr.tx = tx
try: ble.gatts_set_buffer(rx, 256, True)
except TypeError: ble.gatts_set_buffer(rx, 256)

class Term(io.IOBase):
  def __init__(self):
    self.rb = bytearray()
  def feed(self, x):
    self.rb += x
    if hasattr(os, 'dupterm_notify'): os.dupterm_notify(None)
  def readinto(self, b):
    if not self.rb: return None
    n = min(len(b), len(self.rb))
    b[:n] = self.rb[:n]
    self.rb = self.rb[n:]
    return n
  def read(self, n=-1):
    if not self.rb: return None
    if n < 0 or n > len(self.rb): n = len(self.rb)
    d = bytes(self.rb[:n])
    self.rb = self.rb[n:]
    return d
  def write(self, b):
    c = dr.conn
    if c is None: return len(b)
    m = max(20, dr.mtu - 3)
    i = 0
    k = 0
    while i < len(b):
      try:
        ble.gatts_notify(c, tx, bytes(b[i:i + m]))
        i += m
        k = 0
      except OSError:
        k += 1
        if k > 100 or dr.conn is None: break
        time.sleep_ms(5)
    return len(b)
  def ioctl(self, op, arg):
    if op == 3: return 1 if self.rb else 0
    return 0

term = Term()

def bao_mtu():
  if dr.conn is not None:
    try: ble.gatts_notify(dr.conn, tx, b'\x1e' + str(dr.mtu).encode() + b'\n')
    except OSError: pass

def irq(ev, d):
  if ev == 1:
    dr.conn = d[0]
    if dr.on_conn: dr.on_conn(d[0])
  elif ev == 2:
    dr.conn = None
    dr.mtu = 23
    quang_cao()
    if dr.on_disc: dr.on_disc()
  elif ev == 21:
    dr.mtu = d[1]
    bao_mtu()
  elif ev == 3:
    if d[1] != rx:
      bao_mtu()
      return
    x = ble.gatts_read(rx)
    h = dr.hook
    if h and not (b'\x03' in x or b'\x01' in x or b'\x02' in x or b'\x04' in x):
      h(x)
    else:
      dr.hook = None
      term.feed(x)

ble.irq(irq)
quang_cao()
os.dupterm(term)

def chay_app():
  try:
    code = open('app.py').read()
  except OSError:
    return
  if code.startswith('# DAT-ROBO-LOADER'): return
  try:
    exec(code, {'__name__': '__main__'})
  except KeyboardInterrupt:
    print('Da dung chuong trinh')
  except Exception as e:
    sys.print_exception(e)

_t = time.ticks_ms()
while dr.conn is None and time.ticks_diff(time.ticks_ms(), _t) < CUA_SO:
  time.sleep_ms(50)
if dr.conn is None:
  chay_app()
`;
const CLEAN="import os\ntry:\n s=open('boot.py').read()\n j=s.find('try:\\n import ble_repl')\n if j>=0 and len(s)-j<90:\n  f=open('boot.py','w')\n  f.write(s[:j])\n  f.close()\nexcept OSError:\n pass\ntry:\n os.remove('ble_repl.py')\nexcept OSError:\n pass\n";
const dbg=m=>log('[dbg '+(Math.round(performance.now())%100000)+'ms] '+m+'\n');
const runCode=(code,save)=>raw(code,save);
const waitLine=(re,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>{LH=null;no(new Error(i18t('Thiết bị không phản hồi')))},ms);LH=l=>{const m=l.trim().match(re);if(m){clearTimeout(t);LH=null;ok(m)}}});
async function bleDump(){try{dbg('GATT '+(bleDev.gatt.connected?i18t('đang kết nối'):i18t('ĐÃ NGẮT'))+i18t(', tên=')+bleDev.name);for(const sv of await bleDev.gatt.getPrimaryServices()){dbg(' service '+sv.uuid);for(const c of await sv.getCharacteristics()){const p=c.properties;dbg('   '+c.uuid+' ['+['read','write','writeWithoutResponse','notify'].filter(k=>p[k]).join(',')+']')}}}catch(e){dbg(i18t('dump lỗi: ')+e.message)}}
async function usbDiag(){
 if(via!=='usb')throw new Error(i18t('Cần kết nối USB để chẩn đoán thiết bị'));
 await raw("import os\nprint('[DEV]',os.uname())\nprint('[DEV] files',os.listdir())\nfor n in ('boot.py','main.py','app.py','ble_repl.py'):\n try:\n  t=open(n).read()\n  print('[DEV]',n,len(t),repr(t[:60]),'| loader moi' if 'beat = time' in t else '')\n except OSError:\n  print('[DEV]',n,'khong co')\nif 'main.py' in os.listdir():\n print('[DEV] boot.py day du:',repr(open('boot.py').read()) if 'boot.py' in os.listdir() else '-')\nimport bluetooth\nprint('[DEV] ble active:',bluetooth.BLE().active())",false)}
async function bleDiag(){
 if(via!=='ble')throw new Error(i18t('Hãy bấm nút BLE kết nối trước rồi chẩn đoán'));
 const L=m=>log('[BLE] '+m+'\n');
 L(i18t('Thiết bị: ')+(bleDev.name||'?')+' - GATT '+(bleDev.gatt.connected?i18t('đang kết nối'):i18t('ĐÃ NGẮT'))+i18t(' - gói ghi ')+bleChunk+' byte');
 for(const sv of await bleDev.gatt.getPrimaryServices()){L('Service '+sv.uuid);
  for(const c of await sv.getCharacteristics()){const p=c.properties;L('  '+c.uuid+' ['+['read','write','writeWithoutResponse','notify'].filter(k=>p[k]).join(', ')+']')}}
 lastRx='';await send('\x03\x03');await sleep(600);await send("print('DAT-OK', 1+1)\r");await sleep(900);
 L(lastRx.indexOf('DAT-OK 2')>=0?i18t('OK: REPL qua BLE hoạt động, có thể chạy/nạp không cần reset.'):i18t('Mạch không trả lời REPL. Cài lại loader qua USB (⚙ → Cài loader BLE) hoặc nhấn EN rồi kết nối lại trong 6 giây. Dữ liệu nhận được: ')+JSON.stringify(lastRx))}
async function instLoader(){if(via!=='usb')throw new Error(i18t('Cần kết nối USB để cài loader'));
 await raw(CLEAN+"try:\n if open('app.py').read(20).startswith('# DAT-ROBO-LOADER'): os.remove('app.py')\nexcept OSError:\n pass\nf=open('main.py','w')\nf.write("+JSON.stringify(LOADER)+")\nf.close()\nimport machine\nmachine.reset()",false);log(i18t('\n[Đã cài loader BLE, thiết bị khởi động lại]\n'))}
async function bleRename(v){v=v.trim();if(!v||enc.encode(v).length>20)throw new Error(i18t('Tên Bluetooth phải dài 1-20 byte'));
 if(via==='usb'){await raw("f=open('ble_name.txt','w')\nf.write("+JSON.stringify(v)+")\nf.close()\nimport machine\nmachine.reset()",false)}
 else if(via==='ble'){await raw("f=open('ble_name.txt','w')\nf.write("+JSON.stringify(v)+")\nf.close()\nimport machine\nmachine.reset()",false)}
 else throw new Error(i18t('Cần kết nối USB hoặc BLE để đổi tên'));
 log(i18t('\n[Đã đặt tên Bluetooth "')+v+i18t('", thiết bị khởi động lại. Quét lại để thấy tên mới]\n'))}
const openBleName=()=>askName(i18t('Tên Bluetooth của thiết bị (tối đa 20 ký tự)'),'DAT-ROBO',v=>guard(()=>bleRename(v))(),i18t('Đặt tên'));
$('bRun').onclick=guard(()=>runCode($('py').value,false));$('bStop').onclick=guard(()=>send('\x03\x03'));
$('cin').onkeydown=guard(async e=>{if(e.key==='Enter'){await send($('cin').value+'\r\n');$('cin').value=''}});
$('bClr').onclick=()=>$('con').textContent='';
$('conh').onpointerdown=e=>{e.preventDefault();const h=$('conh'),y0=e.clientY,h0=$('conp').offsetHeight;h.setPointerCapture(e.pointerId);
 h.onpointermove=m=>{$('conp').style.height=Math.max(90,Math.min(innerHeight*.75,h0+y0-m.clientY))+'px';Blockly.svgResize(ws)};h.onpointerup=()=>{h.onpointermove=null}};
const showCon=()=>{$('conp').classList.add('show');setTimeout(()=>Blockly.svgResize(ws),30)};
const hideCon=()=>{$('conp').classList.remove('show');setTimeout(()=>Blockly.svgResize(ws),30)};
$('conp').classList.remove('show');
async function usbClose(){try{await usbReader.cancel()}catch(e){dwarn(e)}await sleep(200);try{writer.releaseLock()}catch(e){dwarn(e)}try{await usbPort.close()}catch(e){dwarn(e)}via=null;status()}
function openFw(){const d=document.createElement('div');
 d.innerHTML=i18t('<p style="margin:0 0 10px">Tải file firmware <b>.bin</b> tại micropython.org/download (chọn đúng dòng chip), rồi chọn file bên dưới.</p>');
 const c=document.createElement('select');c.className='fi';[[i18t('ESP32 (nạp tại 0x1000)'),'4096'],['ESP32-S2 (0x1000)','4096'],['ESP32-S3 (0x0)','0'],['ESP32-C3 (0x0)','0']].forEach(([t,v])=>{const o=document.createElement('option');o.textContent=t;o.value=v;c.appendChild(o)});
 const f=document.createElement('input');f.type='file';f.accept='.bin';f.className='fi';
 const l=document.createElement('label'),e=document.createElement('input');e.type='checkbox';e.checked=true;l.append(e,i18t(' Xoá toàn bộ flash trước khi nạp (mất chương trình cũ)'));
 const pr=document.createElement('div');pr.className='pr';const bar=document.createElement('i');pr.appendChild(bar);
 const msg=document.createElement('div');msg.className='er';msg.style.color='#475569';d.append(c,f,l,pr,msg);
 modal(i18t('Nạp firmware MicroPython'),d,()=>{if(!f.files[0]){msg.textContent=i18t('Hãy chọn file .bin');return false}
  (async()=>{try{if(via==='usb')await usbClose();msg.style.color='#475569';msg.textContent=i18t('Chọn cổng COM của ESP32...');
   const{ESPLoader,Transport}=await import('./vendor/esptool-js/bundle.js').catch(()=>import('https://cdn.jsdelivr.net/npm/esptool-js@0.5.4/bundle.js'));
   const tr=new Transport(await navigator.serial.requestPort(),true);
   const ld=new ESPLoader({transport:tr,baudrate:460800,romBaudrate:115200,terminal:{clean(){},writeLine:t=>log(t+'\n'),write:t=>log(t)}});
   msg.textContent=i18t('Đang kết nối chip...');await ld.main();
   const u=new Uint8Array(await f.files[0].arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
   await ld.writeFlash({fileArray:[{data:s,address:+c.value}],flashSize:'keep',flashMode:'keep',flashFreq:'keep',eraseAll:e.checked,compress:true,
    reportProgress:(i,w,t)=>{bar.style.width=(w/t*100)+'%';msg.textContent=i18t('Đang nạp... ')+Math.round(w/t*100)+'%'}});
   await ld.after();await tr.disconnect();bar.style.width='100%';msg.textContent=i18t('Xong! Nhấn nút reset trên board rồi bấm Kết nối USB.')}
  catch(err){msg.style.color='#dc2626';msg.textContent=i18t('Lỗi: ')+err.message}})();return false},i18t('Bắt đầu nạp'))}

