/* ---------- Voice: VAD + MFCC + DTW (offline, tự hiệu chỉnh ngưỡng) ---------- */
/*VOICE_ENGINE_START*/
const AIV={SR:16000,HOP:160,WIN:400,NFFT:512,NMEL:26,NCEP:12,DIM:25,METHOD:'mfcc-dtw-v2'};
let aivT=null;
function aivInit(){
 if(aivT)return aivT;
 const {NFFT,NMEL,NCEP,WIN}=AIV;
 const hamming=new Float64Array(WIN);for(let i=0;i<WIN;i++)hamming[i]=.54-.46*Math.cos(2*Math.PI*i/(WIN-1));
 const rev=new Uint16Array(NFFT),bits=Math.log2(NFFT);
 for(let i=0;i<NFFT;i++){let r=0,x=i;for(let b=0;b<bits;b++){r=(r<<1)|(x&1);x>>=1}rev[i]=r}
 const cos=new Float64Array(NFFT/2),sin=new Float64Array(NFFT/2);
 for(let i=0;i<NFFT/2;i++){cos[i]=Math.cos(2*Math.PI*i/NFFT);sin[i]=-Math.sin(2*Math.PI*i/NFFT)}
 const mel=f=>2595*Math.log10(1+f/700),imel=m=>700*(Math.pow(10,m/2595)-1);
 const lo=mel(80),hi=mel(7600),bin=[];
 for(let i=0;i<NMEL+2;i++)bin.push(imel(lo+(hi-lo)*i/(NMEL+1))*NFFT/AIV.SR);
 const fb=[];
 for(let m=0;m<NMEL;m++){const w=new Float64Array(NFFT/2+1),a=bin[m],b=bin[m+1],c=bin[m+2];
  for(let k=0;k<=NFFT/2;k++){if(k>a&&k<=b)w[k]=(k-a)/(b-a);else if(k>b&&k<c)w[k]=(c-k)/(c-b)}fb.push(w)}
 const dct=[];
 for(let i=1;i<=NCEP;i++){const row=new Float64Array(NMEL);for(let j=0;j<NMEL;j++)row[j]=Math.cos(Math.PI*i*(j+.5)/NMEL);dct.push(row)}
 aivT={hamming,rev,cos,sin,fb,dct,re:new Float64Array(NFFT),im:new Float64Array(NFFT)};
 return aivT}
function aivFFT(re,im){
 const T=aivT,N=AIV.NFFT,rev=T.rev;
 for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let size=2;size<=N;size<<=1){const half=size>>1,step=N/size;
  for(let i=0;i<N;i+=size)for(let j=0,k=0;j<half;j++,k+=step){
   const wr=T.cos[k],wi=T.sin[k],a=i+j,b=a+half,tr=re[b]*wr-im[b]*wi,ti=re[b]*wi+im[b]*wr;
   re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}}
/* PCM 16 kHz -> {f: Float32Array phẳng (n khung x 25 chiều), n}. 12 MFCC (CMVN) + 12 delta + 1 năng lượng tương đối */
function aivMfcc(pcm){
 const T=aivInit(),{WIN,HOP,NFFT,NMEL,NCEP,DIM}=AIV,nf=Math.floor((pcm.length-WIN)/HOP)+1;
 if(!(nf>=8))return null;
 const x=new Float32Array(pcm.length);x[0]=pcm[0];for(let i=1;i<pcm.length;i++)x[i]=pcm[i]-.97*pcm[i-1];
 const cep=new Float64Array(nf*NCEP),en=new Float64Array(nf),mel=new Float64Array(NMEL),pw=new Float64Array(NFFT/2+1);
 let emax=-1e9;
 for(let f=0;f<nf;f++){
  T.re.fill(0);T.im.fill(0);const o=f*HOP;let e=0;
  for(let i=0;i<WIN;i++){const v=x[o+i]*T.hamming[i];T.re[i]=v;e+=v*v}
  en[f]=Math.log(e+1e-7);if(en[f]>emax)emax=en[f];
  aivFFT(T.re,T.im);
  for(let k=0;k<=NFFT/2;k++)pw[k]=T.re[k]*T.re[k]+T.im[k]*T.im[k];
  for(let m=0;m<NMEL;m++){let s=0;const w=T.fb[m];for(let k=0;k<=NFFT/2;k++)s+=w[k]*pw[k];mel[m]=Math.log(s+1e-7)}
  for(let i=0;i<NCEP;i++){let s=0;const r=T.dct[i];for(let j=0;j<NMEL;j++)s+=r[j]*mel[j];cep[f*NCEP+i]=s}
 }
 for(let i=0;i<NCEP;i++){
  let mu=0;for(let f=0;f<nf;f++)mu+=cep[f*NCEP+i];mu/=nf;
  let v=0;for(let f=0;f<nf;f++){const d=cep[f*NCEP+i]-mu;v+=d*d}
  const sd=Math.max(Math.sqrt(v/nf),.4);
  for(let f=0;f<nf;f++)cep[f*NCEP+i]=(cep[f*NCEP+i]-mu)/sd}
 const out=new Float32Array(nf*DIM);
 for(let f=0;f<nf;f++){
  for(let i=0;i<NCEP;i++){
   out[f*DIM+i]=cep[f*NCEP+i];
   let d=0;for(let t=1;t<=2;t++){const a=Math.min(nf-1,f+t),b=Math.max(0,f-t);d+=t*(cep[a*NCEP+i]-cep[b*NCEP+i])}
   out[f*DIM+NCEP+i]=d/10*2}
  out[f*DIM+2*NCEP]=Math.max(-2,(en[f]-emax)/5)}
 return{f:out,n:nf}}
