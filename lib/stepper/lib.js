/* Thư viện DAT ROBO: Động cơ bước 28BYJ-48
   28BYJ-48 + ULN2003 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#7c3aed";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["stepper"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`from machine import Pin
import time
_stp = {}
_SEQ = ((1, 0, 0, 0), (1, 1, 0, 0), (0, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 0), (0, 0, 1, 1), (0, 0, 0, 1), (1, 0, 0, 1))
def stp_init(a, b, c, d):
  _stp['p'] = [Pin(a, Pin.OUT), Pin(b, Pin.OUT), Pin(c, Pin.OUT), Pin(d, Pin.OUT)]
  _stp['i'] = 0
def stp_steps(n, ms):
  if 'p' not in _stp:
    stp_init(14, 27, 26, 25)
  step = 1 if n >= 0 else -1
  for _ in range(abs(int(n))):
    _stp['i'] = (_stp['i'] + step) % 8
    s = _SEQ[_stp['i']]
    for k in range(4):
      _stp['p'][k].value(s[k])
    time.sleep_ms(max(1, int(ms)))
def stp_deg(deg, ms):
  stp_steps(deg * 4096 / 360, ms)
def stp_off():
  for p in _stp.get('p', []):
    p.value(0)`;
lib.blocks([
 {type:"stp_init",message0:T("khởi tạo động cơ bước IN1 %1 IN2 %2 IN3 %3 IN4 %4","set up stepper IN1 %1 IN2 %2 IN3 %3 IN4 %4"),args0:[{type:"field_number",name:"A",value:14,min:0,max:39,precision:1},{type:"field_number",name:"B",value:27,min:0,max:39,precision:1},{type:"field_number",name:"C",value:26,min:0,max:39,precision:1},{type:"field_number",name:"D",value:25,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"stp_steps",message0:T("động cơ bước quay %1 bước (âm = ngược) mỗi bước %2 ms","stepper turn %1 steps (negative = backwards) %2 ms per step"),args0:[{type:"input_value",name:"N",check:"Number"},{type:"input_value",name:"MS",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Một vòng đầy đủ có 4096 bước. Mỗi bước nên từ 2 ms trở lên","A full turn is 4096 steps. Use 2 ms per step or more")},
 {type:"stp_deg",message0:T("động cơ bước quay %1 độ (âm = ngược) mỗi bước %2 ms","stepper turn %1 degrees (negative = backwards) %2 ms per step"),args0:[{type:"input_value",name:"DEG",check:"Number"},{type:"input_value",name:"MS",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"stp_off",message0:T("tắt cuộn dây động cơ bước","release stepper coils"),previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Giúp động cơ bớt nóng khi đứng yên","Keeps the motor cooler when idle")}
]);
lib.gen("stp_init",mk('s',`stp_init({A}, {B}, {C}, {D})`,{"A":["f"],"B":["f"],"C":["f"],"D":["f"]}));
lib.gen("stp_steps",mk('s',`stp_steps({N}, {MS})`,{"N":["i","512",P.ORDER_NONE],"MS":["i","3",P.ORDER_NONE]}));
lib.gen("stp_deg",mk('s',`stp_deg({DEG}, {MS})`,{"DEG":["i","90",P.ORDER_NONE],"MS":["i","3",P.ORDER_NONE]}));
lib.gen("stp_off",mk('s',`stp_off()`,{}));
lib.category("Stepper",COLOUR,[
 "stp_init",
 {kind:"block",type:"stp_steps",inputs:{"N":num(512),"MS":num(3)}},
 {kind:"block",type:"stp_deg",inputs:{"DEG":num(90),"MS":num(3)}},
 "stp_off"
]);
