/* Thư viện DAT ROBO: Gia tốc - góc nghiêng MPU6050
   MPU6050 (I2C) */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.i2c_bus=I2C_H;g.definitions_["mpu6050"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const I2C_H=`from machine import Pin, SoftI2C
_i2c_cache = {}
def i2c_bus(sda=21, scl=22):
  k = (sda, scl)
  if k not in _i2c_cache:
    _i2c_cache[k] = SoftI2C(sda=Pin(sda), scl=Pin(scl), freq=400000)
  return _i2c_cache[k]`;
const HELPER=`import math
_mpu = {}
def mpu_init(sda, scl):
  b = i2c_bus(sda, scl)
  b.writeto_mem(0x68, 0x6B, b'\\x00')
  _mpu['b'] = b
def _mpu_raw(reg):
  if 'b' not in _mpu:
    mpu_init(21, 22)
  d = _mpu['b'].readfrom_mem(0x68, reg, 6)
  v = []
  for i in range(3):
    x = (d[2 * i] << 8) | d[2 * i + 1]
    if x > 32767:
      x -= 65536
    v.append(x)
  return v
def mpu_accel(axis):
  return round(_mpu_raw(0x3B)[axis] / 16384, 3)
def mpu_gyro(axis):
  return round(_mpu_raw(0x43)[axis] / 131, 2)
def mpu_angle(kind):
  a = _mpu_raw(0x3B)
  if kind == 0:
    return round(math.degrees(math.atan2(a[1], a[2])), 1)
  return round(math.degrees(math.atan2(-a[0], math.sqrt(a[1] * a[1] + a[2] * a[2]))), 1)`;
lib.blocks([
 {type:"mpu_init",message0:T("khởi tạo MPU6050 SDA %1 SCL %2","set up MPU6050 SDA %1 SCL %2"),args0:[{type:"field_number",name:"SDA",value:21,min:0,max:39,precision:1},{type:"field_number",name:"SCL",value:22,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mpu_accel",message0:T("gia tốc trục %1 (g)","acceleration axis %1 (g)"),args0:[{type:"field_dropdown",name:"AX",options:[[T("X","X"),"0"],[T("Y","Y"),"1"],[T("Z","Z"),"2"]]}],output:"Number",colour:COLOUR,inputsInline:true},
 {type:"mpu_gyro",message0:T("tốc độ quay trục %1 (°/s)","rotation rate axis %1 (°/s)"),args0:[{type:"field_dropdown",name:"AX",options:[[T("X","X"),"0"],[T("Y","Y"),"1"],[T("Z","Z"),"2"]]}],output:"Number",colour:COLOUR,inputsInline:true},
 {type:"mpu_angle",message0:T("góc nghiêng %1 (độ)","tilt angle %1 (degrees)"),args0:[{type:"field_dropdown",name:"K",options:[[T("lăn (trái-phải)","roll (left-right)"),"0"],[T("chúi (trước-sau)","pitch (front-back)"),"1"]]}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("Đặt cảm biến nằm ngang thì góc gần 0","Close to 0 when the sensor lies flat")}
]);
lib.gen("mpu_init",mk('s',`mpu_init({SDA}, {SCL})`,{"SDA":["f"],"SCL":["f"]}));
lib.gen("mpu_accel",mk('v',`mpu_accel({AX})`,{"AX":["f"]}));
lib.gen("mpu_gyro",mk('v',`mpu_gyro({AX})`,{"AX":["f"]}));
lib.gen("mpu_angle",mk('v',`mpu_angle({K})`,{"K":["f"]}));
lib.category("MPU6050",COLOUR,[
 "mpu_init",
 "mpu_accel",
 "mpu_gyro",
 "mpu_angle"
]);