/* DTW có dải Sakoe-Chiba, chuẩn hoá theo độ dài đường đi (na+nb) */
function aivDtw(A,na,B,nb){
 const D=AIV.DIM,w=Math.max(Math.abs(na-nb),Math.ceil(.3*Math.max(na,nb)))+1,INF=1e30;
 let prev=new Float64Array(nb+1).fill(INF),cur=new Float64Array(nb+1);prev[0]=0;
 for(let i=1;i<=na;i++){
  cur.fill(INF);const jlo=Math.max(1,i-w),jhi=Math.min(nb,i+w),ao=(i-1)*D;
  for(let j=jlo;j<=jhi;j++){
   const bo=(j-1)*D;let s=0;for(let k=0;k<D;k++){const d=A[ao+k]-B[bo+k];s+=d*d}
   const d=Math.sqrt(s),v=Math.min(prev[j-1]+2*d,prev[j]+d,cur[j-1]+d);cur[j]=v}
  const t=prev;prev=cur;cur=t}
 return prev[nb]/(na+nb)}
/* Khoảng cách tới một lớp = trung bình 2 mẫu gần nhất */
function aivDistTo(q,tpls,skip){
 const ds=[];for(let i=0;i<tpls.length;i++){if(i===skip)continue;ds.push(aivDtw(q.f,q.n,tpls[i].f,tpls[i].n))}
 ds.sort((a,b)=>a-b);const k=Math.min(2,ds.length);let s=0;for(let i=0;i<k;i++)s+=ds[i];return k?s/k:Infinity}
/* Training: items=[{id,name,language,bg,feats:[{f,n}]}] -> model; ngưỡng từng lớp tự hiệu chỉnh bằng leave-one-out */
function aivBuild(items){
 const cls=items.map(it=>({...it})),intra=cls.map(()=>[]),inter=cls.map(()=>[]);let right=0,total=0;const conf={};
 cls.forEach((c,ci)=>{if(c.feats.length<2)return;c.feats.forEach((q,qi)=>{
  const own=aivDistTo(q,c.feats,qi);intra[ci].push(own);let best={d:own,id:c.id};
  cls.forEach((o,oi)=>{if(oi===ci)return;const d=aivDistTo(q,o.feats,-1);inter[ci].push(d);if(d<best.d)best={d,id:o.id}});
  total++;if(best.id===c.id)right++;else{const k=c.name+' → '+(cls.find(z=>z.id===best.id)||{}).name;conf[k]=(conf[k]||0)+1}})});
 const pool=[];cls.forEach((c,ci)=>{if(!c.bg)intra[ci].forEach(v=>{if(isFinite(v))pool.push(v)})});
 const poolMean=pool.length?pool.reduce((a,b)=>a+b,0)/pool.length:5;
 cls.forEach((c,ci)=>{
  const a=intra[ci].filter(isFinite);let thr;
  if(a.length){const mu=a.reduce((x,y)=>x+y,0)/a.length,sd=Math.sqrt(a.reduce((x,y)=>x+(y-mu)*(y-mu),0)/a.length),mx=Math.max(...a);
   thr=Math.max(mu+2.5*sd,1.4*mx,1.25*poolMean);
   const ib=inter[ci].filter(isFinite).sort((x,y)=>x-y);
   if(ib.length){const q25=ib[Math.floor(ib.length*.25)];thr=Math.max(Math.min(thr,.92*q25),1.1*mx)}}
  else thr=1.25*poolMean;
  if(!isFinite(thr)||thr<=0)thr=1.3*poolMean;c.thr=thr});
 return{id:'voice',type:'voice',name:'Fixed Voice Commands',updated:Date.now(),method:AIV.METHOD,dim:AIV.DIM,
  classes:cls.map(c=>({id:c.id,name:c.name,language:c.language,bg:!!c.bg,thr:c.thr,samples:c.feats.map(q=>q.f)})),
  stats:{loo:total?right/total:null,total,confusions:conf}}}
