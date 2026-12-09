/* ===== Dashboard IoT: đồng hồ, biểu đồ, giá trị, công tắc. Nguồn: thiết bị (tên=số), MQTT WebSocket, Firebase ===== */
const iot=$('iot');let IW=[],irun=false,iwid=0,IC={},IST={},UPD={},mq=null,poll=null,wpoll=null,tmr=[];
try{IC=JSON.parse(localStorage.getItem('datrobo_iot')||'{}')}catch(e){IC={}}
const ITYPES={gauge:{label:i18t('Đồng hồ'),w:240,h:180,min:0,max:100,unit:''},trend:{label:i18t('Biểu đồ'),w:380,h:230,min:0,max:100,unit:'',mode:'cov',iv:5,win:300},val:{label:i18t('Giá trị'),w:200,h:120,min:0,max:100,unit:''},sw:{label:i18t('Công tắc'),w:180,h:120,onv:'1',offv:'0'},btn:{label:i18t('Nút nhấn'),w:180,h:110,onv:'1',offv:'0'},
 rgb:{label:i18t('Đèn RGB'),w:220,h:150,fmt:'hex'},weather:{label:i18t('Thời tiết'),w:270,h:170,src:'api',lat:10.82,lon:106.63,unit:'°C'}};
const ITH={gauge:SV('<path d="M10 62A40 40 0 0 1 90 62" fill="none" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><path d="M10 62A40 40 0 0 1 58 24" fill="none" stroke="#22c55e" stroke-width="10" stroke-linecap="round"/>'),
 trend:SV('<polyline points="6,60 22,40 36,50 52,22 66,34 76,14" fill="none" stroke="#0ea5e9" stroke-width="5" stroke-linejoin="round"/>'),
 val:SV('<text x="40" y="52" font-size="34" text-anchor="middle" font-weight="700" fill="#0f172a">25</text>'),sw:THUMB.sw,btn:THUMB.btn,
 rgb:SV('<circle cx="32" cy="34" r="20" fill="#ef4444" fill-opacity=".8"/><circle cx="48" cy="34" r="20" fill="#22c55e" fill-opacity=".8"/><circle cx="40" cy="50" r="20" fill="#3b82f6" fill-opacity=".8"/>'),
 weather:SV('<circle cx="30" cy="28" r="12" fill="#f59e0b"/><path d="M24 60h38a11 11 0 0 0 0-22 16 16 0 0 0-30 4 9 9 0 0 0-8 18z" fill="#94a3b8"/>')};
