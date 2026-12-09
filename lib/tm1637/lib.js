/* Thư viện DAT ROBO: LED 7 đoạn 4 số TM1637
   TM1637 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#0d9488";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_.vn_ascii=VN_H;g.definitions_["tm1637"]=HELPER;};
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
const HELPER=`import time
from machine import Pin
_TM = {'0': 0x3f, '1': 0x06, '2': 0x5b, '3': 0x4f, '4': 0x66, '5': 0x6d, '6': 0x7d, '7': 0x07, '8': 0x7f, '9': 0x6f, ' ': 0, '-': 0x40, '_': 0x08, 'A': 0x77, 'B': 0x7c, 'C': 0x39, 'D': 0x5e, 'E': 0x79, 'F': 0x71, 'G': 0x3d, 'H': 0x76, 'I': 0x06, 'J': 0x1e, 'L': 0x38, 'N': 0x54, 'O': 0x3f, 'P': 0x73, 'Q': 0x67, 'R': 0x50, 'S': 0x6d, 'T': 0x78, 'U': 0x3e, 'Y': 0x6e, 'Z': 0x5b}
_tm = {}
def _tm_start(d):
  d['clk'].value(1)
  d['dio'].value(1)
  d['dio'].value(0)
  d['clk'].value(0)
def _tm_stop(d):
  d['clk'].value(0)
  d['dio'].value(0)
  d['clk'].value(1)
  d['dio'].value(1)
def _tm_byte(d, b):
  for i in range(8):
    d['dio'].value((b >> i) & 1)
    time.sleep_us(3)
    d['clk'].value(1)
    time.sleep_us(3)
    d['clk'].value(0)
    time.sleep_us(3)
  d['clk'].value(0)
  time.sleep_us(3)
  d['clk'].value(1)
  time.sleep_us(3)
  d['clk'].value(0)
  time.sleep_us(3)
def _tm_write(seg):
  d = _tm['d']
  _tm_start(d)
  _tm_byte(d, 0x40)
  _tm_stop(d)
  _tm_start(d)
  _tm_byte(d, 0xC0)
  for s in seg:
    _tm_byte(d, s)
  _tm_stop(d)
  _tm_start(d)
  _tm_byte(d, 0x88 | d['br'])
  _tm_stop(d)
def tm_init(clk, dio):
  _tm['d'] = {'clk': Pin(clk, Pin.OUT), 'dio': Pin(dio, Pin.OUT), 'br': 7}
  _tm_write([0, 0, 0, 0])
def _td():
  if 'd' not in _tm:
    tm_init(18, 19)
def tm_number(n):
  _td()
  s = str(int(round(n)))
  if len(s) > 4:
    s = '----'
  s = ' ' * (4 - len(s)) + s
  _tm_write([_TM.get(c, 0) for c in s])
def tm_time(h, m, colon):
  _td()
  s = '%02d%02d' % (int(h) % 100, int(m) % 100)
  seg = [_TM[c] for c in s]
  if colon:
    seg[1] |= 0x80
  _tm_write(seg)
def tm_text(t):
  _td()
  s = vn_ascii(t).upper()[:4]
  s = s + ' ' * (4 - len(s))
  _tm_write([_TM.get(c, 0) for c in s])
def tm_bright(v):
  _td()
  d = _tm['d']
  d['br'] = max(0, min(7, int(v)))
  _tm_start(d)
  _tm_byte(d, 0x88 | d['br'])
  _tm_stop(d)
def tm_clear():
  _td()
  _tm_write([0, 0, 0, 0])`;
lib.blocks([
 {type:"tm_init",message0:T("khởi tạo TM1637 CLK %1 DIO %2","set up TM1637 CLK %1 DIO %2"),args0:[{type:"field_number",name:"CLK",value:18,min:0,max:39,precision:1},{type:"field_number",name:"DIO",value:19,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"tm_number",message0:T("TM1637 hiện số %1","TM1637 show number %1"),args0:[{type:"input_value",name:"N",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Số nguyên từ -999 đến 9999","Whole number from -999 to 9999")},
 {type:"tm_time",message0:T("TM1637 hiện giờ %1 : phút %2 dấu hai chấm %3","TM1637 show hour %1 : minute %2 colon %3"),args0:[{type:"input_value",name:"H",check:"Number"},{type:"input_value",name:"M",check:"Number"},{type:"field_dropdown",name:"C",options:[[T("bật","on"),"True"],[T("tắt","off"),"False"]]}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"tm_text",message0:T("TM1637 hiện chữ %1","TM1637 show text %1"),args0:[{type:"input_value",name:"T"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Tối đa 4 ký tự: số, chữ cái hoa đơn giản và dấu -","Up to 4 characters: digits, simple capital letters and -")},
 {type:"tm_bright",message0:T("TM1637 độ sáng %1 (0-7)","TM1637 brightness %1 (0-7)"),args0:[{type:"input_value",name:"V",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"tm_clear",message0:T("TM1637 tắt hết","TM1637 clear"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true}
]);
lib.gen("tm_init",mk('s',`tm_init({CLK}, {DIO})`,{"CLK":["f"],"DIO":["f"]}));
lib.gen("tm_number",mk('s',`tm_number({N})`,{"N":["i","1234",P.ORDER_NONE]}));
lib.gen("tm_time",mk('s',`tm_time({H}, {M}, {C})`,{"H":["i","12",P.ORDER_NONE],"M":["i","30",P.ORDER_NONE],"C":["f"]}));
lib.gen("tm_text",mk('s',`tm_text({T})`,{"T":["i","'HELP'",P.ORDER_NONE]}));
lib.gen("tm_bright",mk('s',`tm_bright({V})`,{"V":["i","7",P.ORDER_NONE]}));
lib.gen("tm_clear",mk('s',`tm_clear()`,{}));
lib.category("TM1637",COLOUR,[
 "tm_init",
 {kind:"block",type:"tm_number",inputs:{"N":num(1234)}},
 {kind:"block",type:"tm_time",inputs:{"H":num(12),"M":num(30)}},
 {kind:"block",type:"tm_text",inputs:{"T":txt("HELP")}},
 {kind:"block",type:"tm_bright",inputs:{"V":num(7)}},
 "tm_clear"
]);