const aivCache=new WeakMap();
function aivTpl(model){let t=aivCache.get(model);if(!t){t=model.classes.map(c=>({id:c.id,name:c.name,bg:!!c.bg||c.id==='voice_background',thr:c.thr,
 tpls:c.samples.map(s=>{const f=s instanceof Float32Array?s:Float32Array.from(s);return{f,n:f.length/AIV.DIM}})}));aivCache.set(model,t)}return t}
function aivMult(sens){return 1-(sens-.82)*1.5}
function aivDecide(model,q,mult){
 const rows=aivTpl(model).map(c=>({id:c.id,name:c.name,bg:c.bg,d:aivDistTo(q,c.tpls,-1),thr:c.thr*mult})).sort((a,b)=>a.d-b.d);
 const b=rows[0],s=rows[1]||null,res={best:b,second:s,rows};
 if(b.bg)return{...res,ok:false,reason:'background'};
 if(b.d>b.thr)return{...res,ok:false,reason:'far'};
 if(s&&b.d/s.d>.96)return{...res,ok:false,reason:'ambiguous'};
 return{...res,ok:true,conf:Math.max(0,Math.min(1,1-.5*b.d/b.thr))}}
/* Lấy mẫu về 16 kHz, lọc trung bình khi hạ tần số để giảm aliasing */
function aivResampler(rate){const r=rate/AIV.SR;let sum=0,w=0;
 return{push(inp,out){for(let i=0;i<inp.length;i++){const x=inp[i];let left=1;
  while(w+left>=r-1e-9){const take=r-w;sum+=x*take;out.push(sum/r);sum=0;w=0;left-=take;if(left<=1e-9){left=0;break}}
  sum+=x*left;w+=left}}}}
function aivResampleAll(data,rate){const rs=aivResampler(rate),out=[];rs.push(data,out);return Float32Array.from(out)}
function aivWavEncode(pcm){const n=pcm.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),W=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVE');W(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,AIV.SR,true);v.setUint32(28,AIV.SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,pcm[i]))*32767),true);return b}
function aivWavDecode(ab){if(ab.byteLength<44)return null;const v=new DataView(ab);if(v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645)return null;
 let p=12,rate=0,ch=1,bits=0,fmt=0;
 while(p+8<=ab.byteLength){const id=v.getUint32(p),sz=v.getUint32(p+4,true);
  if(id===0x666d7420){fmt=v.getUint16(p+8,true);ch=v.getUint16(p+10,true);rate=v.getUint32(p+12,true);bits=v.getUint16(p+22,true)}
  else if(id===0x64617461){if(fmt!==1||bits!==16)return null;const n=Math.floor(Math.min(sz,ab.byteLength-p-8)/2/ch),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=v.getInt16(p+8+i*2*ch,true)/32768;return{pcm:o,rate}}
  p+=8+sz+(sz&1)}
 return null}
