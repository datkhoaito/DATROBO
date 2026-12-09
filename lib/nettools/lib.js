/* Thư viện DAT ROBO: Giờ Internet, web và JSON
   ESP32 + WiFi */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#7c3aed";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["nettools"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`import time
_net = {'tz': 7}
def net_ntp(tz):
  import ntptime
  _net['tz'] = tz
  for _ in range(3):
    try:
      ntptime.settime()
      return True
    except OSError:
      time.sleep(1)
  return False
def net_time(i):
  t = time.localtime(time.time() + int(_net['tz'] * 3600))
  return t[i]
def net_clock(kind):
  t = time.localtime(time.time() + int(_net['tz'] * 3600))
  if kind == 0:
    return '%02d:%02d:%02d' % (t[3], t[4], t[5])
  return '%02d/%02d/%04d' % (t[2], t[1], t[0])
def net_get(url):
  try:
    import urequests as rq
  except ImportError:
    import requests as rq
  r = rq.get(str(url))
  try:
    return r.text
  finally:
    r.close()
def net_json(text, path):
  import json
  try:
    v = json.loads(text)
    for k in str(path).split('.'):
      if k == '':
        continue
      if isinstance(v, list):
        v = v[int(k)]
      else:
        v = v[k]
    return v
  except Exception:
    return ''`;
lib.blocks([
 {type:"net_ntp",message0:T("đồng bộ giờ Internet (NTP) múi giờ UTC+ %1","sync time from the Internet (NTP) timezone UTC+ %1"),args0:[{type:"input_value",name:"TZ",check:"Number"}],output:"Boolean",colour:COLOUR,inputsInline:true,tooltip:T("Trả về đúng nếu thành công. Việt Nam là UTC+7","Returns true on success. Vietnam is UTC+7")},
 {type:"net_time",message0:T("giờ Internet: %1","Internet time: %1"),args0:[{type:"field_dropdown",name:"F",options:[[T("năm","year"),"0"],[T("tháng","month"),"1"],[T("ngày","day"),"2"],[T("giờ","hour"),"3"],[T("phút","minute"),"4"],[T("giây","second"),"5"]]}],output:"Number",colour:COLOUR,inputsInline:true},
 {type:"net_clock",message0:T("giờ Internet %1 dạng chữ","Internet %1 as text"),args0:[{type:"field_dropdown",name:"K",options:[[T("giờ HH:MM:SS","time HH:MM:SS"),"0"],[T("ngày DD/MM/YYYY","date DD/MM/YYYY"),"1"]]}],output:"String",colour:COLOUR,inputsInline:true},
 {type:"net_get",message0:T("tải nội dung từ địa chỉ web %1","download content from URL %1"),args0:[{type:"input_value",name:"U"}],output:"String",colour:COLOUR,inputsInline:true,tooltip:T("Cần đã kết nối WiFi","WiFi must be connected")},
 {type:"net_json",message0:T("giá trị JSON %2 trong %1","JSON value %2 in %1"),args0:[{type:"input_value",name:"T"},{type:"input_value",name:"P"}],output:null,colour:COLOUR,inputsInline:true,tooltip:T("Đường dẫn dùng dấu chấm, ví dụ main.temp hoặc list.0.name","Use dots in the path, e.g. main.temp or list.0.name")}
]);
lib.gen("net_ntp",mk('v',`net_ntp({TZ})`,{"TZ":["i","7",P.ORDER_NONE]}));
lib.gen("net_time",mk('v',`net_time({F})`,{"F":["f"]}));
lib.gen("net_clock",mk('v',`net_clock({K})`,{"K":["f"]}));
lib.gen("net_get",mk('v',`net_get({U})`,{"U":["i","'http://worldtimeapi.org/api/timezone/Asia/Ho_Chi_Minh'",P.ORDER_NONE]}));
lib.gen("net_json",mk('v',`net_json({T}, {P})`,{"T":["i","''",P.ORDER_NONE],"P":["i","'datetime'",P.ORDER_NONE]}));
lib.category("Net",COLOUR,[
 {kind:"block",type:"net_ntp",inputs:{"TZ":num(7)}},
 "net_time",
 "net_clock",
 {kind:"block",type:"net_get",inputs:{"U":txt("http://worldtimeapi.org/api/timezone/Asia/Ho_Chi_Minh")}},
 {kind:"block",type:"net_json",inputs:{"T":txt(""),"P":txt("datetime")}}
]);
