/* Thư viện DAT ROBO: Ghi dữ liệu ra file (CSV)
   Bộ nhớ flash ESP32 */
const T=(vi,en)=>window.__LANG==='en'?en:vi;
const P=lib.python;
const COLOUR="#7c3aed";
const num=n=>({shadow:{type:'math_number',fields:{NUM:n}}}),txt=t=>({shadow:{type:'text',fields:{TEXT:t}}});
const use=g=>{g.definitions_["datalog"]=HELPER;};
/* mk: tạo hàm sinh mã từ mẫu Python. {TÊN} được thay bằng giá trị trường hoặc mã của ô nối. */
const mk=(kind,tpl,spec)=>(b,g)=>{use(g);const code=tpl.replace(/\{([A-Z0-9_]+)\}/g,(m,k)=>{const s=spec[k];if(!s)return m;return s[0]==='f'?b.getFieldValue(k):(g.valueToCode(b,k,s[2])||s[1])});return kind==='s'?code+'\n':[code,P.ORDER_FUNCTION_CALL]};

const HELPER=`def log_add(name, text):
  f = open(str(name), 'a')
  f.write(str(text) + '\\n')
  f.close()
def log_read(name):
  try:
    f = open(str(name))
    t = f.read()
    f.close()
    return t
  except OSError:
    return ''
def log_lines(name):
  return log_read(name).count('\\n')
def log_clear(name):
  import os
  try:
    os.remove(str(name))
  except OSError:
    pass`;
lib.blocks([
 {type:"log_add",message0:T("thêm dòng vào file %1: %2","append a line to file %1: %2"),args0:[{type:"input_value",name:"F"},{type:"input_value",name:"T"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true,tooltip:T("Ghi liên tục sẽ làm mòn bộ nhớ flash: nên ghi cách nhau vài giây","Constant writing wears the flash: log every few seconds")},
 {type:"log_row3",message0:T("ghi file %1 một dòng gồm %2 , %3 , %4","log to file %1 a row of %2 , %3 , %4"),args0:[{type:"input_value",name:"F"},{type:"input_value",name:"A"},{type:"input_value",name:"B"},{type:"input_value",name:"C"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true},
 {type:"log_read",message0:T("đọc toàn bộ file %1","read whole file %1"),args0:[{type:"input_value",name:"F"}],output:"String",colour:COLOUR,inputsInline:true},
 {type:"log_lines",message0:T("số dòng trong file %1","number of lines in file %1"),args0:[{type:"input_value",name:"F"}],output:"Number",colour:COLOUR,inputsInline:true},
 {type:"log_clear",message0:T("xoá file %1","delete file %1"),args0:[{type:"input_value",name:"F"}],previousStatement:null,nextStatement:null,colour:COLOUR,inputsInline:true}
]);
lib.gen("log_add",mk('s',`log_add({F}, {T})`,{"F":["i","'data.csv'",P.ORDER_NONE],"T":["i","'a,b'",P.ORDER_NONE]}));
lib.gen("log_row3",mk('s',`log_add({F}, str({A}) + ',' + str({B}) + ',' + str({C}))`,{"F":["i","'data.csv'",P.ORDER_NONE],"A":["i","0",P.ORDER_NONE],"B":["i","0",P.ORDER_NONE],"C":["i","0",P.ORDER_NONE]}));
lib.gen("log_read",mk('v',`log_read({F})`,{"F":["i","'data.csv'",P.ORDER_NONE]}));
lib.gen("log_lines",mk('v',`log_lines({F})`,{"F":["i","'data.csv'",P.ORDER_NONE]}));
lib.gen("log_clear",mk('s',`log_clear({F})`,{"F":["i","'data.csv'",P.ORDER_NONE]}));
lib.category("Data log",COLOUR,[
 {kind:"block",type:"log_add",inputs:{"F":txt("data.csv"),"T":txt("a,b")}},
 {kind:"block",type:"log_row3",inputs:{"F":txt("data.csv"),"A":num(0),"B":num(0),"C":num(0)}},
 {kind:"block",type:"log_read",inputs:{"F":txt("data.csv")}},
 {kind:"block",type:"log_lines",inputs:{"F":txt("data.csv")}},
 {kind:"block",type:"log_clear",inputs:{"F":txt("data.csv")}}
]);
