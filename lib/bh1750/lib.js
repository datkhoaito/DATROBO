/* Thư viện DAT ROBO: Ánh sáng BH1750
   BH1750 (I2C) */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.i2c_bus=I2C_H;g.definitions_["bh1750"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const I2C_H=`from machine import Pin, SoftI2C
_i2c_cache = {}
def i2c_bus(sda=21, scl=22):
  k = (sda, scl)
  if k not in _i2c_cache:
    _i2c_cache[k] = SoftI2C(sda=Pin(sda), scl=Pin(scl), freq=400000)
  return _i2c_cache[k]`;
const HELPER=`import time
_bh = {}
def bh_init(sda, scl):
  b = i2c_bus(sda, scl)
  b.writeto(0x23, b'\\x01')
  _bh['b'] = b
def bh_lux():
  if 'b' not in _bh:
    bh_init(21, 22)
  b = _bh['b']
  b.writeto(0x23, b'\\x20')
  time.sleep_ms(180)
  d = b.readfrom(0x23, 2)
  return round(((d[0] << 8) | d[1]) / 1.2, 1)`;
lib.blocks([
 {type:"bh_init",message0:T("khởi tạo BH1750 SDA %1 SCL %2","set up BH1750 SDA %1 SCL %2"),args0:[{type:"field_number",name:"SDA",value:21,min:0,max:39,precision:1},{type:"field_number",name:"SCL",value:22,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"bh_lux",message0:T("độ sáng BH1750 (lux)","BH1750 light (lux)"),output:"Number",colour:COLOUR,inputsInline:true}
]);
lib.gen("bh_init",mk('s',`bh_init({SDA}, {SCL})`,{"SDA":["f"],"SCL":["f"]}));
lib.gen("bh_lux",mk('v',`bh_lux()`,{}));
lib.category("BH1750",COLOUR,[
 "bh_init",
 "bh_lux"
]);