const fbUrl=p=>(IC.fbUrl||'').replace(/\/$/,'')+'/'+p.replace(/^\//,'')+'.json'+(IC.fbAuth?'?auth='+encodeURIComponent(IC.fbAuth):'');
const SCOL=['#0ea5e9','#f97316','#22c55e','#a855f7','#ef4444','#14b8a6'];
const tser=w=>w.series&&w.series.length?w.series:[{key:w.key||'',label:'',color:w.color||SCOL[0]}];
const wkeys=w=>w.type==='trend'?tser(w).map(x=>x.key).filter(Boolean):w.type==='weather'?[w.key,w.key2].filter(Boolean):(w.key?[w.key]:[]);
function tpush(st,key,v,t,force){st.s=st.s||{};const a=st.s[key]||(st.s[key]={cur:null,h:[]});a.cur=v;const h=a.h;
 if(force||!h.length||h[h.length-1][1]!==v)h.push([t,v]);const lim=t-86400000;while(h.length>5000||(h.length&&h[0][0]<lim))h.shift()}
function iotIn(src,key,val){IW.forEach(w=>{if((w.src||'dev')!==src)return;const st=IST[w.id]||(IST[w.id]={v:null,h:[],x:{}}),n=parseFloat(val);
 if(w.type==='weather'){const f=key===w.key?'t':key===w.key2?'h':null;if(!f)return;st.x[f]=isNaN(n)?null:n;if(UPD[w.id])UPD[w.id]();return}
 if(w.type==='trend'){if(!tser(w).some(x=>x.key&&x.key===key)||isNaN(n))return;const t=Date.now();if((w.mode||'cov')==='cov')tpush(st,key,n,t);else{st.s=st.s||{};(st.s[key]||(st.s[key]={cur:null,h:[]})).cur=n}if(UPD[w.id])UPD[w.id]();return}
 if(w.key!==key)return;const str=w.type==='sw'||w.type==='rgb';st.v=str?String(val):(isNaN(n)?null:n);
 if(st.v!=null&&!str){st.h.push(st.v);if(st.h.length>60)st.h.shift()}if(UPD[w.id])UPD[w.id]()})}
const WMO=c=>c===0?i18t('Trời quang'):c<=3?i18t('Có mây'):c<=48?i18t('Sương mù'):c<=57?i18t('Mưa phùn'):c<=67?i18t('Mưa'):c<=77?i18t('Tuyết'):c<=82?i18t('Mưa rào'):i18t('Giông bão');
function wfetch(w){fetch('https://api.open-meteo.com/v1/forecast?latitude='+encodeURIComponent(w.lat)+'&longitude='+encodeURIComponent(w.lon)+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code')
 .then(r=>r.json()).then(j=>{const c=j.current,st=IST[w.id]||(IST[w.id]={v:null,h:[],x:{}});st.x={t:c.temperature_2m,h:c.relative_humidity_2m,w:c.wind_speed_10m,c:WMO(c.weather_code)};if(UPD[w.id])UPD[w.id]()})
 .catch(e=>log(i18t('[Thời tiết] ')+e.message+'\n'))}
const toHex=v=>{if(v==null)return '';v=String(v).trim();if(/^#[0-9a-f]{6}$/i.test(v))return v.toLowerCase();const m=v.match(/^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/);return m?'#'+[m[1],m[2],m[3]].map(x=>Math.min(255,+x).toString(16).padStart(2,'0')).join(''):''};
function iotOut(w,val){if(!w.key)return;const src=w.src||'dev';
 if(src==='dev')guard(()=>send(w.key+'='+val+'\n'))();
 else if(src==='mqtt'&&mq)mq.publish(w.key,String(val));
 else if(src==='fb')fetch(fbUrl(w.key),{method:'PUT',body:JSON.stringify(isNaN(val)?val:+val)}).catch(e=>log('[Firebase] '+e.message+'\n'))}
function iotStop(){tmr.forEach(clearInterval);tmr=[];clearInterval(poll);poll=null;clearInterval(wpoll);wpoll=null;if(mq){try{mq.end(true)}catch(e){dwarn(e)}mq=null}}
async function iotStart(){iotStop();
 IW.filter(w=>w.type==='trend'&&(w.mode||'cov')==='interval').forEach(w=>tmr.push(setInterval(()=>{const st=IST[w.id];if(!st||!st.s)return;const t=Date.now();Object.keys(st.s).forEach(k=>{if(st.s[k].cur!=null)tpush(st,k,st.s[k].cur,t,true)});if(UPD[w.id])UPD[w.id]()},Math.max(1,w.iv||5)*1000)));
 tmr.push(setInterval(()=>IW.forEach(w=>{if(w.type==='trend'&&UPD[w.id])UPD[w.id]()}),1000));
const wa=IW.filter(w=>w.type==='weather'&&w.src==='api');if(wa.length){wa.forEach(wfetch);wpoll=setInterval(()=>wa.forEach(wfetch),600000)}
 const mt=IW.filter(w=>w.src==='mqtt'&&wkeys(w).length),fb=IW.filter(w=>w.src==='fb'&&wkeys(w).length);
 if(mt.length){try{
  if(!window.mqtt)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='./vendor/mqtt/mqtt.min.js';s.onload=ok;const __e=()=>{if(!s.__cdn){s.__cdn=1;s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js'}else no(new Error(i18t('Không tải được thư viện MQTT')))};s.onerror=__e;document.head.appendChild(s)});
  if(!IC.mqttUrl)throw new Error(i18t('Chưa nhập địa chỉ MQTT WebSocket (⚙ → Cấu hình IoT)'));
  mq=mqtt.connect(IC.mqttUrl,{username:IC.mqttUser||undefined,password:IC.mqttPass||undefined});
  mq.on('connect',()=>{$('st').textContent=i18t('MQTT đã kết nối');mt.forEach(w=>wkeys(w).forEach(k=>mq.subscribe(k)))});
  mq.on('message',(t,m)=>iotIn('mqtt',t,m.toString()));mq.on('error',e=>log('[MQTT] '+e.message+'\n'))}catch(e){log(i18t('[Lỗi] ')+e.message+'\n')}}
 if(fb.length){if(!IC.fbUrl){log(i18t('[Lỗi] Chưa nhập Firebase URL (⚙ → Cấu hình IoT)\n'))}
  else{const tick=()=>fb.forEach(w=>wkeys(w).forEach(k=>fetch(fbUrl(k)).then(r=>r.json()).then(v=>{if(v!==null)iotIn('fb',k,v)}).catch(e=>log('[Firebase] '+e.message+'\n'))));tick();poll=setInterval(tick,2000)}}}
const fld=(t,el)=>{const l=document.createElement('label');l.style.cssText='display:block;margin-bottom:8px;font-size:13px';l.append(t,el);return l};
const mkIn=(v,ph)=>{const i=document.createElement('input');i.className='fi';i.value=v==null?'':v;i.placeholder=ph||'';return i};
function serEd(w){const box=document.createElement('div'),ss=tser(w).map(x=>({...x}));
 const draw=()=>{box.innerHTML='';ss.forEach((q,i)=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;margin-bottom:6px;align-items:center';
  const k=mkIn(q.key,i18t('Khoá / chủ đề / đường dẫn')),n=mkIn(q.label,i18t('Tên hiển thị')),c=document.createElement('input');c.type='color';c.value=q.color||SCOL[i%SCOL.length];
  k.style.marginBottom=n.style.marginBottom='0';k.oninput=()=>q.key=k.value.trim();n.oninput=()=>q.label=n.value;c.oninput=()=>q.color=c.value;
  const x=document.createElement('button');x.textContent='✕';x.style.cssText='background:#fee2e2;color:#b91c1c;border-radius:6px;padding:6px 10px;flex:none';x.onclick=()=>{ss.splice(i,1);draw()};
  r.append(k,n,c,x);box.appendChild(r)});
  const a=document.createElement('button');a.textContent=i18t('+ Thêm biến');a.style.cssText='background:#e2e8f0;border-radius:6px;padding:6px 12px';a.onclick=()=>{if(ss.length<6){ss.push({key:'',label:'',color:SCOL[ss.length%SCOL.length]});draw()}};box.appendChild(a)};
 draw();return{el:box,get:()=>ss.filter(q=>q.key)}}
function iotCfgW(w){const d=document.createElement('div'),sel=(o,v)=>{const x=document.createElement('select');x.className='fi';o.forEach(([k,t])=>{const e=document.createElement('option');e.value=k;e.textContent=t;x.appendChild(e)});x.value=v;return x};
 const wt=w.type==='weather',two=w.type==='sw'||w.type==='btn';
 const srcs=[['dev',i18t('Thiết bị (USB/Bluetooth): dòng tên=giá trị')],['mqtt','MQTT (WebSocket)'],['fb','Firebase Realtime Database']];if(wt)srcs.unshift(['api',i18t('API thời tiết (Open-Meteo, không cần khoá)')]);
 const src=sel(srcs,w.src||'dev'),key=mkIn(w.key,''),key2=mkIn(w.key2,''),mn=mkIn(w.min),mx=mkIn(w.max),un=mkIn(w.unit,i18t('Ví dụ: °C')),on=mkIn(w.onv),off=mkIn(w.offv),lat=mkIn(w.lat),lon=mkIn(w.lon),
  fmt=sel([['hex',i18t('Mã màu #rrggbb')],['rgb',i18t('Ba số r,g,b (0-255)')]],w.fmt||'hex');
 const col=document.createElement('input');col.type='color';col.value=w.color||'#0ea5e9';const cc=document.createElement('input');cc.type='checkbox';cc.checked=!!w.color;
 const lc=document.createElement('label');lc.style.cssText='display:block;margin-bottom:8px;font-size:13px';lc.append(cc,i18t(' Màu tuỳ chỉnh '),col);
 const mode=sel([['cov',i18t('Khi giá trị thay đổi (COV)')],['interval',i18t('Theo chu kỳ (interval)')]],w.mode||'cov'),iv=mkIn(w.iv||5),
  winS=sel([[60,i18t('1 phút')],[300,i18t('5 phút')],[900,i18t('15 phút')],[3600,i18t('1 giờ')],[21600,i18t('6 giờ')],[86400,i18t('24 giờ')]],w.win||300);
 const col2=document.createElement('input');col2.type='color';col2.value=w.color2||'#f59e0b';
 const lc2=document.createElement('label');lc2.style.cssText='display:block;margin-bottom:8px;font-size:13px';lc2.append(i18t('Màu khi đang nhấn '),col2);
 let se=null;
 d.append(fld(i18t('Nguồn dữ liệu'),src));
 if(wt)d.append(fld(i18t('Vĩ độ (nguồn API)'),lat),fld(i18t('Kinh độ (nguồn API)'),lon),fld(i18t('Khoá nhiệt độ (nguồn thiết bị/MQTT/Firebase)'),key),fld(i18t('Khoá độ ẩm'),key2),fld(i18t('Đơn vị nhiệt độ'),un));
 else if(w.type==='trend'){se=serEd(w);const L=document.createElement('div');L.style.cssText='font-size:13px;margin-bottom:8px';L.append(i18t('Các biến vẽ trên biểu đồ (tối đa 6):'),se.el);
  d.append(L,fld(i18t('Cách lấy dữ liệu'),mode),fld(i18t('Chu kỳ lấy mẫu, giây (chỉ dùng cho kiểu theo chu kỳ)'),iv),fld(i18t('Khoảng thời gian hiển thị'),winS))}
 else d.append(fld(i18t('Khoá / chủ đề / đường dẫn'),key));
 if(two)d.append(fld(w.type==='btn'?i18t('Giá trị khi bấm'):i18t('Giá trị khi bật'),on),fld(w.type==='btn'?i18t('Giá trị khi nhả'):i18t('Giá trị khi tắt'),off));
 else if(w.type==='rgb')d.append(fld(i18t('Định dạng gửi đi'),fmt));
 else if(!wt)d.append(fld(i18t('Nhỏ nhất (đặt bằng lớn nhất để biểu đồ tự co giãn)'),mn),fld(i18t('Lớn nhất'),mx),fld(i18t('Đơn vị'),un));
 if(w.type!=='rgb'&&w.type!=='trend')d.append(lc);
 if(w.type==='btn')d.append(lc2);
 modal(i18t('Tuỳ chỉnh: ')+w.label,d,()=>{w.src=src.value;w.key=key.value.trim();w.key2=key2.value.trim();
  if(wt){w.lat=lat.value;w.lon=lon.value;w.unit=un.value||'°C'}else if(two){w.onv=on.value;w.offv=off.value}else if(w.type==='rgb')w.fmt=fmt.value;
  else{w.min=+mn.value||0;w.max=mx.value===''?100:+mx.value;w.unit=un.value}
  if(w.type==='trend'){w.series=se.get();w.key=(w.series[0]||{}).key||'';w.mode=mode.value;w.iv=Math.max(1,+iv.value||5);w.win=+winS.value}
  if(w.type==='btn')w.color2=col2.value;
  if(w.type!=='rgb'&&w.type!=='trend')w.color=cc.checked?col.value:'';delete IST[w.id];renderIot();if(irun)iotStart()},i18t('Lưu'))}
function openIotCfg(){const d=document.createElement('div');
 const ins=[['mqttUrl','MQTT WebSocket URL','wss://broker.hivemq.com:8884/mqtt'],['mqttUser',i18t('MQTT tài khoản (nếu có)'),''],['mqttPass',i18t('MQTT mật khẩu (nếu có)'),''],['fbUrl','Firebase Database URL','https://ten-du-an-default-rtdb.firebaseio.com'],['fbAuth',i18t('Firebase token / khoá bí mật (nếu có)'),'']]
  .map(([k,l,ph])=>{const i=mkIn(IC[k],ph);if(k==='mqttPass'||k==='fbAuth')i.type='password';d.appendChild(fld(l,i));return[k,i]});
 const n=document.createElement('p');n.style.cssText='font-size:12px;color:#64748b;margin:0';n.textContent=i18t('Thông tin này chỉ lưu trên trình duyệt của bạn, không nằm trong file dự án.');d.appendChild(n);
 modal(i18t('Cấu hình IoT'),d,()=>{ins.forEach(([k,i])=>IC[k]=i.value.trim());try{localStorage.setItem('datrobo_iot',JSON.stringify(IC))}catch(e){dwarn(e)}},i18t('Lưu'))}
function renderIot(){iot.querySelectorAll('.w').forEach(x=>x.remove());iot.classList.toggle('edit',!irun);$('iadd').style.display=irun?'none':'block';UPD={};
 IW.forEach(w=>{const e=document.createElement('div');e.className='w';Object.assign(e.style,{left:w.x+'px',top:w.y+'px',width:w.w+'px',height:w.h+'px',resize:irun?'none':'both'});
  const lab=document.createElement('small');lab.textContent=w.label;e.appendChild(lab);
  const st=IST[w.id]||(IST[w.id]={v:null,h:[],x:{}}),fr=v=>Math.max(0,Math.min(1,(v-w.min)/((w.max-w.min)||1))),txt=v=>v==null?'--':(Math.round(v*100)/100)+(w.unit?' '+w.unit:'');
  const box=h=>{const d=document.createElement('div');d.style.cssText='flex:1;width:100%;min-height:0;position:relative';d.innerHTML=h;e.appendChild(d);return d};
  if(w.type==='val'){const b=document.createElement('b');b.style.fontSize='34px';if(w.color)b.style.color=w.color;e.appendChild(b);UPD[w.id]=()=>b.textContent=txt(st.v)}
  if(w.type==='gauge'){const d=box('<svg viewBox="0 0 100 70" style="width:100%;height:100%"><path d="M10 62A40 40 0 0 1 90 62" fill="none" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><path class="g" d="M10 62A40 40 0 0 1 90 62" fill="none" stroke="#22c55e" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 126"/><text x="50" y="58" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a"></text></svg>');
   const a=d.querySelector('.g'),t=d.querySelector('text');UPD[w.id]=()=>{const f=st.v==null?0:fr(st.v);a.setAttribute('stroke-dasharray',(f*125.66)+' 126');a.setAttribute('stroke',w.color||'hsl('+(120*(1-f))+',70%,45%)');t.textContent=txt(st.v)}}
  if(w.type==='trend'){const d=document.createElement('div');d.style.cssText='flex:1;width:100%;min-height:0;display:flex;flex-direction:column;gap:3px';
   d.innerHTML=i18t('<div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start;font-size:12px"><div class="lg" style="display:flex;flex-wrap:wrap;gap:2px 10px"></div><select class="wn" style="font-size:12px;flex:none"></select></div><div style="position:relative;flex:1;min-height:0"><svg class="cv" viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:100%;background:#f8fafc;border-radius:6px"></svg><span class="ym" style="position:absolute;left:4px;top:1px;font-size:10px;color:#64748b"></span><span class="yn" style="position:absolute;left:4px;bottom:1px;font-size:10px;color:#64748b"></span><span class="t0" style="position:absolute;left:40px;bottom:1px;font-size:10px;color:#64748b"></span><span style="position:absolute;right:4px;bottom:1px;font-size:10px;color:#64748b">bây giờ</span></div>');
   e.appendChild(d);const lg=d.querySelector('.lg'),wn=d.querySelector('.wn'),cv=d.querySelector('.cv'),ym=d.querySelector('.ym'),yn=d.querySelector('.yn'),t0e=d.querySelector('.t0');
   [[60,i18t('1 phút')],[300,i18t('5 phút')],[900,i18t('15 phút')],[3600,i18t('1 giờ')],[21600,i18t('6 giờ')],[86400,i18t('24 giờ')]].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;wn.appendChild(o)});wn.value=w.win||300;
   const rd=v=>Math.round(v*100)/100;
   const draw=()=>{const now=Date.now(),win=(w.win||300)*1000,ts=now-win,ss=tser(w),S=st.s||{},step=(w.mode||'cov')==='cov';
    const pts=ss.map(q=>{const h=(S[q.key]||{h:[]}).h;let i=h.findIndex(x=>x[0]>=ts);if(i<0)i=h.length;const o=[];if(i>0)o.push([ts,h[i-1][1]]);for(let k=i;k<h.length;k++)o.push(h[k]);if(o.length&&step)o.push([now,o[o.length-1][1]]);return o});
    let lo=w.min,hi=w.max;if(lo===hi){const all=[].concat(...pts).map(x=>x[1]);if(all.length){lo=Math.min(...all);hi=Math.max(...all);if(lo===hi){lo-=1;hi+=1}}else{lo=0;hi=1}}
    cv.innerHTML=pts.map((o,si)=>{if(!o.length)return '';const c=ss[si].color||SCOL[si%SCOL.length];let py=0;const q=[];
     o.forEach((x,k)=>{const X=((x[0]-ts)/win*100).toFixed(2),Y=(38-(Math.max(lo,Math.min(hi,x[1]))-lo)/((hi-lo)||1)*36).toFixed(2);if(step&&k>0)q.push(X+','+py);q.push(X+','+Y);py=Y});
     return '<polyline points="'+q.join(' ')+'" fill="none" stroke="'+safeColor(c)+'" stroke-width="1.6" vector-effect="non-scaling-stroke"/>'}).join('');
    lg.innerHTML='';ss.forEach((q,si)=>{const a=S[q.key],sp=document.createElement('span');sp.style.color=q.color||SCOL[si%SCOL.length];sp.textContent='● '+(q.label||q.key||'?')+': '+(a&&a.cur!=null?rd(a.cur):'--')+(w.unit&&ss.length===1?' '+w.unit:'');lg.appendChild(sp)});
    ym.textContent=rd(hi);yn.textContent=rd(lo);t0e.textContent=new Date(ts).toLocaleTimeString(LOC)};
   wn.onchange=()=>{w.win=+wn.value;draw()};UPD[w.id]=draw}
  if(w.type==='sw'){const s=document.createElement('div');s.className='sw';s.innerHTML='<i></i>';e.appendChild(s);
   s.onclick=()=>{if(!irun)return;const on=!s.classList.contains('on');s.classList.toggle('on',on);iotOut(w,on?w.onv:w.offv)};UPD[w.id]=()=>s.classList.toggle('on',String(st.v)===String(w.onv))}
  if(w.type==='btn'){lab.remove();const b=document.createElement('button');b.className='btn';b.textContent=w.label;if(w.color)b.style.background=w.color;e.appendChild(b);let dn=0;const pr=on=>{b.style.background=on?(w.color2||'#f59e0b'):(w.color||'');b.style.borderColor=on?'#fde68a':''};
   b.onpointerdown=()=>{if(!irun)return;dn=1;pr(1);iotOut(w,w.onv)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(dn){dn=0;pr(0);iotOut(w,w.offv)}}}
  if(w.type==='rgb'){const c=document.createElement('input');c.type='color';c.style.cssText='width:80%;flex:1;min-height:0;border:0;padding:0;background:none;cursor:pointer';c.value=toHex(st.v)||'#ff8800';e.appendChild(c);let t=0;
   const send=()=>{if(!irun)return;const o=c.value;iotOut(w,w.fmt==='rgb'?[1,3,5].map(i=>parseInt(o.slice(i,i+2),16)).join(','):o)};
   c.oninput=()=>{if(Date.now()-t>100){t=Date.now();send()}};c.onchange=send;UPD[w.id]=()=>{const h=toHex(st.v);if(h)c.value=h}}
  if(w.type==='weather'){const d=box('<div style="display:flex;align-items:center;justify-content:space-around;height:100%"><div style="text-align:center"><b class="t" style="font-size:34px">--</b><div class="c" style="font-size:12px;color:#475569"></div></div><div style="font-size:13px;line-height:1.7"><div class="h"></div><div class="wd"></div></div></div>');
   const t=d.querySelector('.t'),c=d.querySelector('.c'),h=d.querySelector('.h'),wd=d.querySelector('.wd');if(w.color)t.style.color=w.color;
   UPD[w.id]=()=>{const x=st.x;t.textContent=x.t==null?'--':Math.round(x.t*10)/10+(w.unit||'°C');c.textContent=x.c||'';h.textContent=i18t('Độ ẩm: ')+(x.h==null?'--':Math.round(x.h)+'%');wd.textContent=x.w==null?'':i18t('Gió: ')+Math.round(x.w)+' km/h'};
   if(w.src==='api'&&st.x.t==null)wfetch(w)}
  e.onpointerdown=ev=>{if(irun||(ev.offsetX>e.clientWidth-20&&ev.offsetY>e.clientHeight-20))return;const ox=ev.clientX-w.x,oy=ev.clientY-w.y;e.setPointerCapture(ev.pointerId);
   e.onpointermove=m=>{w.x=Math.round(Math.max(0,m.clientX-ox)/20)*20;w.y=Math.round(Math.max(0,m.clientY-oy)/20)*20;e.style.left=w.x+'px';e.style.top=w.y+'px'};e.onpointerup=()=>{e.onpointermove=null;saveAuto()}};
  new ResizeObserver(()=>{if(irun||!e.clientWidth)return;w.w=e.offsetWidth;w.h=e.offsetHeight}).observe(e);
  const mn=ev=>{ev.preventDefault();if(irun)return;showMenu([[i18t('Nguồn dữ liệu...'),()=>iotCfgW(w)],[i18t('Đổi tên'),()=>askName(i18t('Đổi tên widget'),w.label,v=>{w.label=v;renderIot()})],[i18t('Xoá'),()=>{IW=IW.filter(x=>x!==w);renderIot()},'del']],ev.clientX,ev.clientY)};
  e.oncontextmenu=mn;e.ondblclick=mn;iot.appendChild(e);if(UPD[w.id])UPD[w.id]()});saveAuto()}
$('iPlay').onclick=()=>{irun=!irun;$('iPlay').textContent=irun?'■':'▶';$('iPlay').classList.toggle('on',irun);renderIot();irun?iotStart():iotStop()};
$('iadd').onclick=()=>{const p=$('ipick');p.innerHTML='';Object.keys(ITYPES).forEach(t=>{const b=document.createElement('button');b.title=ITYPES[t].label;b.innerHTML=ITH[t];
 b.onclick=()=>{p.style.display='none';IW.push({id:'i'+(++iwid),type:t,src:'dev',key:'',...ITYPES[t],x:100+IW.length*20,y:80+IW.length*20});renderIot()};p.appendChild(b)});p.style.display='grid'};
addEventListener('pointerdown',e=>{if(!$('ipick').contains(e.target)&&e.target!==$('iadd'))$('ipick').style.display='none'},true);
/* ===== Nhân vật "hiện thông tin": kéo thả, ẩn/hiện, nói chữ nhận từ thiết bị ===== */
const MAS={x:null,y:60,on:true},mas=$('mas'),bub=$('bub');let bubT;
function masPlace(){const B=$('blk');if(MAS.x==null)MAS.x=Math.max(10,B.clientWidth-150);
 MAS.x=Math.max(0,Math.min(B.clientWidth-84,MAS.x));MAS.y=Math.max(0,Math.min(B.clientHeight-92,MAS.y));
 mas.style.left=MAS.x+'px';mas.style.top=MAS.y+'px';mas.classList.toggle('r',MAS.x<270)}
function masShow(){mas.classList.toggle('show',MAS.on);$('masT').classList.toggle('off',!MAS.on);if(!MAS.on)bub.classList.remove('on');masPlace()}
function say(t){if(!MAS.on)return;bub.textContent=t;bub.classList.add('on');mas.classList.add('talk');masPlace();clearTimeout(bubT);
 bubT=setTimeout(()=>{bub.classList.remove('on');mas.classList.remove('talk')},8000)}
$('masT').onclick=()=>{MAS.on=!MAS.on;masShow()};
mas.onpointerdown=ev=>{ev.preventDefault();mas.setPointerCapture(ev.pointerId);const ox=ev.clientX-MAS.x,oy=ev.clientY-MAS.y;mas.style.cursor='grabbing';
 mas.onpointermove=m=>{MAS.x=m.clientX-ox;MAS.y=m.clientY-oy;masPlace()};mas.onpointerup=()=>{mas.onpointermove=null;mas.style.cursor=''}};
addEventListener('resize',masPlace);$('name').addEventListener('input',saveAuto);