/* VAD theo dòng: tự học nền ồn, trả về từng câu nói hoàn chỉnh (có pre-roll) */
function aivVad(floor0){
 const HOP=AIV.HOP,PRE=20,HANG=32,MAXH=230,STARTN=4,MINH=14,out=[];
 const st={floor:floor0||0,calib:[],speech:false,run:0,sil:0,pre:[],seg:[]};
 const cur=new Float32Array(HOP);let n=0;
 const thr=()=>({on:Math.max(st.floor*3,.004),off:Math.max(st.floor*1.8,.0025)});
 function finalize(forced){
  const off=thr().off,seg=st.seg;st.speech=false;st.seg=[];st.sil=0;st.run=0;st.pre=[];
  let first=0,last=seg.length-1;
  while(first<seg.length&&seg[first].e<=off)first++;
  if(first>=seg.length)return;
  while(last>first&&seg[last].e<=off)last--;
  if(forced){const es=seg.map(x=>x.e).sort((a,b)=>a-b);st.floor=Math.max(st.floor,.5*es[es.length>>1])}
  let act=0,ss=0,sn=0;for(let i=first;i<=last;i++)if(seg[i].e>off){act++;ss+=seg[i].e*seg[i].e;sn++}
  if(act<MINH)return;
  const end=Math.min(seg.length,last+1+8),beg=Math.max(0,first-10),pcm=new Float32Array((end-beg)*HOP);
  let peak=0;for(let i=beg;i<end;i++){pcm.set(seg[i].h,(i-beg)*HOP)}
  for(let i=0;i<pcm.length;i++){const a=Math.abs(pcm[i]);if(a>peak)peak=a}
  out.push({pcm,act,rms:Math.sqrt(ss/sn),peak,dur:pcm.length/AIV.SR})}
 function hop(h){
  let s=0;for(let i=0;i<HOP;i++)s+=h[i]*h[i];const e=Math.sqrt(s/HOP),o={h,e};
  if(!st.floor){st.calib.push(e);st.pre.push(o);if(st.pre.length>PRE)st.pre.shift();
   if(st.calib.length>=25){const a=st.calib.slice().sort((x,y)=>x-y);st.floor=Math.max(a[Math.floor(a.length*.3)],.0008)}return}
  const t=thr();
  if(!st.speech){
   st.pre.push(o);if(st.pre.length>PRE)st.pre.shift();
   st.run=e>t.on?st.run+1:0;
   if(e<st.floor)st.floor=Math.max(.0008,.8*st.floor+.2*e);else if(e<t.on)st.floor=.995*st.floor+.005*e;
   if(st.run>=STARTN){st.speech=true;st.seg=st.pre;st.pre=[];st.sil=0}
  }else{
   st.seg.push(o);st.sil=e>t.off?0:st.sil+1;
   if(st.sil>=HANG)finalize(false);else if(st.seg.length>=MAXH)finalize(true)}}
 return{state:st,
  feed(x){for(let i=0;i<x.length;i++){cur[n++]=x[i];if(n===HOP){hop(cur.slice());n=0}}},
  flush(){if(st.speech)finalize(false)},
  take(){return out.splice(0)}}}
/* Cắt câu nói chính trong một đoạn thu cố định (dùng cho training / kiểm tra mẫu) */
function aivSegmentClip(pcm){
 const HOP=AIV.HOP,nh=Math.floor(pcm.length/HOP);if(nh<10)return null;
 const es=[];for(let h=0;h<nh;h++){let s=0;for(let i=0;i<HOP;i++){const v=pcm[h*HOP+i];s+=v*v}es.push(Math.sqrt(s/HOP))}
 es.sort((a,b)=>a-b);const fl=Math.min(.03,Math.max(.0008,es[Math.floor(nh*.1)]));
 const v=aivVad(fl);v.feed(pcm);v.flush();const u=v.take();if(!u.length)return null;
 u.sort((a,b)=>b.act-a.act);return u[0]}
/*VOICE_ENGINE_END*/
const AI_VOICE_AUDIO={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1};
async function aiBlobToPcm(blob){const ab=await blob.arrayBuffer();const w=aivWavDecode(ab);if(w)return w.rate===AIV.SR?w.pcm:aivResampleAll(w.pcm,w.rate);
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error(i18t('Trình duyệt không hỗ trợ Web Audio'));const ctx=new C();
 try{const buf=await ctx.decodeAudioData(ab),n=buf.length,mono=new Float32Array(n);for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)mono[i]+=d[i]/buf.numberOfChannels}return aivResampleAll(mono,buf.sampleRate)}finally{await ctx.close()}}
async function aiVoiceSampleFeat(blob,isBg){const pcm=await aiBlobToPcm(blob);let seg=aivSegmentClip(pcm);
 if(!seg){if(!isBg)return null;const n=Math.min(pcm.length,AIV.SR),s=Math.max(0,Math.floor((pcm.length-n)/2));seg={pcm:pcm.slice(s,s+n)}}
 return aivMfcc(seg.pcm)}
