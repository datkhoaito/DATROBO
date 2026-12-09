/* Thư viện DAT ROBO: Màn hình LCD 1602 / 2004 (I2C)
   LCD1602/2004 + PCF8574 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#0d9488";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.i2c_bus=I2C_H;g.definitions_.vn_ascii=VN_H;g.definitions_["lcd1602"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const I2C_H=`from machine import Pin, SoftI2C
_i2c_cache = {}
def i2c_bus(sda=21, scl=22):
  k = (sda, scl)
  if k not in _i2c_cache:
    _i2c_cache[k] = SoftI2C(sda=Pin(sda), scl=Pin(scl), freq=400000)
  return _i2c_cache[k]`;
const VN_H=`_VN_S = 'ÀÁÂÃÈÉÊÌÍÎÑÒÓÔÕÙÚÛÝàáâãèéêìíîñòóôõùúûýĂăĆćĈĉĔĕĜĝĞğĤĥĨĩĬĭĴĵĹĺŃńŎŏŔŕŚśŜŝŨũŬŭŴŵŶŷŹźƠơƯưǴǵǸǹḄḅḌḍḤḥḰḱḲḳḶḷḾḿṂṃṆṇṌṍṔṕṚṛṢṣṬṭṸṹṼṽṾṿẀẁẂẃẈẉẐẑẒẓẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹđĐ'
_VN_D = 'AAAAEEEIIINOOOOUUUYaaaaeeeiiinoooouuuyAaCcCcEeGgGgHhIiIiJjLlNnOoRrSsSsUuUuWwYyZzOoUuGgNnBbDdHhKkKkLlMmMmNnOoPpRrSsTtUuVvVvWwWwWwZzZzAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYydD'
def vn_ascii(t):
  o = ''
  for ch in str(t):
    i = _VN_S.find(ch)
    o += _VN_D[i] if i >= 0 else ch
  return o`;
const HELPER=`import time
class _LCD:
  def __init__(self, i2c, addr, cols, rows):
    self.i2c = i2c
    self.addr = addr
    self.cols = cols
    self.rows = rows
    self.bl = 8
    time.sleep_ms(50)
    for n in (3, 3, 3, 2):
      self._n(n, 0)
      time.sleep_ms(5)
    for c in (0x28, 0x0C, 0x01, 0x06):
      self._s(c, 0)
    time.sleep_ms(3)
  def _w(self, v):
    self.i2c.writeto(self.addr, bytes([v | self.bl]))
  def _n(self, n, rs):
    d = (n << 4) | rs
    self._w(d | 4)
    time.sleep_us(2)
    self._w(d & 0xFB)
    time.sleep_us(60)
  def _s(self, v, rs):
    self._n(v >> 4, rs)
    self._n(v & 15, rs)
  def clear(self):
    self._s(1, 0)
    time.sleep_ms(3)
  def move(self, c, r):
    self._s(0x80 | ([0x00, 0x40, 0x14, 0x54][r] + c), 0)
  def put(self, t):
    for ch in vn_ascii(t):
      o = ord(ch)
      self._s(o if o < 128 else 63, 1)
  def light(self, on):
    self.bl = 8 if on else 0
    self._w(0)
_lcd = {}
def lcd_init(sda, scl, addr, cols, rows):
  _lcd['d'] = _LCD(i2c_bus(sda, scl), addr, cols, rows)
def _ld():
  if 'd' not in _lcd:
    lcd_init(21, 22, 0x27, 16, 2)
  return _lcd['d']
def lcd_clear():
  _ld().clear()
def lcd_print(t, c, r):
  d = _ld()
  c = max(0, min(int(c), d.cols - 1))
  r = max(0, min(int(r), d.rows - 1))
  d.move(c, r)
  d.put(t)
def lcd_light(on):
  _ld().light(on)`;
lib.blocks([
 {type:"lcd_init",message0:T("khởi tạo LCD SDA %1 SCL %2 địa chỉ %3 kích thước %4","set up LCD SDA %1 SCL %2 address %3 size %4"),args0:[{type:"field_number",name:"SDA",value:21,min:0,max:39,precision:1},{type:"field_number",name:"SCL",value:22,min:0,max:39,precision:1},{type:"field_dropdown",name:"ADDR",options:[[T("0x27","0x27"),"39"],[T("0x3F","0x3F"),"63"]]},{type:"field_dropdown",name:"SZ",options:[[T("16 cột x 2 hàng","16 x 2"),"16, 2"],[T("20 cột x 4 hàng","20 x 4"),"20, 4"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"lcd_clear",message0:T("xoá màn hình LCD","clear LCD"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"lcd_print",message0:T("LCD viết %1 tại cột %2 hàng %3","LCD write %1 at column %2 row %3"),args0:[{type:"input_value",name:"T"},{type:"input_value",name:"C",check:"Number"},{type:"input_value",name:"R",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Cột và hàng đếm từ 1","Columns and rows start at 1")},
 {type:"lcd_light",message0:T("đèn nền LCD %1","LCD backlight %1"),args0:[{type:"field_dropdown",name:"ON",options:[[T("bật","on"),"True"],[T("tắt","off"),"False"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true}
]);
lib.gen("lcd_init",mk('s',`lcd_init({SDA}, {SCL}, {ADDR}, {SZ})`,{"SDA":["f"],"SCL":["f"],"ADDR":["f"],"SZ":["f"]}));
lib.gen("lcd_clear",mk('s',`lcd_clear()`,{}));
lib.gen("lcd_print",mk('s',`lcd_print({T}, {C} - 1, {R} - 1)`,{"T":["i","'Xin chao'",P.ORDER_NONE],"C":["i","1",P.ORDER_ADDITIVE],"R":["i","1",P.ORDER_ADDITIVE]}));
lib.gen("lcd_light",mk('s',`lcd_light({ON})`,{"ON":["f"]}));
lib.category("LCD",COLOUR,[
 "lcd_init",
 "lcd_clear",
 {kind:"block",type:"lcd_print",inputs:{"T":txt("Xin chao"),"C":num(1),"R":num(1)}},
 "lcd_light"
]);
