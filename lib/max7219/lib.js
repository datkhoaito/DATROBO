/* Thư viện DAT ROBO: Ma trận LED 8x8 MAX7219
   MAX7219 8x8 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#0d9488";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.vn_ascii=VN_H;g.definitions_["max7219"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const VN_H=`_VN_S = 'ÀÁÂÃÈÉÊÌÍÎÑÒÓÔÕÙÚÛÝàáâãèéêìíîñòóôõùúûýĂăĆćĈĉĔĕĜĝĞğĤĥĨĩĬĭĴĵĹĺŃńŎŏŔŕŚśŜŝŨũŬŭŴŵŶŷŹźƠơƯưǴǵǸǹḄḅḌḍḤḥḰḱḲḳḶḷḾḿṂṃṆṇṌṍṔṕṚṛṢṣṬṭṸṹṼṽṾṿẀẁẂẃẈẉẐẑẒẓẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹđĐ'
_VN_D = 'AAAAEEEIIINOOOOUUUYaaaaeeeiiinoooouuuyAaCcCcEeGgGgHhIiIiJjLlNnOoRrSsSsUuUuWwYyZzOoUuGgNnBbDdHhKkKkLlMmMmNnOoPpRrSsTtUuVvVvWwWwWwZzZzAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYydD'
def vn_ascii(t):
  o = ''
  for ch in str(t):
    i = _VN_S.find(ch)
    o += _VN_D[i] if i >= 0 else ch
  return o`;
const HELPER=`import framebuf, time
from machine import Pin
class _MX:
  def __init__(self, din, clk, cs, n, flip):
    self.din = Pin(din, Pin.OUT)
    self.clk = Pin(clk, Pin.OUT)
    self.cs = Pin(cs, Pin.OUT)
    self.n = n
    self.flip = flip
    self.buf = bytearray(8 * n)
    self.fb = framebuf.FrameBuffer(self.buf, 8 * n, 8, framebuf.MONO_HLSB)
    self.cs.value(1)
    for r, v in ((0x0F, 0), (0x09, 0), (0x0A, 3), (0x0B, 7), (0x0C, 1)):
      self.all(r, v)
    self.show()
  def _b(self, v):
    for i in range(8):
      self.din.value((v >> (7 - i)) & 1)
      self.clk.value(1)
      self.clk.value(0)
  def all(self, reg, val):
    self.cs.value(0)
    for _ in range(self.n):
      self._b(reg)
      self._b(val)
    self.cs.value(1)
  def _rev(self, v):
    o = 0
    for i in range(8):
      if v & (1 << i):
        o |= 1 << (7 - i)
    return o
  def show(self):
    for r in range(8):
      self.cs.value(0)
      for d in range(self.n - 1, -1, -1):
        v = self.buf[r * self.n + d]
        self._b(r + 1)
        self._b(self._rev(v) if self.flip else v)
      self.cs.value(1)
_mx = {}
def mx_init(din, clk, cs, n, flip):
  _mx['d'] = _MX(din, clk, cs, n, flip)
def _md():
  if 'd' not in _mx:
    mx_init(23, 18, 5, 1, 0)
  return _mx['d']
def mx_bright(v):
  _md().all(0x0A, max(0, min(15, int(v))))
def mx_clear():
  _md().fb.fill(0)
def mx_text(t, x):
  _md().fb.text(vn_ascii(t), int(x), 0, 1)
def mx_pixel(x, y, on):
  _md().fb.pixel(int(x), int(y), 1 if on else 0)
def mx_show():
  _md().show()
def mx_scroll(t, ms):
  d = _md()
  t = vn_ascii(t)
  w = 8 * d.n
  for off in range(w + 8 * len(t) + 1):
    d.fb.fill(0)
    d.fb.text(t, w - off, 0, 1)
    d.show()
    time.sleep_ms(max(1, int(ms)))`;
lib.blocks([
 {type:"mx_init",message0:T("khởi tạo ma trận LED DIN %1 CLK %2 CS %3 số module %4 hướng %5","set up LED matrix DIN %1 CLK %2 CS %3 modules %4 orientation %5"),args0:[{type:"field_number",name:"DIN",value:23,min:0,max:39,precision:1},{type:"field_number",name:"CLK",value:18,min:0,max:39,precision:1},{type:"field_number",name:"CS",value:5,min:0,max:39,precision:1},{type:"field_number",name:"N",value:1,min:1,max:16,precision:1},{type:"field_dropdown",name:"FLIP",options:[[T("bình thường","normal"),"0"],[T("lật ngang","mirrored"),"1"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Nếu chữ bị ngược trái-phải thì đổi hướng sang \"lật ngang\"","If text is mirrored, switch the orientation to \"mirrored\"")},
 {type:"mx_bright",message0:T("độ sáng ma trận LED %1 (0-15)","LED matrix brightness %1 (0-15)"),args0:[{type:"input_value",name:"V",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mx_clear",message0:T("xoá ma trận LED","clear LED matrix"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mx_text",message0:T("ma trận LED viết %1 tại x %2","LED matrix write %1 at x %2"),args0:[{type:"input_value",name:"T"},{type:"input_value",name:"X",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mx_pixel",message0:T("ma trận LED điểm x %1 y %2 %3","LED matrix pixel x %1 y %2 %3"),args0:[{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"},{type:"field_dropdown",name:"ON",options:[[T("sáng","on"),"True"],[T("tắt","off"),"False"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mx_show",message0:T("cập nhật ma trận LED","update LED matrix"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"mx_scroll",message0:T("ma trận LED chạy chữ %1 mỗi bước %2 ms","LED matrix scroll %1 every %2 ms"),args0:[{type:"input_value",name:"T"},{type:"input_value",name:"MS",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Chạy một lượt rồi mới làm khối kế tiếp","Scrolls once, then continues with the next block")}
]);
lib.gen("mx_init",mk('s',`mx_init({DIN}, {CLK}, {CS}, {N}, {FLIP})`,{"DIN":["f"],"CLK":["f"],"CS":["f"],"N":["f"],"FLIP":["f"]}));
lib.gen("mx_bright",mk('s',`mx_bright({V})`,{"V":["i","4",P.ORDER_NONE]}));
lib.gen("mx_clear",mk('s',`mx_clear()`,{}));
lib.gen("mx_text",mk('s',`mx_text({T}, {X})`,{"T":["i","'A'",P.ORDER_NONE],"X":["i","0",P.ORDER_NONE]}));
lib.gen("mx_pixel",mk('s',`mx_pixel({X}, {Y}, {ON})`,{"X":["i","0",P.ORDER_NONE],"Y":["i","0",P.ORDER_NONE],"ON":["f"]}));
lib.gen("mx_show",mk('s',`mx_show()`,{}));
lib.gen("mx_scroll",mk('s',`mx_scroll({T}, {MS})`,{"T":["i","'DAT ROBO'",P.ORDER_NONE],"MS":["i","60",P.ORDER_NONE]}));
lib.category("LED 8x8",COLOUR,[
 "mx_init",
 {kind:"block",type:"mx_bright",inputs:{"V":num(4)}},
 "mx_clear",
 {kind:"block",type:"mx_text",inputs:{"T":txt("A"),"X":num(0)}},
 {kind:"block",type:"mx_pixel",inputs:{"X":num(0),"Y":num(0)}},
 "mx_show",
 {kind:"block",type:"mx_scroll",inputs:{"T":txt("DAT ROBO"),"MS":num(60)}}
]);
