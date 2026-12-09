/* Thư viện DAT ROBO: Điều khiển PID
   Không cần phần cứng */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#7c3aed";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["pid"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`import time
_pid = {}
def pid_new(name, kp, ki, kd):
  _pid[name] = {'kp': kp, 'ki': ki, 'kd': kd, 'i': 0, 'e': None, 't': time.ticks_ms(), 'lo': -100, 'hi': 100}
def pid_limit(name, lo, hi):
  if name not in _pid:
    pid_new(name, 1, 0, 0)
  _pid[name]['lo'] = lo
  _pid[name]['hi'] = hi
def pid_reset(name):
  if name in _pid:
    p = _pid[name]
    p['i'] = 0
    p['e'] = None
    p['t'] = time.ticks_ms()
def pid_run(name, target, value):
  if name not in _pid:
    pid_new(name, 1, 0, 0)
  p = _pid[name]
  now = time.ticks_ms()
  dt = time.ticks_diff(now, p['t']) / 1000
  p['t'] = now
  if dt <= 0:
    dt = 0.001
  e = target - value
  p['i'] += e * dt
  d = 0 if p['e'] is None else (e - p['e']) / dt
  p['e'] = e
  out = p['kp'] * e + p['ki'] * p['i'] + p['kd'] * d
  if out > p['hi']:
    out = p['hi']
    p['i'] -= e * dt
  elif out < p['lo']:
    out = p['lo']
    p['i'] -= e * dt
  return out`;
lib.blocks([
 {type:"pid_new",message0:T("tạo bộ PID tên %1 Kp %2 Ki %3 Kd %4","create PID named %1 Kp %2 Ki %3 Kd %4"),args0:[{type:"input_value",name:"NAME"},{type:"input_value",name:"KP",check:"Number"},{type:"input_value",name:"KI",check:"Number"},{type:"input_value",name:"KD",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"pid_limit",message0:T("giới hạn đầu ra PID %1 từ %2 đến %3","limit PID %1 output from %2 to %3"),args0:[{type:"input_value",name:"NAME"},{type:"input_value",name:"LO",check:"Number"},{type:"input_value",name:"HI",check:"Number"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"pid_run",message0:T("PID %1 tính với mục tiêu %2 giá trị đo %3","PID %1 output for target %2 measured %3"),args0:[{type:"input_value",name:"NAME"},{type:"input_value",name:"T",check:"Number"},{type:"input_value",name:"V",check:"Number"}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("Gọi đều đặn trong vòng lặp. Kết quả là mức điều chỉnh","Call it regularly in the loop. The result is the correction to apply")},
 {type:"pid_reset",message0:T("đặt lại PID %1","reset PID %1"),args0:[{type:"input_value",name:"NAME"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true}
]);
lib.gen("pid_new",mk('s',`pid_new({NAME}, {KP}, {KI}, {KD})`,{"NAME":["i","'toc-do'",P.ORDER_NONE],"KP":["i","1",P.ORDER_NONE],"KI":["i","0.1",P.ORDER_NONE],"KD":["i","0",P.ORDER_NONE]}));
lib.gen("pid_limit",mk('s',`pid_limit({NAME}, {LO}, {HI})`,{"NAME":["i","'toc-do'",P.ORDER_NONE],"LO":["i","-100",P.ORDER_NONE],"HI":["i","100",P.ORDER_NONE]}));
lib.gen("pid_run",mk('v',`pid_run({NAME}, {T}, {V})`,{"NAME":["i","'toc-do'",P.ORDER_NONE],"T":["i","50",P.ORDER_NONE],"V":["i","0",P.ORDER_NONE]}));
lib.gen("pid_reset",mk('s',`pid_reset({NAME})`,{"NAME":["i","'toc-do'",P.ORDER_NONE]}));
lib.category("PID",COLOUR,[
 {kind:"block",type:"pid_new",inputs:{"NAME":txt("toc-do"),"KP":num(1),"KI":num(0.1),"KD":num(0)}},
 {kind:"block",type:"pid_limit",inputs:{"NAME":txt("toc-do"),"LO":num(-100),"HI":num(100)}},
 {kind:"block",type:"pid_run",inputs:{"NAME":txt("toc-do"),"T":num(50),"V":num(0)}},
 {kind:"block",type:"pid_reset",inputs:{"NAME":txt("toc-do")}}
]);
