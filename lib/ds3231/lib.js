/* Thư viện DAT ROBO: Đồng hồ thực DS3231
   DS3231 (I2C) */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.i2c_bus=I2C_H;g.definitions_["ds3231"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const I2C_H=`from machine import Pin, SoftI2C
_i2c_cache = {}
def i2c_bus(sda=21, scl=22):
  k = (sda, scl)
  if k not in _i2c_cache:
    _i2c_cache[k] = SoftI2C(sda=Pin(sda), scl=Pin(scl), freq=400000)
  return _i2c_cache[k]`;
const HELPER=`_rtc = {}
def _bcd(n):
  return ((n // 10) << 4) | (n % 10)
def _dec(b):
  return (b >> 4) * 10 + (b & 15)
def rtc_init(sda, scl):
  _rtc['b'] = i2c_bus(sda, scl)
def _rb():
  if 'b' not in _rtc:
    rtc_init(21, 22)
  return _rtc['b']
def rtc_set(y, mo, d, h, mi, s):
  _rb().writeto_mem(0x68, 0, bytes([_bcd(int(s)), _bcd(int(mi)), _bcd(int(h)), 1, _bcd(int(d)), _bcd(int(mo)), _bcd(int(y) % 100)]))
def _rall():
  d = _rb().readfrom_mem(0x68, 0, 7)
  return [2000 + _dec(d[6]), _dec(d[5] & 0x1F), _dec(d[4]), _dec(d[2] & 0x3F), _dec(d[1]), _dec(d[0] & 0x7F)]
def rtc_get(i):
  return _rall()[i]
def rtc_text(kind):
  v = _rall()
  if kind == 0:
    return '%02d:%02d:%02d' % (v[3], v[4], v[5])
  return '%02d/%02d/%04d' % (v[2], v[1], v[0])`;
lib.blocks([
 {type:"rtc_init",message0:T("khởi tạo DS3231 SDA %1 SCL %2","set up DS3231 SDA %1 SCL %2"),args0:[{type:"field_number",name:"SDA",value:21,min:0,max:39,precision:1},{type:"field_number",name:"SCL",value:22,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"rtc_set",message0:T("đặt giờ DS3231: năm %1 tháng %2 ngày %3 giờ %4 phút %5 giây %6","set DS3231: year %1 month %2 day %3 hour %4 minute %5 second %6"),args0:[{type:"input_value",name:"Y",check:"Number"},{type:"input_value",name:"MO",check:"Number"},{type:"input_value",name:"D",check:"Number"},{type:"input_value",name:"H",check:"Number"},{type:"input_value",name:"MI",check:"Number"},{type:"input_value",name:"S",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"rtc_get",message0:T("DS3231 lấy %1","DS3231 get %1"),args0:[{type:"field_dropdown",name:"F",options:[[T("năm","year"),"0"],[T("tháng","month"),"1"],[T("ngày","day"),"2"],[T("giờ","hour"),"3"],[T("phút","minute"),"4"],[T("giây","second"),"5"]]}],output:"Number",colour:COLOUR,inputsInline:true},
 {type:"rtc_text",message0:T("DS3231 %1 dạng chữ","DS3231 %1 as text"),args0:[{type:"field_dropdown",name:"K",options:[[T("giờ HH:MM:SS","time HH:MM:SS"),"0"],[T("ngày DD/MM/YYYY","date DD/MM/YYYY"),"1"]]}],output:"String",colour:COLOUR,inputsInline:true}
]);
lib.gen("rtc_init",mk('s',`rtc_init({SDA}, {SCL})`,{"SDA":["f"],"SCL":["f"]}));
lib.gen("rtc_set",mk('s',`rtc_set({Y}, {MO}, {D}, {H}, {MI}, {S})`,{"Y":["i","2025",P.ORDER_NONE],"MO":["i","1",P.ORDER_NONE],"D":["i","1",P.ORDER_NONE],"H":["i","8",P.ORDER_NONE],"MI":["i","0",P.ORDER_NONE],"S":["i","0",P.ORDER_NONE]}));
lib.gen("rtc_get",mk('v',`rtc_get({F})`,{"F":["f"]}));
lib.gen("rtc_text",mk('v',`rtc_text({K})`,{"K":["f"]}));
lib.category("DS3231",COLOUR,[
 "rtc_init",
 {kind:"block",type:"rtc_set",inputs:{"Y":num(2025),"MO":num(1),"D":num(1),"H":num(8),"MI":num(0),"S":num(0)}},
 "rtc_get",
 "rtc_text"
]);
