/* Thư viện DAT ROBO: ESP-NOW (ESP32 nói chuyện với nhau)
   ESP32 (2 board trở lên) */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#7c3aed";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["espnow"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`import network, espnow, ubinascii
_now = {'e': None, 'cb': None}
def now_init(ch):
  w = network.WLAN(network.STA_IF)
  w.active(True)
  try:
    w.config(channel=int(ch))
  except Exception:
    pass
  e = espnow.ESPNow()
  e.active(True)
  _now['e'] = e
def now_mac():
  return ubinascii.hexlify(network.WLAN(network.STA_IF).config('mac'), ':').decode()
def _mac(s):
  return ubinascii.unhexlify(str(s).replace(':', '').replace('-', ''))
def now_send(mac, msg):
  if _now['e'] is None:
    now_init(1)
  m = _mac(mac)
  try:
    _now['e'].add_peer(m)
  except OSError:
    pass
  _now['e'].send(m, str(msg))
def now_on(cb):
  _now['cb'] = cb
def now_check():
  e = _now['e']
  if e is None:
    now_init(1)
    e = _now['e']
  while True:
    m, msg = e.recv(0)
    if m is None:
      break
    if _now['cb']:
      _now['cb'](msg.decode(), ubinascii.hexlify(m, ':').decode())`;
lib.blocks([
 {type:"now_init",message0:T("bật ESP-NOW kênh %1","start ESP-NOW channel %1"),args0:[{type:"field_number",name:"CH",value:1,min:1,max:13,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Hai board phải dùng cùng kênh","Both boards must use the same channel")},
 {type:"now_mymac",message0:T("địa chỉ MAC của board này","MAC address of this board"),output:"String",colour:COLOUR,inputsInline:true,tooltip:T("Dùng để điền vào khối gửi trên board còn lại","Use it in the send block of the other board")},
 {type:"now_send",message0:T("gửi ESP-NOW tới MAC %1 nội dung %2","send ESP-NOW to MAC %1 message %2"),args0:[{type:"input_value",name:"M"},{type:"input_value",name:"MSG"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("MAC ff:ff:ff:ff:ff:ff gửi cho mọi board ở gần","MAC ff:ff:ff:ff:ff:ff sends to every board nearby")},
 {type:"now_on_recv",message0:T("khi nhận ESP-NOW %1","when ESP-NOW is received %1"),args0:[{type:"input_statement",name:"DO"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Đặt trong phần thiết lập. Dùng khối \"tin nhắn ESP-NOW\" bên trong","Put it in setup. Use the \"ESP-NOW message\" block inside")},
 {type:"now_check",message0:T("kiểm tra tin nhắn ESP-NOW","check ESP-NOW messages"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Đặt trong vòng lặp để xử lý tin nhắn mới","Put it in the loop to handle new messages")},
 {type:"now_msg",message0:T("tin nhắn ESP-NOW","ESP-NOW message"),output:"String",colour:COLOUR,inputsInline:true},
 {type:"now_from",message0:T("MAC người gửi","sender MAC"),output:"String",colour:COLOUR,inputsInline:true}
]);
lib.gen("now_init",mk('s',`now_init({CH})`,{"CH":["f"]}));
lib.gen("now_mymac",mk('v',`now_mac()`,{}));
lib.gen("now_send",mk('s',`now_send({M}, {MSG})`,{"M":["i","'ff:ff:ff:ff:ff:ff'",P.ORDER_NONE],"MSG":["i","'xin chao'",P.ORDER_NONE]}));
lib.gen("now_on_recv",(b,g)=>{use(g);const n='now_cb_'+b.id.replace(/[^A-Za-z0-9]/g,'');g.definitions_[n]='def '+n+'(thong_diep, mac_gui):\n'+(g.statementToCode(b,'DO')||g.PASS);return 'now_on('+n+')\n'});
lib.gen("now_check",mk('s',`now_check()`,{}));
lib.gen("now_msg",()=>['thong_diep',P.ORDER_ATOMIC]);
lib.gen("now_from",()=>['mac_gui',P.ORDER_ATOMIC]);
lib.category("ESP-NOW",COLOUR,[
 "now_init",
 "now_mymac",
 {kind:"block",type:"now_send",inputs:{"M":txt("ff:ff:ff:ff:ff:ff"),"MSG":txt("xin chao")}},
 "now_on_recv",
 "now_check",
 "now_msg",
 "now_from"
]);
