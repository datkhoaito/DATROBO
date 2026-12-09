/* Thư viện DAT ROBO: Nhiệt độ - độ ẩm DHT
   DHT11 / DHT22 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["dht"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`import dht
import time
from machine import Pin
_dht = {}
def dht_read(pin, kind):
  k = (pin, kind)
  if k not in _dht:
    s = dht.DHT22(Pin(pin)) if kind == 22 else dht.DHT11(Pin(pin))
    _dht[k] = [s, None]
  d = _dht[k]
  if d[1] is None or time.ticks_diff(time.ticks_ms(), d[1]) > 2000:
    try:
      d[0].measure()
    except OSError:
      pass
    d[1] = time.ticks_ms()
  return d[0]
def dht_temp(pin, kind):
  try:
    return dht_read(pin, kind).temperature()
  except OSError:
    return 0
def dht_hum(pin, kind):
  try:
    return dht_read(pin, kind).humidity()
  except OSError:
    return 0`;
lib.blocks([
 {type:"dht_temp",message0:T("nhiệt độ °C DHT chân %1 loại %2","temperature °C DHT pin %1 type %2"),args0:[{type:"field_number",name:"PIN",value:4,min:0,max:39,precision:1},{type:"field_dropdown",name:"KIND",options:[[T("DHT11","DHT11"),"11"],[T("DHT22","DHT22"),"22"]]}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("Cảm biến cần ít nhất 2 giây giữa hai lần đo","The sensor needs at least 2 s between readings")},
 {type:"dht_hum",message0:T("độ ẩm % DHT chân %1 loại %2","humidity % DHT pin %1 type %2"),args0:[{type:"field_number",name:"PIN",value:4,min:0,max:39,precision:1},{type:"field_dropdown",name:"KIND",options:[[T("DHT11","DHT11"),"11"],[T("DHT22","DHT22"),"22"]]}],output:"Number",colour:COLOUR,inputsInline:true}
]);
lib.gen("dht_temp",mk('v',`dht_temp({PIN}, {KIND})`,{"PIN":["f"],"KIND":["f"]}));
lib.gen("dht_hum",mk('v',`dht_hum({PIN}, {KIND})`,{"PIN":["f"],"KIND":["f"]}));
lib.category("DHT",COLOUR,[
 "dht_temp",
 "dht_hum"
]);