async function aiRenderCommands(){const samples=await aiGetAll('voiceSamples'),box=$('aiCommandList'),sampleBox=$('aiVoiceSampleList');box.innerHTML='';if(sampleBox)sampleBox.innerHTML='';aiConfig.commands.forEach(cmd=>{const own=samples.filter(s=>s.commandId===cmd.id);const row=document.createElement('div');row.className='ai-class-row';const name=document.createElement('b');name.textContent=cmd.name;const meta=document.createElement('span');meta.textContent=i18t2("{0} mẫu · {1}",[own.length,cmd.id]);const del=document.createElement('button');del.className='ai-mini danger';del.textContent=cmd.reserved?i18t('Mặc định'):i18t('Xóa lệnh');del.disabled=!!cmd.reserved;del.onclick=async()=>{if(!await confirmAsync(i18t('Xóa lệnh và toàn bộ mẫu thu âm?')))return;for(const x of own)await aiDelete('voiceSamples',x.id);aiConfig.commands=aiConfig.commands.filter(x=>x.id!==cmd.id);await aiSaveConfig();await aiInvalidateVoiceModel();await aiRenderCommands();aiRenderCommandSelect()};row.append(name,meta,del);box.append(row);if(sampleBox&&own.length){const heading=document.createElement('div');heading.className='ai-help';heading.textContent=cmd.name;sampleBox.append(heading);own.sort((a,b)=>b.created-a.created).forEach((sample,index)=>{const sr=document.createElement('div');sr.className='ai-sample-row';const info=document.createElement('div');const title=document.createElement('b');title.textContent=i18t2("Mẫu {0}",[own.length-index]);const detail=document.createElement('small');detail.textContent=`${Number(sample.duration||0).toFixed(1)}s · ${new Date(sample.created).toLocaleString(LOC)}`;info.append(title,detail);const play=document.createElement('button');play.className='ai-mini';play.textContent='▶ Nghe';play.onclick=()=>{const audio=new Audio(URL.createObjectURL(sample.blob));audio.onended=()=>URL.revokeObjectURL(audio.src);audio.play().catch(e=>aiSetStatus('aiVoiceStatus',i18t('Không phát được mẫu: ')+e.message,true))};const remove=document.createElement('button');remove.className='ai-mini danger';remove.textContent=i18t('Xóa');remove.onclick=async()=>{if(!await confirmAsync(i18t('Xóa riêng mẫu ghi âm này?')))return;await aiDelete('voiceSamples',sample.id);await aiInvalidateVoiceModel();await aiRenderCommands();aiSetStatus('aiVoiceStatus',i18t('Đã xóa mẫu. Hãy training lại Voice Model để cập nhật.'))};sr.append(info,play,remove);sampleBox.append(sr)})}});if(!aiConfig.commands.length)box.textContent=i18t('Chưa có lệnh giọng nói.');if(sampleBox&&!samples.length)sampleBox.innerHTML=i18t('<div class="ai-empty">Chưa có mẫu âm thanh. Thu mẫu để chúng xuất hiện tại đây.</div>')}
async function aiInvalidateVoiceModel(){await aiDelete('models','voice');aiVoiceModel=null;await aiRenderModels()}

