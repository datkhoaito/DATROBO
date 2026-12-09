/* Thư viện DAT ROBO: Màn hình OLED SSD1306
   SSD1306 OLED (I2C) */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#0d9488";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.i2c_bus=I2C_H;g.definitions_.vn_ascii=VN_H;g.definitions_["oled"]=HELPER;};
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
const HELPER=`import framebuf
class _SSD1306(framebuf.FrameBuffer):
  def __init__(self, w, h, i2c, addr):
    self.w = w
    self.h = h
    self.i2c = i2c
    self.addr = addr
    self.pages = h // 8
    self.buf = bytearray(self.pages * w)
    super().__init__(self.buf, w, h, framebuf.MONO_VLSB)
    for c in (0xAE, 0x20, 0x00, 0x40, 0xA1, 0xA8, h - 1, 0xC8, 0xD3, 0x00, 0xDA, 0x02 if w > 2 * h else 0x12, 0xD5, 0x80, 0xD9, 0xF1, 0xDB, 0x30, 0x81, 0xFF, 0xA4, 0xA6, 0x8D, 0x14, 0xAF):
      self.cmd(c)
    self.fill(0)
    self.show()
  def cmd(self, c):
    self.i2c.writeto(self.addr, bytes([0x80, c]))
  def show(self):
    for c in (0x21, 0, self.w - 1, 0x22, 0, self.pages - 1):
      self.cmd(c)
    self.i2c.writeto(self.addr, b'\\x40' + self.buf)
_oled = {}
def oled_init(sda, scl, h):
  _oled['d'] = _SSD1306(128, h, i2c_bus(sda, scl), 0x3C)
def _od():
  if 'd' not in _oled:
    oled_init(21, 22, 64)
  return _oled['d']
def oled_clear():
  _od().fill(0)
def oled_text(t, x, y):
  _od().text(vn_ascii(t), int(x), int(y), 1)
def oled_show():
  _od().show()
def oled_pixel(x, y):
  _od().pixel(int(x), int(y), 1)
def oled_line(x1, y1, x2, y2):
  _od().line(int(x1), int(y1), int(x2), int(y2), 1)
def oled_rect(x, y, w, h, fill):
  if fill:
    _od().fill_rect(int(x), int(y), int(w), int(h), 1)
  else:
    _od().rect(int(x), int(y), int(w), int(h), 1)
def oled_circle(cx, cy, r, fill):
  d = _od()
  cx = int(cx)
  cy = int(cy)
  x = int(r)
  y = 0
  e = 1 - x
  while x >= y:
    if fill:
      d.hline(cx - x, cy + y, 2 * x + 1, 1)
      d.hline(cx - x, cy - y, 2 * x + 1, 1)
      d.hline(cx - y, cy + x, 2 * y + 1, 1)
      d.hline(cx - y, cy - x, 2 * y + 1, 1)
    else:
      for px, py in ((x, y), (y, x), (-x, y), (-y, x), (x, -y), (y, -x), (-x, -y), (-y, -x)):
        d.pixel(cx + px, cy + py, 1)
    y += 1
    if e < 0:
      e += 2 * y + 1
    else:
      x -= 1
      e += 2 * (y - x) + 1`;
