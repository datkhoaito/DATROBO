/* ===== Trình soạn Python: số dòng + tô màu cú pháp (textarea trong suốt đặt trên lớp tô màu) ===== */
const PY=$('py'),vd=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
const RX=/(#.*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b(True|False|None|print|len|range|int|str|float|abs|min|max|bool|self)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)(?=\()/g;
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const safeColor=c=>{c=String(c==null?'':c).trim();return /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,20}|(rgb|hsl)a?\([0-9.,%\s]+\))$/.test(c)?c:'#2563eb'};
function hl(){const v=PY.value;let o='',i=0,m;RX.lastIndex=0;
 while((m=RX.exec(v))){o+=esc(v.slice(i,m.index));const t=esc(m[0]);
  o+=m[1]?`<i style="color:#94a3b8;font-style:italic">${t}</i>`:m[2]?`<i style="color:#16a34a">${t}</i>`:m[3]?`<i style="color:#7c3aed;font-weight:600">${t}</i>`:m[4]?`<i style="color:#0891b2">${t}</i>`:m[5]?`<i style="color:#d97706">${t}</i>`:`<i style="color:#2563eb">${t}</i>`;i=m.index+m[0].length}
 $('pyh').innerHTML=o+esc(v.slice(i))+'\n';$('pyn').textContent=Array.from({length:v.split('\n').length},(_,k)=>k+1).join('\n')}
Object.defineProperty(PY,'value',{get(){return vd.get.call(this)},set(v){vd.set.call(this,v);hl()}});   /* mọi lần gán mã đều tự tô màu lại */
PY.oninput=()=>{hl();saveAuto()};PY.onscroll=()=>{$('pyh').scrollTop=PY.scrollTop;$('pyh').scrollLeft=PY.scrollLeft;$('pyn').scrollTop=PY.scrollTop};
PY.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();PY.setRangeText('  ',PY.selectionStart,PY.selectionEnd,'end');hl()}};