function aiRenderCommandSelect(){const s=$('aiCommandSelect');s.innerHTML='';aiConfig.commands.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;s.append(o)})}
async function aiAddCommand(){const name=$('aiCommandName').value.trim();if(!name)return aiSetStatus('aiVoiceStatus',i18t('Nhập tên lệnh trước.'),true);if(aiConfig.commands.some(c=>c.name.toLowerCase()===name.toLowerCase()))return aiSetStatus('aiVoiceStatus',i18t('Tên lệnh đã tồn tại.'),true);const c={id:'voice_'+aiSlug(name)+'_'+Math.random().toString(36).slice(2,5),name,language:$('aiCommandLang').value};aiConfig.commands.push(c);$('aiCommandName').value='';await aiSaveConfig();await aiRenderCommands();aiRenderCommandSelect();aiLog(i18t('Đã tạo lệnh giọng nói: ')+name)}
function aiDrawWave(canvas,analyser){if(!canvas||!analyser)return;const ctx=canvas.getContext('2d'),data=new Uint8Array(analyser.fftSize),w=canvas.width,h=canvas.height;const draw=()=>{if(!analyser)return;analyser.getByteTimeDomainData(data);ctx.clearRect(0,0,w,h);ctx.strokeStyle='#a78bfa';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<data.length;i++){const x=i/(data.length-1)*w,y=data[i]/255*h;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();const raf=requestAnimationFrame(draw);if(canvas.id==='aiVoiceWaveform')aiRecordRaf=raf;else aiVoiceRaf=raf};draw();return 1}
function aiClearWave(canvas){if(!canvas)return;const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.strokeStyle='#475569';c.lineWidth=2;c.beginPath();c.moveTo(0,canvas.height/2);c.lineTo(canvas.width,canvas.height/2);c.stroke()}
async function aiStopRecording(){if(aiRecorder&&aiRecorder.state!=='inactive'){clearTimeout(aiRecordAutoStop);aiRecorder.stop()}}
async function aiRecordVoice(){
 if(aiRecordStream){await aiStopRecording();return}
 const id=$('aiCommandSelect').value;if(!id)throw new Error(i18t('Chọn lệnh trước khi thu âm'));
 if(!navigator.mediaDevices?.getUserMedia)throw new Error(i18t('Trình duyệt không hỗ trợ ghi âm. Hãy mở trang bằng HTTPS hoặc localhost.'));
 const isBg=!!aiConfig.commands.find(c=>c.id===id)?.reserved,duration=Math.max(.5,Math.min(10,Number($('aiRecordDuration').value)||2.5));
 aiRecordStream=await navigator.mediaDevices.getUserMedia({audio:AI_VOICE_AUDIO});
 const C=window.AudioContext||window.webkitAudioContext,btn=$('aiRecordSample');let ctx=null,src=null,proc=null,finished=false;const out=[];
 try{ctx=new C();await ctx.resume();src=ctx.createMediaStreamSource(aiRecordStream);aiVoiceAnalyser=ctx.createAnalyser();aiVoiceAnalyser.fftSize=2048;src.connect(aiVoiceAnalyser);
  aiRecordRaf=aiDrawWave($('aiVoiceWaveform'),aiVoiceAnalyser)||0;proc=ctx.createScriptProcessor(2048,1,1)}
 catch(e){aiRecordStream.getTracks().forEach(t=>t.stop());aiRecordStream=null;aiVoiceAnalyser=null;try{await ctx?.close()}catch(_){dwarn(_)}throw new Error(i18t('Không khởi tạo được micro: ')+e.message)}
 const rs=aivResampler(ctx.sampleRate),started=Date.now();
 proc.onaudioprocess=e=>{e.outputBuffer.getChannelData(0).fill(0);if(!finished)rs.push(e.inputBuffer.getChannelData(0),out)};
 src.connect(proc);proc.connect(ctx.destination);
 btn.textContent=i18t('■ Dừng và lưu mẫu');btn.classList.add('ai-toggle-active');
 aiSetStatus('aiVoiceStatus',i18t2("Đang thu tối đa {0} giây. Hãy nói lệnh ngay, có thể nhấn nút lần nữa để dừng sớm.",[duration]));$('aiRecordProgress').style.width='0%';
 const tick=()=>{if(finished)return;const el=(Date.now()-started)/1000;$('aiRecordProgress').style.width=Math.min(100,el/duration*100)+'%';$('aiRecordCountdown').textContent=i18t2("{0} giây",[Math.max(0,duration-el).toFixed(1)]);aiRecordTimer=setTimeout(tick,50)};tick();
 const finish=async()=>{
  if(finished)return;finished=true;clearTimeout(aiRecordTimer);clearTimeout(aiRecordAutoStop);
  try{proc.disconnect();src.disconnect()}catch(e){dwarn(e)}
  cancelAnimationFrame(aiRecordRaf);aiVoiceAnalyser=null;aiRecordStream?.getTracks().forEach(t=>t.stop());try{await ctx.close()}catch(e){dwarn(e)}
  aiRecordStream=null;aiRecorder=null;btn.textContent=i18t('● Bắt đầu thu âm');btn.classList.remove('ai-toggle-active');$('aiRecordCountdown').textContent=i18t('Sẵn sàng thu');$('aiRecordProgress').style.width='0%';
  try{
   const pcm=Float32Array.from(out);if(pcm.length<AIV.SR*.3)throw new Error(i18t('Đoạn thu quá ngắn.'));
   let peak=0;for(let i=0;i<pcm.length;i++){const a=Math.abs(pcm[i]);if(a>peak)peak=a}
   const seg=aivSegmentClip(pcm);
   if(!seg&&!isBg)throw new Error(i18t2("Không phát hiện tiếng nói rõ ràng (mức tối đa {0}%). Hãy nói to/gần mic hơn rồi thu lại. Mẫu chưa được lưu.",[Math.round(peak*100)]));
   const blob=new Blob([aivWavEncode(pcm)],{type:'audio/wav'});
   await aiPut('voiceSamples',{id:aiUid('as'),commandId:id,language:$('aiCommandLang').value,blob,created:Date.now(),duration:pcm.length/AIV.SR,peak,speech:seg?seg.dur:0});
   if(aiRecordedUrl)URL.revokeObjectURL(aiRecordedUrl);aiRecordedUrl=URL.createObjectURL(blob);const player=$('aiRecordedPreview');player.src=aiRecordedUrl;player.hidden=false;
   await aiInvalidateVoiceModel();
   const warn=[];if(peak>=.97)warn.push(i18t('âm bị méo (clipping) – hãy nói xa mic hơn'));if(seg&&seg.rms<.012)warn.push(i18t('tiếng khá nhỏ – hãy nói gần mic hơn'));if(seg&&seg.dur<.25)warn.push(i18t('câu quá ngắn'));
   aiSetStatus('aiVoiceStatus',i18t2("Đã lưu mẫu · phần nói {0} · mức tối đa {1}%{2}",[seg?seg.dur.toFixed(2)+'s':i18t('(nền)'),Math.round(peak*100),warn.length?i18t(' · Lưu ý: ')+warn.join('; '):'']),warn.length>0);
   await aiRenderCommands();aiLog(i18t('Đã thu mẫu cho ')+(aiConfig.commands.find(c=>c.id===id)?.name||id))}
  catch(e){aiSetStatus('aiVoiceStatus',e.message,true)}};
 aiRecorder={state:'recording',stop(){this.state='inactive';finish()}};
 aiRecordAutoStop=setTimeout(finish,duration*1000)}