lib.blocks([
 {type:"oled_init",message0:T("khởi tạo OLED SDA %1 SCL %2 chiều cao %3","set up OLED SDA %1 SCL %2 height %3"),args0:[{type:"field_number",name:"SDA",value:21,min:0,max:39,precision:1},{type:"field_number",name:"SCL",value:22,min:0,max:39,precision:1},{type:"field_dropdown",name:"H",options:[[T("64 (128x64)","64 (128x64)"),"64"],[T("32 (128x32)","32 (128x32)"),"32"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_clear",message0:T("xoá màn hình OLED","clear OLED"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_text",message0:T("OLED viết %1 tại x %2 y %3","OLED write %1 at x %2 y %3"),args0:[{type:"input_value",name:"T"},{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Mỗi chữ cao 8 điểm: dòng 1 ở y=0, dòng 2 ở y=8...","Each character is 8 pixels tall: line 1 at y=0, line 2 at y=8...")},
 {type:"oled_pixel",message0:T("OLED vẽ điểm x %1 y %2","OLED draw pixel x %1 y %2"),args0:[{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_line",message0:T("OLED vẽ đường từ (%1, %2) đến (%3, %4)","OLED draw line from (%1, %2) to (%3, %4)"),args0:[{type:"input_value",name:"X1",check:"Number"},{type:"input_value",name:"Y1",check:"Number"},{type:"input_value",name:"X2",check:"Number"},{type:"input_value",name:"Y2",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_rect",message0:T("OLED vẽ hình chữ nhật x %1 y %2 rộng %3 cao %4 %5","OLED draw rectangle x %1 y %2 width %3 height %4 %5"),args0:[{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"},{type:"input_value",name:"W",check:"Number"},{type:"input_value",name:"H",check:"Number"},{type:"field_dropdown",name:"FILL",options:[[T("rỗng","outline"),"0"],[T("đặc","filled"),"1"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_circle",message0:T("OLED vẽ hình tròn tâm (%1, %2) bán kính %3 %4","OLED draw circle centre (%1, %2) radius %3 %4"),args0:[{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"},{type:"input_value",name:"R",check:"Number"},{type:"field_dropdown",name:"FILL",options:[[T("rỗng","outline"),"0"],[T("đặc","filled"),"1"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"oled_show",message0:T("cập nhật màn hình OLED","update OLED"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Phải gọi sau khi vẽ thì hình mới hiện ra","Call this after drawing, or nothing is shown")}
]);
lib.gen("oled_init",mk('s',`oled_init({SDA}, {SCL}, {H})`,{"SDA":["f"],"SCL":["f"],"H":["f"]}));
lib.gen("oled_clear",mk('s',`oled_clear()`,{}));
lib.gen("oled_text",mk('s',`oled_text({T}, {X}, {Y})`,{"T":["i","'Xin chào'",P.ORDER_NONE],"X":["i","0",P.ORDER_NONE],"Y":["i","0",P.ORDER_NONE]}));
lib.gen("oled_pixel",mk('s',`oled_pixel({X}, {Y})`,{"X":["i","10",P.ORDER_NONE],"Y":["i","10",P.ORDER_NONE]}));
lib.gen("oled_line",mk('s',`oled_line({X1}, {Y1}, {X2}, {Y2})`,{"X1":["i","0",P.ORDER_NONE],"Y1":["i","0",P.ORDER_NONE],"X2":["i","127",P.ORDER_NONE],"Y2":["i","31",P.ORDER_NONE]}));
lib.gen("oled_rect",mk('s',`oled_rect({X}, {Y}, {W}, {H}, {FILL})`,{"X":["i","10",P.ORDER_NONE],"Y":["i","10",P.ORDER_NONE],"W":["i","40",P.ORDER_NONE],"H":["i","20",P.ORDER_NONE],"FILL":["f"]}));
lib.gen("oled_circle",mk('s',`oled_circle({X}, {Y}, {R}, {FILL})`,{"X":["i","64",P.ORDER_NONE],"Y":["i","32",P.ORDER_NONE],"R":["i","15",P.ORDER_NONE],"FILL":["f"]}));
lib.gen("oled_show",mk('s',`oled_show()`,{}));
lib.category("OLED",COLOUR,[
 "oled_init",
 "oled_clear",
 {kind:"block",type:"oled_text",inputs:{"T":txt("Xin chào"),"X":num(0),"Y":num(0)}},
 {kind:"block",type:"oled_pixel",inputs:{"X":num(10),"Y":num(10)}},
 {kind:"block",type:"oled_line",inputs:{"X1":num(0),"Y1":num(0),"X2":num(127),"Y2":num(31)}},
 {kind:"block",type:"oled_rect",inputs:{"X":num(10),"Y":num(10),"W":num(40),"H":num(20)}},
 {kind:"block",type:"oled_circle",inputs:{"X":num(64),"Y":num(32),"R":num(15)}},
 "oled_show"
]);
