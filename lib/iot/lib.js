/* Thư viện DAT ROBO: IoT (WiFi, MQTT, Firebase) cho ESP32 + MicroPython.
   Chuyển từ phần lõi sang thư viện; mã Python sinh ra giữ nguyên như trước. */
const shd=(ty,f)=>({shadow:{type:ty,fields:f}}),vc=(b,g,n,d)=>g.valueToCode(b,n,lib.python.ORDER_NONE)||d;
lib.blocks([
 {type:"iot_wifi_connect",message0:i18t("kết nối WiFi tên %1 mật khẩu %2"),args0:[{type:"input_value",name:"SSID"},{type:"input_value",name:"PW"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Chờ tối đa 15 giây")},
 {type:"iot_wifi_ok",message0:i18t("đã kết nối WiFi"),output:"Boolean",colour:"#0891b2"},
 {type:"iot_wifi_ip",message0:i18t("địa chỉ IP của thiết bị"),output:"String",colour:"#0891b2"},
 {type:"iot_mqtt_connect",message0:i18t("kết nối MQTT máy chủ %1 cổng %2 ID %3"),args0:[{type:"input_value",name:"SV"},{type:"input_value",name:"PORT",check:"Number"},{type:"input_value",name:"CID"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Cần WiFi đã kết nối. Thư viện umqtt.simple có sẵn trong firmware ESP32 hoặc cài bằng mip")},
 {type:"iot_mqtt_pub",message0:i18t("gửi MQTT chủ đề %1 nội dung %2"),args0:[{type:"input_value",name:"TOPIC"},{type:"input_value",name:"MSG"}],previousStatement:null,nextStatement:null,colour:"#0891b2"},
 {type:"iot_mqtt_sub",message0:i18t("khi nhận MQTT chủ đề %1 %2"),args0:[{type:"input_value",name:"TOPIC"},{type:"input_statement",name:"DO"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Đặt sau khối kết nối MQTT. Dùng khối: thông điệp MQTT")},
 {type:"iot_msg",message0:i18t("thông điệp MQTT"),output:"String",colour:"#0891b2"},
 {type:"iot_mqtt_check",message0:i18t("kiểm tra tin nhắn MQTT"),previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Đặt trong vòng lặp để nhận tin nhắn")},
 {type:"iot_fb_config",message0:i18t("cấu hình Firebase URL %1 token %2"),args0:[{type:"input_value",name:"URL"},{type:"input_value",name:"AUTH"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Realtime Database, ví dụ https://ten-du-an-default-rtdb.firebaseio.com")},
 {type:"iot_fb_set",message0:i18t("Firebase ghi đường dẫn %1 giá trị %2"),args0:[{type:"input_value",name:"PATH"},{type:"input_value",name:"VAL"}],previousStatement:null,nextStatement:null,colour:"#0891b2"},
 {type:"iot_fb_get",message0:i18t("Firebase đọc đường dẫn %1"),args0:[{type:"input_value",name:"PATH"}],output:null,colour:"#0891b2"}
]);
const WIFI=`import network, time
def wifi_ket_noi(ssid, pw):
  w = network.WLAN(network.STA_IF)
  w.active(True)
  if not w.isconnected():
    w.connect(ssid, pw)
    t = time.ticks_ms()
    while not w.isconnected() and time.ticks_diff(time.ticks_ms(), t) < 15000:
      time.sleep_ms(200)
  return w.isconnected()
def wifi_ok():
  return network.WLAN(network.STA_IF).isconnected()
def wifi_ip():
  return network.WLAN(network.STA_IF).ifconfig()[0]`;
const MQTT=`_mq = None
_mq_cb = {}
def _mq_nhan(t, m):
  t = t.decode()
  if t in _mq_cb: _mq_cb[t](m.decode())
def mqtt_ket_noi(server, port, cid):
  global _mq
  from umqtt.simple import MQTTClient
  _mq = MQTTClient(cid, server, port)
  _mq.set_callback(_mq_nhan)
  _mq.connect()
def mqtt_gui(topic, msg):
  if _mq: _mq.publish(topic, str(msg))
def mqtt_dang_ky(topic, f):
  _mq_cb[topic] = f
  if _mq: _mq.subscribe(topic)
def mqtt_kiem_tra():
  if _mq: _mq.check_msg()`;
const FB=`_fb_url = ''
_fb_auth = ''
def firebase_cau_hinh(url, auth):
  global _fb_url, _fb_auth
  _fb_url = url.rstrip('/')
  _fb_auth = auth
def _fb_dich(path):
  return _fb_url + '/' + path.strip('/') + '.json' + (('?auth=' + _fb_auth) if _fb_auth else '')
def _fb_rq():
  try:
    import urequests as rq
  except ImportError:
    import requests as rq
  return rq
def firebase_ghi(path, value):
  import json
  r = _fb_rq().put(_fb_dich(path), data=json.dumps(value))
  r.close()
def firebase_doc(path):
  import json
  r = _fb_rq().get(_fb_dich(path))
  try:
    return json.loads(r.text)
  finally:
    r.close()`;
lib.gen('iot_wifi_connect',(b,g)=>{g.definitions_.iot_wifi=WIFI;return `wifi_ket_noi(${vc(b,g,'SSID',"''")}, ${vc(b,g,'PW',"''")})\n`});
lib.gen('iot_wifi_ok',(b,g)=>{g.definitions_.iot_wifi=WIFI;return ['wifi_ok()',lib.python.ORDER_FUNCTION_CALL]});
lib.gen('iot_wifi_ip',(b,g)=>{g.definitions_.iot_wifi=WIFI;return ['wifi_ip()',lib.python.ORDER_FUNCTION_CALL]});
lib.gen('iot_mqtt_connect',(b,g)=>{g.definitions_.iot_mqtt=MQTT;return `mqtt_ket_noi(${vc(b,g,'SV',"''")}, ${vc(b,g,'PORT',1883)}, ${vc(b,g,'CID',"'dat-robo'")})\n`});
lib.gen('iot_mqtt_pub',(b,g)=>{g.definitions_.iot_mqtt=MQTT;return `mqtt_gui(${vc(b,g,'TOPIC',"''")}, ${vc(b,g,'MSG',"''")})\n`});
lib.gen('iot_mqtt_sub',(b,g)=>{g.definitions_.iot_mqtt=MQTT;const n='mqtt_cb_'+b.id.replace(/[^A-Za-z0-9]/g,'');g.definitions_[n]='def '+n+'(thong_diep):\n'+(g.statementToCode(b,'DO')||g.PASS);return `mqtt_dang_ky(${vc(b,g,'TOPIC',"''")}, ${n})\n`});
lib.gen('iot_msg',()=>['thong_diep',lib.python.ORDER_ATOMIC]);
lib.gen('iot_mqtt_check',(b,g)=>{g.definitions_.iot_mqtt=MQTT;return 'mqtt_kiem_tra()\n'});
lib.gen('iot_fb_config',(b,g)=>{g.definitions_.iot_fb=FB;return `firebase_cau_hinh(${vc(b,g,'URL',"''")}, ${vc(b,g,'AUTH',"''")})\n`});
lib.gen('iot_fb_set',(b,g)=>{g.definitions_.iot_fb=FB;return `firebase_ghi(${vc(b,g,'PATH',"''")}, ${vc(b,g,'VAL',0)})\n`});
lib.gen('iot_fb_get',(b,g)=>{g.definitions_.iot_fb=FB;return [`firebase_doc(${vc(b,g,'PATH',"''")})`,lib.python.ORDER_FUNCTION_CALL]});
lib.category("IoT","#0891b2",[{kind:"block",type:"iot_wifi_connect",inputs:{SSID:shd("text",{TEXT:"ten-wifi"}),PW:shd("text",{TEXT:"mat-khau"})}},"iot_wifi_ok","iot_wifi_ip",
  {kind:"block",type:"iot_mqtt_connect",inputs:{SV:shd("text",{TEXT:"broker.hivemq.com"}),PORT:shd("math_number",{NUM:1883}),CID:shd("text",{TEXT:"dat-robo"})}},
  {kind:"block",type:"iot_mqtt_pub",inputs:{TOPIC:shd("text",{TEXT:"datrobo/nhiet-do"}),MSG:shd("text",{TEXT:"25"})}},
  {kind:"block",type:"iot_mqtt_sub",inputs:{TOPIC:shd("text",{TEXT:"datrobo/den"})}},"iot_msg","iot_mqtt_check",
  {kind:"block",type:"iot_fb_config",inputs:{URL:shd("text",{TEXT:"https://ten-du-an-default-rtdb.firebaseio.com"}),AUTH:shd("text",{TEXT:""})}},
  {kind:"block",type:"iot_fb_set",inputs:{PATH:shd("text",{TEXT:"nhiet_do"}),VAL:shd("math_number",{NUM:25})}},
  {kind:"block",type:"iot_fb_get",inputs:{PATH:shd("text",{TEXT:"nhiet_do"})}}]);
