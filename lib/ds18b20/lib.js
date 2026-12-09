/* Thư viện DAT ROBO: Nhiệt độ DS18B20
   DS18B20 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["ds18b20"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`import onewire, ds18x20, time
from machine import Pin
_ds18 = {}
def ds18_temp(pin):
  if pin not in _ds18:
    _ds18[pin] = ds18x20.DS18X20(onewire.OneWire(Pin(pin)))
  s = _ds18[pin]
  roms = s.scan()
  if not roms:
    return -127
  s.convert_temp()
  time.sleep_ms(750)
  return s.read_temp(roms[0])`;
lib.blocks([
 {type:"ds18_temp",message0:T("nhiệt độ DS18B20 chân %1 (°C)","DS18B20 temperature pin %1 (°C)"),args0:[{type:"field_number",name:"PIN",value:15,min:0,max:39,precision:1}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("Mỗi lần đọc mất khoảng 0,75 giây. Trả về -127 nếu không thấy cảm biến","Each reading takes about 0.75 s. Returns -127 if no sensor is found")}
]);
lib.gen("ds18_temp",mk('v',`ds18_temp({PIN})`,{"PIN":["f"]}));
lib.category("DS18B20",COLOUR,[
 "ds18_temp"
]);
