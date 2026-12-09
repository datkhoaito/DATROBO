/* Thư viện DAT ROBO: dải LED RGB WS2812B (NeoPixel) cho ESP32 + MicroPython.
   Khối: khởi tạo, độ sáng, đặt màu 1 LED, tô cả dải, tắt hết, hiển thị, cầu vồng.
   Màu dùng khối chọn màu / trộn màu của Blockly. LED đánh số từ 1. */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const COLOUR='#ec4899';
const HELPER=[
"import neopixel",
"from machine import Pin",
"ws_cfg = {'np': None, 'bri': 1.0}",
"def ws_init(pin, n):",
"  ws_cfg['np'] = neopixel.NeoPixel(Pin(pin), n)",
"def ws_rgb(c):",
"  if isinstance(c, str):",
"    c = c.lstrip('#')",
"    c = (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))",
"  b = ws_cfg['bri']",
"  return (int(c[0] * b), int(c[1] * b), int(c[2] * b))",
"def ws_set(i, c):",
"  s = ws_cfg['np']",
"  if s is not None and 0 <= i < len(s):",
"    s[i] = ws_rgb(c)",
"def ws_fill(c):",
"  s = ws_cfg['np']",
"  if s is not None:",
"    s.fill(ws_rgb(c))",
"def ws_show():",
"  s = ws_cfg['np']",
"  if s is not None:",
"    s.write()",
"def ws_wheel(p):",
"  p = int(p) % 256",
"  if p < 85:",
"    return (255 - p * 3, p * 3, 0)",
"  if p < 170:",
"    p -= 85",
"    return (0, 255 - p * 3, p * 3)",
"  p -= 170",
"  return (p * 3, 0, 255 - p * 3)",
"def ws_rainbow(step):",
"  s = ws_cfg['np']",
"  if s is not None:",
"    n = len(s)",
"    for i in range(n):",
"      s[i] = ws_rgb(ws_wheel(i * 256 // n + int(step)))",
"    s.write()"
].join('\n');
const use=g=>{g.definitions_.ws2812b=HELPER};
const val=(b,g,n,o,d)=>g.valueToCode(b,n,o)||d;
lib.blocks([
 {type:'ws_init',message0:T('khởi tạo dải LED WS2812B chân GPIO %1 số LED %2','set up WS2812B strip on GPIO %1 with %2 LEDs'),
  args0:[{type:'field_number',name:'PIN',value:5,min:0,max:39,precision:1},{type:'field_number',name:'N',value:8,min:1,max:1024,precision:1}],
  previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('Khai báo chân dữ liệu và số LED của dải WS2812B','Declare the data pin and LED count of the strip')},
 {type:'ws_brightness',message0:T('độ sáng LED %1 phần trăm','LED brightness %1 percent'),args0:[{type:'input_value',name:'V',check:'Number'}],
  previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('0 đến 100. Áp dụng cho các lần đặt màu sau đó','0 to 100. Applies to colours set afterwards')},
 {type:'ws_set',message0:T('đặt LED số %1 màu %2','set LED number %1 to colour %2'),
  args0:[{type:'input_value',name:'I',check:'Number'},{type:'input_value',name:'C',check:['Colour','String']}],
  previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T('LED đầu tiên là số 1. Cần gọi "hiển thị LED" để thấy màu','The first LED is number 1. Call "show LEDs" to see the colour')},
 {type:'ws_fill',message0:T('tô tất cả LED màu %1','fill all LEDs with colour %1'),args0:[{type:'input_value',name:'C',check:['Colour','String']}],
  previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('Đặt cùng một màu cho cả dải (chưa hiển thị)','Set one colour for the whole strip (not shown yet)')},
 {type:'ws_clear',message0:T('tắt tất cả LED','turn off all LEDs'),previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('Tô đen cả dải và hiển thị ngay','Blank the strip and show it now')},
 {type:'ws_show',message0:T('hiển thị LED','show LEDs'),previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('Đẩy màu đã đặt ra dải LED','Send the colours to the strip')},
 {type:'ws_rainbow',message0:T('hiệu ứng cầu vồng, dịch %1','rainbow effect, shift %1'),args0:[{type:'input_value',name:'STEP',check:'Number'}],
  previousStatement:null,nextStatement:null,colour:COLOUR,tooltip:T('Vẽ cầu vồng lên cả dải và hiển thị. Tăng số dịch để cầu vồng chạy','Draws a rainbow on the strip and shows it. Increase the shift to make it move')}
]);
lib.gen('ws_init',(b,g)=>{use(g);return `ws_init(${b.getFieldValue('PIN')}, ${b.getFieldValue('N')})\n`});
lib.gen('ws_brightness',(b,g)=>{use(g);return `ws_cfg['bri'] = max(0, min(100, ${val(b,g,'V',lib.python.ORDER_NONE,100)})) / 100\n`});
lib.gen('ws_set',(b,g)=>{use(g);return `ws_set(${val(b,g,'I',lib.python.ORDER_ADDITIVE,1)} - 1, ${val(b,g,'C',lib.python.ORDER_NONE,"'#ffffff'")})\n`});
lib.gen('ws_fill',(b,g)=>{use(g);return `ws_fill(${val(b,g,'C',lib.python.ORDER_NONE,"'#000000'")})\n`});
lib.gen('ws_clear',(b,g)=>{use(g);return "ws_fill('#000000')\nws_show()\n"});
lib.gen('ws_show',(b,g)=>{use(g);return 'ws_show()\n'});
lib.gen('ws_rainbow',(b,g)=>{use(g);return `ws_rainbow(${val(b,g,'STEP',lib.python.ORDER_NONE,0)})\n`});
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}});
const col=c=>({shadow:{type:'colour_picker',fields:{COLOUR:c}}});
lib.category('WS2812B',COLOUR,[
 'ws_init',
 {kind:'block',type:'ws_brightness',inputs:{V:num(30)}},
 {kind:'block',type:'ws_set',inputs:{I:num(1),C:col('#ff0000')}},
 {kind:'block',type:'ws_fill',inputs:{C:col('#00ff00')}},
 'ws_clear','ws_show',
 {kind:'block',type:'ws_rainbow',inputs:{STEP:num(0)}},
 {kind:'block',type:'colour_picker'},
 {kind:'block',type:'colour_rgb',inputs:{RED:num(100),GREEN:num(50),BLUE:num(0)}}
]);