async function aiTrainVoice(){
 const all=await aiGetAll('voiceSamples'),groups={};for(const s of all)(groups[s.commandId]??=[]).push(s);
 aiSetStatus('aiVoiceStatus',i18t('Đang phân tích các mẫu âm thanh…'));await new Promise(r=>setTimeout(r,20));
 const items=[];let skipped=0;
 for(const cmd of aiConfig.commands){const feats=[];
  for(const s of groups[cmd.id]||[]){try{const f=await aiVoiceSampleFeat(s.blob,!!cmd.reserved);if(f)feats.push(f);else skipped++}catch(e){skipped++;console.warn(e)}}
  if(cmd.reserved?feats.length>=1:feats.length>=2)items.push({id:cmd.id,name:cmd.name,language:cmd.language||'vi',bg:!!cmd.reserved,feats})}
 if(!items.some(x=>!x.bg))throw new Error(i18t('Cần ít nhất 1 lệnh tự tạo có tối thiểu 2 mẫu có tiếng nói (nên 5–10 mẫu).'));
 aiSetStatus('aiVoiceStatus',i18t('Đang huấn luyện và kiểm tra chéo…'));await new Promise(r=>setTimeout(r,20));
 aiVoiceModel=aivBuild(items);await aiPut('models',aiVoiceModel);
 const st=aiVoiceModel.stats,weak=items.filter(x=>!x.bg&&x.feats.length<5).map(x=>x.name),conf=Object.entries(st.confusions).map(([k,v])=>`${k} (${v})`);
 const msg=[i18t2("Training xong · {0} lệnh · {1} mẫu",[items.filter(x=>!x.bg).length,items.reduce((n,c)=>n+c.feats.length,0)]),st.loo!=null?i18t2("kiểm tra chéo {0}% ({1} mẫu)",[(st.loo*100).toFixed(0),st.total]):'',skipped?i18t2("bỏ qua {0} mẫu không có tiếng",[skipped]):'',weak.length?i18t2("nên thu thêm cho: {0}",[weak.join(', ')]):'',conf.length?i18t2("hay nhầm: {0}",[conf.join(', ')]):'',!items.some(x=>x.bg)?i18t('chưa có mẫu Background (không bắt buộc, nhưng giúp giảm nhận nhầm)'):''].filter(Boolean).join(' · ');
 aiSetStatus('aiVoiceStatus',msg,(st.loo!=null&&st.loo<.8));aiLog(i18t('Đã training Voice AI: ')+msg);await aiRenderModels()}
