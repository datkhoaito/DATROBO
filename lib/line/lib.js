/* Thư viện DAT ROBO: Dò line (robot)
   TCRT5000 / module dò line */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#d97706";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["line"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`from machine import Pin
def line_black(pin, level):
  return Pin(pin, Pin.IN).value() == level
def line_err(l, c, r, level):
  a = [Pin(l, Pin.IN).value() == level, Pin(c, Pin.IN).value() == level, Pin(r, Pin.IN).value() == level]
  n = a[0] + a[1] + a[2]
  if n == 0:
    return 9
  return (a[2] - a[0]) / n`;
lib.blocks([
 {type:"line_black",message0:T("chân %1 thấy vạch đen khi tín hiệu là %2","pin %1 sees black line when signal is %2"),args0:[{type:"field_number",name:"PIN",value:34,min:0,max:39,precision:1},{type:"field_dropdown",name:"LV",options:[[T("1 (cao)","1 (high)"),"1"],[T("0 (thấp)","0 (low)"),"0"]]}],output:"Boolean",colour:COLOUR,inputsInline:true,tooltip:T("Tuỳ module: có loại ra mức cao, có loại ra mức thấp khi gặp vạch đen","Depends on the module: some output high, some low over a black line")},
 {type:"line_err",message0:T("độ lệch line: trái %1 giữa %2 phải %3 vạch đen khi %4","line offset: left %1 centre %2 right %3 black when %4"),args0:[{type:"field_number",name:"L",value:34,min:0,max:39,precision:1},{type:"field_number",name:"C",value:35,min:0,max:39,precision:1},{type:"field_number",name:"R",value:32,min:0,max:39,precision:1},{type:"field_dropdown",name:"LV",options:[[T("1","1"),"1"],[T("0","0"),"0"]]}],output:"Number",colour:COLOUR,inputsInline:true,tooltip:T("-1 lệch trái, 0 giữa, 1 lệch phải, 9 mất line","-1 left, 0 centre, 1 right, 9 line lost")}
]);
lib.gen("line_black",mk('v',`line_black({PIN}, {LV})`,{"PIN":["f"],"LV":["f"]}));
lib.gen("line_err",mk('v',`line_err({L}, {C}, {R}, {LV})`,{"L":["f"],"C":["f"],"R":["f"],"LV":["f"]}));
lib.category("Line",COLOUR,[
 "line_black",
 "line_err"
]);
