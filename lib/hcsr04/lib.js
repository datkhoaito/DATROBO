/* Thư viện DAT ROBO: Siêu âm HC-SR04
   HC-SR04 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["hcsr04"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`from machine import Pin, time_pulse_us
import time
def sr04_cm(trig, echo):
  t = Pin(trig, Pin.OUT)
  e = Pin(echo, Pin.IN)
  t.value(0)
  time.sleep_us(2)
  t.value(1)
  time.sleep_us(10)
  t.value(0)
  d = time_pulse_us(e, 1, 30000)
  if d < 0:
    return -1
  return round(d * 0.0343 / 2, 1)
def sr04_near(trig, echo, cm):
  d = sr04_cm(trig, echo)
  return d >= 0 and d < cm`;
lib.blocks([
 {type:"sr04_cm",message0:T("khoảng cách siêu âm (cm) TRIG %1 ECHO %2","ultrasonic distance (cm) TRIG %1 ECHO %2"),args0:[{type:"field_number",name:"TRIG",value:5,min:0,max:39,precision:1},{type:"field_number",name:"ECHO",value:18,min:0,max:39,precision:1}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("Trả về -1 nếu không nhận được tiếng vọng","Returns -1 when no echo is received")},
 {type:"sr04_near",message0:T("vật ở gần hơn %3 cm? TRIG %1 ECHO %2","object closer than %3 cm? TRIG %1 ECHO %2"),args0:[{type:"field_number",name:"TRIG",value:5,min:0,max:39,precision:1},{type:"field_number",name:"ECHO",value:18,min:0,max:39,precision:1},{type:"input_value",name:"CM",check:"Number"}],output:"Boolean",colour:COLOUR,inputsInline:true}
]);
lib.gen("sr04_cm",mk('v',`sr04_cm({TRIG}, {ECHO})`,{"TRIG":["f"],"ECHO":["f"]}));
lib.gen("sr04_near",mk('v',`sr04_near({TRIG}, {ECHO}, {CM})`,{"TRIG":["f"],"ECHO":["f"],"CM":["i","20",P.ORDER_NONE]}));
lib.category("HC-SR04",COLOUR,[
 "sr04_cm",
 {kind:"block",type:"sr04_near",inputs:{"CM":num(20)}}
]);