function aiVoiceReport(t,bad){aiSetStatus('aiVoiceStatus',t,!!bad)}
function aiHandleUtterance(u){
 if(!aiVoiceStream||!aiVoiceModel)return;
 const q=aivMfcc(u.pcm);if(!q){$('aiVoicePrediction').textContent=i18t('Câu quá ngắn');return}
 const r=aivDecide(aiVoiceModel,q,aivMult(aiConfig.voiceSens??.75)),b=r.best,f=x=>x.toFixed(2);
 const info=i18t2("d={0} / ngưỡng {1}{2} · nói {3}s · mức {4}%",[f(b.d),f(b.thr),r.second?i18t2(" · gần thứ 2: {0} d={1}",[r.second.name,f(r.second.d)]):'',u.dur.toFixed(2),Math.round(u.peak*100)]);
 if(r.ok){$('aiVoicePrediction').textContent=`${b.name} · ${(r.conf*100).toFixed(0)}%`;aiVoiceReport(i18t('Nhận: ')+b.name+' · '+info);aiEmitEvent(b.id,b.name,r.conf)}
 else if(r.reason==='background'){$('aiVoicePrediction').textContent=i18t('Background / Không có lệnh');aiVoiceReport(i18t('Bỏ qua (giống lớp Background) · ')+info)}
 else if(r.reason==='ambiguous'){$('aiVoicePrediction').textContent=i18t2("Chưa rõ: {0} hay {1}",[b.name,r.second.name]);aiVoiceReport(i18t('Mơ hồ giữa hai lệnh · ')+info,true)}
 else{$('aiVoicePrediction').textContent=i18t('Không khớp lệnh đã học');aiVoiceReport(i18t2("Xa mẫu nhất: {0} · ",[b.name])+info,true)}}
async function aiStartVoice(){
 if(!aiVoiceModel)aiVoiceModel=await aiGet('models','voice');
 if(!aiVoiceModel)throw new Error(i18t('Chưa có Voice Model. Hãy thu mẫu và training trước.'));
 if(aiVoiceModel.method!==AIV.METHOD)throw new Error(i18t('Model Voice cũ không còn tương thích. Bấm “Training Voice Model” lại (các mẫu đã thu vẫn dùng được).'));
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error(i18t('Web Audio không được hỗ trợ'));
 aiVoiceStream=await navigator.mediaDevices.getUserMedia({audio:AI_VOICE_AUDIO});
 try{aiVoiceContext=new C();await aiVoiceContext.resume();aiVoiceSource=aiVoiceContext.createMediaStreamSource(aiVoiceStream);aiVoiceAnalyser=aiVoiceContext.createAnalyser();aiVoiceAnalyser.fftSize=2048;aiVoiceSource.connect(aiVoiceAnalyser);
  aiVoiceRaf=aiDrawWave($('aiVoiceLiveWave'),aiVoiceAnalyser)||0;aiVoiceProcessor=aiVoiceContext.createScriptProcessor(2048,1,1)}
 catch(e){aiVoiceStream.getTracks().forEach(t=>t.stop());aiVoiceStream=null;throw e}
 const rs=aivResampler(aiVoiceContext.sampleRate),vad=aivVad(),tmp=[];let lastSpeech=false;
 aiVoiceProcessor.onaudioprocess=e=>{e.outputBuffer.getChannelData(0).fill(0);tmp.length=0;rs.push(e.inputBuffer.getChannelData(0),tmp);vad.feed(tmp);
  for(const u of vad.take())setTimeout(()=>aiHandleUtterance(u),0);
  const sp=vad.state.speech;if(sp!==lastSpeech){lastSpeech=sp;if(sp)$('aiVoicePrediction').textContent=i18t('Đang nghe…')}};
 aiVoiceSource.connect(aiVoiceProcessor);aiVoiceProcessor.connect(aiVoiceContext.destination);
 $('aiVoiceStart').textContent=i18t('■ Dừng micro');$('aiVoiceStart').classList.add('ai-toggle-active');$('aiVoiceStart').setAttribute('aria-pressed','true');
 $('aiVoicePrediction').textContent=i18t('Đang hiệu chỉnh nền ồn…');aiSetStatus('aiVoiceStatus',i18t('Đang nghe offline… giữ yên lặng khoảng 0,3 giây đầu để máy học tiếng ồn nền.'));
 setTimeout(()=>{if(aiVoiceStream&&$('aiVoicePrediction').textContent===i18t('Đang hiệu chỉnh nền ồn…'))$('aiVoicePrediction').textContent=i18t('Sẵn sàng, hãy nói lệnh')},450)}
async function aiStopVoice(){try{cancelAnimationFrame(aiVoiceRaf);aiVoiceAnalyser=null;aiVoiceProcessor?.disconnect();aiVoiceSource?.disconnect();aiVoiceStream?.getTracks().forEach(t=>t.stop());if(aiVoiceContext)await aiVoiceContext.close()}catch(e){dwarn(e)}aiVoiceProcessor=aiVoiceSource=aiVoiceStream=aiVoiceContext=null;aiClearWave($('aiVoiceLiveWave'));$('aiVoiceStart').textContent=i18t('Bắt đầu nghe');$('aiVoiceStart').classList.remove('ai-toggle-active');$('aiVoiceStart').setAttribute('aria-pressed','false');aiSetStatus('aiVoiceStatus',i18t('Đã dừng micro'))}

