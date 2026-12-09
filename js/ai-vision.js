/* ---------- Vision: local feature classifier ---------- */
/* ---------- Vision: MobileNetV3 embedding + k-NN (tự hiệu chỉnh ngưỡng) ---------- */
/*VISION_ENGINE_START*/
const AIVX={METHOD:'embed-knn-v2'};
function aivxNorm(v){let s=0;for(let i=0;i<v.length;i++)s+=v[i]*v[i];s=Math.sqrt(s)||1;const o=new Float32Array(v.length);for(let i=0;i<v.length;i++)o[i]=v[i]/s;return o}
function aivxDot(a,b){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}
/* Điểm của một lớp = trung bình 2 mẫu giống nhất (cosine, vector đã chuẩn hoá) */
function aivxScore(q,list,skip){const s=[];for(let i=0;i<list.length;i++){if(i!==skip)s.push(aivxDot(q,list[i]))}
 s.sort((a,b)=>b-a);const k=Math.min(2,s.length);if(!k)return -Infinity;let t=0;for(let i=0;i<k;i++)t+=s[i];return t/k}
/* items=[{id,name,bg,samples:[Float32Array đã chuẩn hoá]}] -> model; ngưỡng từng lớp tự hiệu chỉnh bằng leave-one-out */
function aivxBuild(items){
 const cls=items.map(it=>({...it})),own=cls.map(()=>[]),inter=cls.map(()=>[]);let right=0,total=0;const conf={};
 cls.forEach((c,ci)=>{if(c.samples.length<2)return;c.samples.forEach((q,qi)=>{
  const o=aivxScore(q,c.samples,qi);own[ci].push(o);let best={s:o,id:c.id};
  cls.forEach((k,ki)=>{if(ki===ci||!k.samples.length)return;const s=aivxScore(q,k.samples,-1);inter[ci].push(s);if(s>best.s)best={s,id:k.id}});
  total++;if(best.id===c.id)right++;else{const key=c.name+' → '+(cls.find(z=>z.id===best.id)||{}).name;conf[key]=(conf[key]||0)+1}})});
 cls.forEach((c,ci)=>{const a=own[ci];let thr=.6;
  if(a.length){const mu=a.reduce((x,y)=>x+y,0)/a.length,sd=Math.sqrt(a.reduce((x,y)=>x+(y-mu)*(y-mu),0)/a.length),mn=Math.min(...a);
   const lo=Math.min(mu-2.5*sd,mn-.03),ib=inter[ci].slice().sort((x,y)=>x-y),hi=ib.length?ib[Math.min(ib.length-1,Math.floor(ib.length*.9))]:0;
   thr=lo>hi?hi+.6*(lo-hi):(lo+hi)/2}
  c.thr=Math.max(.3,Math.min(.97,thr))});
 return{id:'vision',type:'vision',name:'Image Classifier',updated:Date.now(),method:AIVX.METHOD,
  classes:cls.map(c=>({id:c.id,name:c.name,bg:!!c.bg,thr:c.thr,samples:c.samples})),
  stats:{loo:total?right/total:null,total,confusions:conf}}}
const aivxCache=new WeakMap();
function aivxTpl(model){let t=aivxCache.get(model);if(!t){t=model.classes.map(c=>({id:c.id,name:c.name,bg:!!c.bg||c.id==='vision_background',thr:c.thr,
 samples:c.samples.map(s=>s instanceof Float32Array?s:Float32Array.from(s))}));aivxCache.set(model,t)}return t}
function aivxAdj(sens){return(sens-.75)*.4}
function aivxDecide(model,q,adj){
 const rows=aivxTpl(model).map(c=>({id:c.id,name:c.name,bg:c.bg,s:aivxScore(q,c.samples,-1),thr:Math.min(.99,c.thr+adj)})).sort((a,b)=>b.s-a.s);
 const b=rows[0],s=rows[1]||null,res={best:b,second:s,rows};
 if(b.bg)return{...res,ok:false,reason:'background'};
 if(b.s<b.thr)return{...res,ok:false,reason:'far'};
 if(s&&b.s-s.s<.015)return{...res,ok:false,reason:'ambiguous'};
 return{...res,ok:true,conf:Math.max(0,Math.min(1,.5+.5*(b.s-b.thr)/(1-b.thr)))}}
/*VISION_ENGINE_END*/
const AI_EMBED_URL='https://storage.googleapis.com/mediapipe-models/image_embedder/mobilenet_v3_small/float32/1/mobilenet_v3_small.tflite';
const AI_GESTURE_URL='https://storage.googleapis.com/mediapipe-tasks/gesture_recognizer/gesture_recognizer.task';
const AI_EMBED_VER='mnv3s-1',AI_GESTURES=['Closed_Fist','Open_Palm','Pointing_Up','Thumb_Up','Thumb_Down','Victory','ILoveYou'];
let aiEmbedder=null,aiEmbedCanvas=null,aiVisionHist=[];const aiHoldS={};
async function aiEnsureEmbedder(){if(aiEmbedder)return aiEmbedder;const m=await aiLoadMediaPipe();let wasm='./vendor/mediapipe/wasm',model='./vendor/mediapipe/mobilenet_v3_small.tflite';
 try{const r=await fetch(model,{method:'HEAD'});if(!r.ok)throw 0}catch(_){wasm='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';model=AI_EMBED_URL}
 let files;try{files=await m.FilesetResolver.forVisionTasks(wasm)}catch(e){throw new Error(i18t('Không tải được MediaPipe WASM. Cần Internet lần đầu, hoặc vào tab AI Resource để tải về dùng offline.'))}
 try{aiEmbedder=await m.ImageEmbedder.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'IMAGE',l2Normalize:false,quantize:false})}
 catch(_){try{aiEmbedder=await m.ImageEmbedder.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'IMAGE',l2Normalize:false,quantize:false})}catch(e){throw new Error(i18t('Không tải được model nhận diện ảnh (MobileNetV3). Cần Internet lần đầu, hoặc tải ở tab AI Resource. ')+e.message)}}
 return aiEmbedder}
/* Cắt vuông giữa khung, co về 224x224 rồi lấy embedding đã chuẩn hoá. Dùng chung cho ảnh mẫu và khung camera. */
function aiEmbedSource(src,w,h){const c=aiEmbedCanvas||(aiEmbedCanvas=document.createElement('canvas'));c.width=c.height=224;const x=c.getContext('2d',{willReadFrequently:true}),s=Math.min(w,h);
 x.drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,224,224);const r=aiEmbedder.embed(c),e=r.embeddings&&r.embeddings[0],f=e&&e.floatEmbedding;if(!f||!f.length)throw new Error(i18t('Model ảnh không trả về vector đặc trưng'));return aivxNorm(f)}
async function aiBlobEmbedding(blob){await aiEnsureEmbedder();
 if(window.createImageBitmap){const b=await createImageBitmap(blob);try{return aiEmbedSource(b,b.width,b.height)}finally{b.close?.()}}
 const u=URL.createObjectURL(blob);try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});return aiEmbedSource(im,im.naturalWidth,im.naturalHeight)}finally{URL.revokeObjectURL(u)}}
async function aiRenderClasses(){const samples=await aiGetAll('visionSamples');const box=$('aiClassList');box.innerHTML='';aiConfig.classes.forEach(cl=>{const count=samples.filter(s=>s.classId===cl.id).length;const row=document.createElement('div');row.className='ai-class-row';const name=document.createElement('b');name.textContent=cl.name;const meta=document.createElement('span');meta.textContent=cl.reserved?i18t2("{0} ảnh · lớp nền (không phát sự kiện, giúp tránh nhận nhầm)",[count]):i18t2("{0} ảnh · Event ID: vision_class_{1}",[count,cl.id]);const del=document.createElement('button');del.textContent=cl.reserved?i18t('Mặc định'):i18t('Xóa');del.className='ai-mini danger';del.disabled=!!cl.reserved;del.onclick=async()=>{if(!await confirmAsync(i18t2("Xóa lớp {0} và toàn bộ ảnh mẫu?",[cl.name])))return;for(const s of samples.filter(s=>s.classId===cl.id))await aiDelete('visionSamples',s.id);aiConfig.classes=aiConfig.classes.filter(x=>x.id!==cl.id);await aiSaveConfig();await aiRenderClasses();aiRenderClassSelect();};row.append(name,meta,del);box.append(row)});if(!aiConfig.classes.length)box.textContent=i18t('Chưa có lớp nhận diện. Hãy tạo lớp đầu tiên.');aiRenderGallery(samples)}
let aiGalUrls=[];
async function aiVisionStale(){if(aiVisionModel||await aiGet('models','vision')){await aiDelete('models','vision');aiVisionModel=null;await aiRenderModels();aiSetStatus('aiVisionTrainStatus',i18t('Đã thay đổi ảnh mẫu. Hãy bấm Training lại để cập nhật model.'))}}
function aiShowImage(list,i){const ov=document.createElement('div');ov.className='ai-lightbox';const img=document.createElement('img'),bar=document.createElement('div'),info=document.createElement('span'),prev=document.createElement('button'),next=document.createElement('button'),close=document.createElement('button');
 [prev,next,close].forEach(b=>b.className='ai-mini');prev.textContent='◀';next.textContent='▶';close.textContent=i18t('Đóng');
 const show=()=>{img.src=list[i].url;info.textContent=`${list[i].label} · ${i+1}/${list.length}`};
 prev.onclick=()=>{i=(i-1+list.length)%list.length;show()};next.onclick=()=>{i=(i+1)%list.length;show()};
 const end=()=>{document.removeEventListener('keydown',key);ov.remove()};const key=e=>{if(e.key==='Escape')end();else if(e.key==='ArrowLeft')prev.onclick();else if(e.key==='ArrowRight')next.onclick()};
 close.onclick=end;ov.onclick=e=>{if(e.target===ov)end()};document.addEventListener('keydown',key);bar.append(prev,info,next,close);ov.append(img,bar);document.body.append(ov);show()}
function aiRenderGallery(samples){const box=$('aiVisionGallery');if(!box)return;aiGalUrls.forEach(u=>URL.revokeObjectURL(u));aiGalUrls=[];box.innerHTML='';
 const cls=[...aiConfig.classes.filter(c=>!c.reserved),...aiConfig.classes.filter(c=>c.reserved)];
 cls.forEach(cl=>{const own=samples.filter(s=>s.classId===cl.id).sort((a,b)=>b.created-a.created);if(!own.length)return;
  const head=document.createElement('div');head.className='ai-gal-head';const t=document.createElement('b');t.textContent=i18t2("{0} · {1} ảnh",[cl.name,own.length]);const clear=document.createElement('button');clear.className='ai-mini danger';clear.textContent=i18t('Xóa tất cả ảnh lớp này');
  clear.onclick=async()=>{if(!await confirmAsync(i18t2("Xóa toàn bộ {0} ảnh của “{1}”?",[own.length,cl.name])))return;for(const x of own)await aiDelete('visionSamples',x.id);await aiVisionStale();await aiRenderClasses()};head.append(t,clear);
  const grid=document.createElement('div');grid.className='ai-gal-grid';
  const items=own.map((s,idx)=>{const url=URL.createObjectURL(s.blob);aiGalUrls.push(url);return{url,label:`${cl.name} · ${new Date(s.created).toLocaleString(LOC)}`}});
  own.forEach((s,idx)=>{const card=document.createElement('div');card.className='ai-thumb';const img=document.createElement('img');img.src=items[idx].url;img.loading='lazy';img.alt=items[idx].label;img.title=i18t('Bấm để xem lớn');img.onclick=()=>aiShowImage(items,idx);
   const tag=document.createElement('small');tag.textContent=s.source==='camera'?'📷':'🖼';
   const bar=document.createElement('div');bar.className='ai-thumb-bar';
   const mv=document.createElement('select');mv.title=i18t('Chuyển sang lớp khác');const o0=document.createElement('option');o0.textContent='⇄';o0.value='';mv.append(o0);cls.filter(c=>c.id!==cl.id).forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;mv.append(o)});
   mv.onchange=async()=>{if(!mv.value)return;await aiPut('visionSamples',{...s,classId:mv.value});await aiVisionStale();await aiRenderClasses()};
   const del=document.createElement('button');del.className='ai-mini danger';del.textContent=i18t('Xóa');del.onclick=async()=>{if(!await confirmAsync(i18t('Xóa ảnh mẫu này?')))return;await aiDelete('visionSamples',s.id);await aiVisionStale();await aiRenderClasses()};
   bar.append(mv,del);card.append(img,tag,bar);grid.append(card)});
  box.append(head,grid)});
 if(!samples.length)box.innerHTML=i18t('<div class="ai-empty">Chưa có ảnh mẫu. Chụp từ camera hoặc tải ảnh lên để xem và quản lý tại đây.</div>')}
function aiRenderClassSelect(){const s=$('aiClassSelect'),prev=s.value;s.innerHTML='';[...aiConfig.classes.filter(c=>!c.reserved),...aiConfig.classes.filter(c=>c.reserved)].forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;s.append(o)});if(prev&&[...s.options].some(o=>o.value===prev))s.value=prev}
async function aiAddClass(){const name=$('aiClassName').value.trim();if(!name)return aiSetStatus('aiVisionTrainStatus',i18t('Nhập tên lớp trước.'),true);if(aiConfig.classes.some(c=>c.name.toLowerCase()===name.toLowerCase()))return aiSetStatus('aiVisionTrainStatus',i18t('Tên lớp đã tồn tại.'),true);const c={id:'vision_'+aiSlug(name)+'_'+Math.random().toString(36).slice(2,5),name};aiConfig.classes.push(c);$('aiClassName').value='';await aiSaveConfig();await aiRenderClasses();aiRenderClassSelect();aiLog(i18t('Đã tạo lớp ảnh: ')+name)}
async function aiSaveVisionBlob(blob,classId,source='upload'){if(!classId)throw new Error(i18t('Chọn lớp trước khi thêm ảnh'));await aiPut('visionSamples',{id:aiUid('vs'),classId,blob,source,created:Date.now()});await aiRenderClasses();const nm=aiConfig.classes.find(c=>c.id===classId)?.name||classId,n=(await aiGetAll('visionSamples')).filter(x=>x.classId===classId).length;aiSetStatus('aiVisionTrainStatus',i18t2("Đã thêm ảnh vào “{0}” ({1} ảnh). Nhớ bấm Training sau khi thu xong.",[nm,n]));aiHint(i18t2("✔ Đã thêm vào “{0}” · {1} ảnh",[nm,n]));aiLog(i18t('Đã thêm ảnh mẫu vào ')+nm)}
async function aiCaptureVision(){if(!$('aiClassSelect').value){aiHint(i18t('Hãy tạo và chọn lớp trước khi chụp.'),true);throw new Error(i18t('Hãy tạo và chọn lớp trước khi chụp.'))}if(!aiCamera){aiHint(i18t('Camera chưa bật. Hãy bật camera rồi chụp lại.'),true);if(await confirmAsync(i18t('Camera chưa bật. Bật camera ngay để chụp?'))){await aiStartCamera();aiHint(i18t('Camera đã bật. Căn khung rồi bấm Chụp ảnh.'));return}throw new Error(i18t('Camera chưa bật.'))}if(!$('aiVideo').videoWidth){aiHint(i18t('Camera đang khởi động, thử lại sau 1 giây.'),true);throw new Error(i18t('Camera đang khởi động, thử lại sau 1 giây.'))}const c=document.createElement('canvas');c.width=$('aiVideo').videoWidth;c.height=$('aiVideo').videoHeight;c.getContext('2d').drawImage($('aiVideo'),0,0);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));await aiSaveVisionBlob(blob,$('aiClassSelect').value,'camera');const f=document.querySelector('#aiMiniWrap .ai-flash');if(f){f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}navigator.vibrate?.(30)}
async function aiUploadVision(files){const id=$('aiClassSelect').value;if(!id)throw new Error(i18t('Tạo và chọn lớp trước'));for(const f of files){if(!f.type.startsWith('image/'))continue;await aiSaveVisionBlob(f,id,'upload')} }
async function aiTrainVision(){
 const all=await aiGetAll('visionSamples'),real=aiConfig.classes.filter(c=>!c.reserved);
 if(!real.length)throw new Error(i18t('Hãy tạo ít nhất 1 lớp nhận diện.'));
 for(const cl of real){const n=all.filter(s=>s.classId===cl.id).length;if(n<2)throw new Error(i18t2("Lớp “{0}” cần ít nhất 2 ảnh; nên có 5–10 ảnh đa dạng góc nhìn và ánh sáng.",[cl.name]))}
 aiSetStatus('aiVisionTrainStatus',i18t('Đang tải model nhận diện ảnh…'));await aiEnsureEmbedder();
 const by={};let done=0,skipped=0;
 for(const s of all){const cl=aiConfig.classes.find(c=>c.id===s.classId);if(!cl)continue;
  try{let emb=s.emb&&s.embV===AI_EMBED_VER?Float32Array.from(s.emb):null;if(!emb){emb=await aiBlobEmbedding(s.blob);await aiPut('visionSamples',{...s,emb,embV:AI_EMBED_VER})}(by[cl.id]??=[]).push(emb)}catch(e){skipped++;console.warn(e)}
  done++;if(done%3===0){aiSetStatus('aiVisionTrainStatus',i18t2("Đang trích đặc trưng ảnh {0}/{1}…",[done,all.length]));await new Promise(r=>setTimeout(r,0))}}
 const items=aiConfig.classes.map(c=>({id:c.id,name:c.name,bg:!!c.reserved,samples:by[c.id]||[]})).filter(i=>i.bg?i.samples.length>=1:i.samples.length>=2);
 if(!items.some(i=>!i.bg))throw new Error(i18t('Không đủ ảnh hợp lệ để training.'));
 aiVisionModel=aivxBuild(items);await aiPut('models',aiVisionModel);
 const st=aiVisionModel.stats,weak=items.filter(i=>!i.bg&&i.samples.length<5).map(i=>i.name),conf=Object.entries(st.confusions).map(([k,v])=>`${k} (${v})`);
 const msg=[i18t2("Training xong · {0} lớp · {1} ảnh",[items.filter(i=>!i.bg).length,items.reduce((n,i)=>n+i.samples.length,0)]),st.loo!=null?i18t2("kiểm tra chéo {0}% ({1} ảnh)",[(st.loo*100).toFixed(0),st.total]):'',skipped?i18t2("bỏ qua {0} ảnh lỗi",[skipped]):'',weak.length?i18t2("nên thêm ảnh cho: {0}",[weak.join(', ')]):'',conf.length?i18t2("hay nhầm: {0}",[conf.join(', ')]):'',!items.some(i=>i.bg)?i18t('chưa có ảnh lớp “Không có gì” (không bắt buộc, nhưng giúp giảm nhận nhầm)'):''].filter(Boolean).join(' · ');
 aiSetStatus('aiVisionTrainStatus',msg,st.loo!=null&&st.loo<.8);aiLog(i18t('Đã training Image Classifier: ')+msg);await aiRenderModels()}
function aiVisionStep(r){
 const id=r.ok?r.best.id:'none';aiVisionHist.push(id);if(aiVisionHist.length>5)aiVisionHist.shift();
 const cnt={};aiVisionHist.forEach(x=>cnt[x]=(cnt[x]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0],b=r.best;
 const det=i18t2("sim {0} / ngưỡng {1} ({2})",[b.s.toFixed(2),b.thr.toFixed(2),b.name]);
 if(top[0]!=='none'&&top[1]>=3){const row=r.rows.find(x=>x.id===top[0]),conf=r.ok&&b.id===top[0]?r.conf:.7;
  $('aiVisionPrediction').textContent=`${row.name} · ${Math.round(conf*100)}%`;aiSetStatus('aiVisionStatus',i18t('Camera đang chạy · ')+det);
  aiVisionModel.classes.forEach(c=>{if(c.id!==top[0])aiLastStates['vision_class_'+c.id]=null});aiTransition('vision_class_'+top[0],row.name,conf)}
 else if(top[0]==='none'&&top[1]>=3){$('aiVisionPrediction').textContent=b.bg&&r.reason==='background'?i18t('Không có gì'):i18t('Chưa chắc chắn');aiSetStatus('aiVisionStatus',i18t('Camera đang chạy · ')+det);
  aiVisionModel.classes.forEach(c=>{aiLastStates['vision_class_'+c.id]=null})}}
function aiHold(id,on,value,conf){const h=aiHoldS[id]??={on:0,off:0,act:false};
 if(on){h.on++;h.off=0;if(!h.act&&h.on>=2){h.act=true;aiActiveTransition(id,true,value,conf)}}
 else{h.off++;h.on=0;if(h.act&&h.off>=3){h.act=false;aiActiveTransition(id,false)}}}

/* ---------- Camera + MediaPipe built-in vision ---------- */
const aiFacing=()=>$('aiCameraFacing')?.value||'environment';
async function aiStartCamera(){if(!navigator.mediaDevices?.getUserMedia)throw new Error(i18t('Trình duyệt không hỗ trợ camera hoặc trang chưa chạy HTTPS/localhost'));if(aiCamera)return;aiSetStatus('aiVisionStatus',i18t('Đang xin quyền camera…'));try{try{aiCamera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:aiFacing()},width:{ideal:640},height:{ideal:480}},audio:false})}catch(e1){if(e1.name==='NotAllowedError'||e1.name==='NotFoundError')throw e1;aiCamera=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}const v=$('aiVideo');v.style.transform=aiFacing()==='user'?'scaleX(-1)':'';v.srcObject=aiCamera;v.parentElement.classList.add('live');await v.play();aiSyncMiniCam();aiHint(i18t('Camera đang bật. Chọn lớp rồi bấm Chụp ảnh.'));aiCheckFrames();$('aiCameraToggle').textContent=i18t('Tắt camera');$('aiCameraToggle').classList.remove('primary');$('aiCameraToggle').classList.add('secondary');$('aiCameraToggle').setAttribute('aria-pressed','true');aiSetStatus('aiVisionStatus',i18t2("Camera {0} đang hoạt động · {1}×{2}",[aiFacing()==='user'?i18t('trước'):i18t('sau'),v.videoWidth||'—',v.videoHeight||'—']));aiVisionLoop()}catch(e){aiCamera?.getTracks().forEach(t=>t.stop());aiCamera=null;$('aiCameraToggle').textContent=i18t('Bật camera');$('aiCameraToggle').setAttribute('aria-pressed','false');let msg=e.name==='NotAllowedError'?i18t('Bạn chưa cấp quyền camera. Hãy cho phép Camera trong trình duyệt.'):e.name==='NotFoundError'?i18t('Không tìm thấy camera trên thiết bị.'):e.name==='NotReadableError'?i18t('Camera đang được ứng dụng khác sử dụng.'):e.message;aiSetStatus('aiVisionStatus',msg,true);throw new Error(msg)}}
let aiTorchOn=false;
function aiTorchUi(){document.querySelectorAll('.ai-torch-btn').forEach(b=>{b.classList.toggle('on',aiTorchOn);b.setAttribute('aria-pressed',String(aiTorchOn));if(!b.classList.contains('ai-torch-mini'))b.hidden=!aiCamera})}
async function aiToggleTorch(){const t=aiCamera&&aiCamera.getVideoTracks()[0];if(!t){aiHint(i18t('Hãy bật camera trước khi bật đèn.'),true);return}
 const caps=t.getCapabilities?t.getCapabilities():{};
 if(!caps.torch){aiTorchOn=false;aiTorchUi();const m=i18t('Camera này không hỗ trợ đèn flash. Thường chỉ camera sau trên Android (Chrome) mới bật được; iPhone/Safari chưa hỗ trợ.');aiHint(m,true);aiSetStatus('aiVisionStatus',m,true);return}
 try{await t.applyConstraints({advanced:[{torch:!aiTorchOn}]});aiTorchOn=!aiTorchOn;aiTorchUi();aiHint(aiTorchOn?i18t('Đèn flash đang bật (nhớ tắt khi xong để đỡ nóng máy).'):i18t('Đã tắt đèn flash.'))}
 catch(e){aiTorchOn=false;aiTorchUi();aiHint(i18t('Không bật được đèn: ')+e.message,true)}}
function aiSyncMiniCam(){if(!aiCamera)aiTorchOn=false;aiTorchUi()}
function aiHint(t,bad){const h=$('aiCaptureHint');if(h){h.textContent=t;h.style.color=bad?'#dc2626':''}}
function aiCheckFrames(){const cam=aiCamera;setTimeout(()=>{if(cam!==aiCamera||!aiCamera)return;const v=$('aiVideo'),t=aiCamera.getVideoTracks()[0],st=t&&t.getSettings?t.getSettings():{};
 const info=`${t?t.label||'camera':'—'} · track ${t?t.readyState:'—'}${t&&t.muted?' (muted)':''} · ${st.width||v.videoWidth||0}×${st.height||v.videoHeight||0} · video ${v.readyState}/4${v.paused?' · paused':''}`;
 if(!v.videoWidth||v.readyState<2||(t&&t.muted)){aiSetStatus('aiVisionStatus',i18t('Camera đã mở nhưng chưa có hình. ')+info,true);aiHint(i18t('Camera đã mở nhưng chưa có hình. Thử tắt/bật lại, đổi camera trước/sau, hoặc đóng ứng dụng khác đang dùng camera.'),true);v.play().catch(dwarn)}
 else aiSetStatus('aiVisionStatus',i18t('Camera đang hoạt động · ')+info)},1500)}
function aiStopCamera(){if(aiVisionTimer)clearTimeout(aiVisionTimer);aiVisionTimer=0;if(aiCamera)aiCamera.getTracks().forEach(t=>t.stop());aiCamera=null;aiSyncMiniCam();$('aiVideo').srcObject=null;$('aiVideo').parentElement.classList.remove('live');const b=$('aiCameraToggle');if(b){b.textContent=i18t('Bật camera');b.classList.add('primary');b.classList.remove('secondary');b.setAttribute('aria-pressed','false')}aiSetStatus('aiVisionStatus',i18t('Camera đã tắt'))}
async function aiLoadMediaPipe(){if(aiMp)return aiMp;let mod=null;try{mod=await import('./vendor/mediapipe/vision_bundle.mjs')}catch(localErr){try{mod=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs')}catch(remoteErr){throw new Error(i18t('Chưa có MediaPipe. Hãy tải tài nguyên AI trong Models khi có Internet hoặc cài vendor/mediapipe theo hướng dẫn.'))}}aiMp=mod;return mod}
async function aiEnsureHand(){if(aiHandTask)return;const m=await aiLoadMediaPipe();let wasm='./vendor/mediapipe/wasm';let model='./vendor/mediapipe/gesture_recognizer.task';try{const r=await fetch(model,{method:'HEAD'});if(!r.ok)throw 0}catch(_){wasm='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';model=AI_GESTURE_URL}const files=await m.FilesetResolver.forVisionTasks(wasm);try{aiHandTask=await m.GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numHands:2})}catch(_){aiHandTask=await m.GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2})}}
async function aiEnsureFace(){if(aiFaceTask)return;const m=await aiLoadMediaPipe();let wasm='./vendor/mediapipe/wasm';let model='./vendor/mediapipe/face_landmarker.task';try{const r=await fetch(model,{method:'HEAD'});if(!r.ok)throw 0}catch(_){wasm='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';model='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'}const files=await m.FilesetResolver.forVisionTasks(wasm);try{aiFaceTask=await m.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',numFaces:2,outputFaceBlendshapes:true})}catch(_){aiFaceTask=await m.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',numFaces:2,outputFaceBlendshapes:true})}}
function aiBrightness(video){const c=document.createElement('canvas');c.width=32;c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(video,0,0,32,24);const d=x.getImageData(0,0,32,24).data;let sum=0;for(let i=0;i<d.length;i+=4)sum+=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;return sum/(d.length/4)*100}
async function aiVisionLoop(){if(!aiCamera||aiVisionBusy)return;aiVisionBusy=true;try{const v=$('aiVideo'),now=performance.now();if(aiVisionOptions.brightness){const b=aiBrightness(v);$('aiBrightnessValue').textContent=b.toFixed(1)+'%';aiActiveTransition('vision_brightness_dark',b<35,'dark',Math.max(0,1-b/100));aiActiveTransition('vision_brightness_bright',b>65,'bright',Math.max(0,b/100))}
 if(aiVisionOptions.classifier&&aiVisionModel&&aiVisionModel.method!==AIVX.METHOD)$('aiVisionPrediction').textContent=i18t('Model cũ: hãy training lại');
 else if(aiVisionOptions.classifier&&aiVisionModel&&v.videoWidth){await aiEnsureEmbedder();aiVisionStep(aivxDecide(aiVisionModel,aiEmbedSource(v,v.videoWidth,v.videoHeight),aivxAdj(aiConfig.visionSens??.75)))}
 if(aiVisionOptions.hand){if(!aiHandTask)await aiEnsureHand();const r=aiHandTask.recognizeForVideo(v,now),found=new Map();(r.gestures||[]).forEach(gs=>{const c=gs&&gs[0];if(c&&c.categoryName!=='None'&&c.score>=.6&&(found.get(c.categoryName)||0)<c.score)found.set(c.categoryName,c.score)});$('aiHandValue').textContent=r.landmarks&&r.landmarks.length?(found.size?[...found.keys()].join(', '):i18t('Có tay, chưa rõ cử chỉ')):i18t('Không phát hiện');AI_GESTURES.forEach(x=>aiHold('vision_hand_'+x,found.has(x),x,found.get(x)||.8))}
 if(aiVisionOptions.face){if(!aiFaceTask)await aiEnsureFace();const r=aiFaceTask.detectForVideo(v,now),f=r.faceBlendshapes?.[0]?.categories||[];const get=n=>f.find(x=>x.categoryName===n)?.score||0;const left=get('eyeBlinkLeft'),right=get('eyeBlinkRight'),mouth=get('jawOpen');$('aiFaceValue').textContent=r.faceLandmarks?.length?i18t2("Mắt trái {0}% · mắt phải {1}% · miệng {2}%",[(left*100).toFixed(0),(right*100).toFixed(0),(mouth*100).toFixed(0)]):i18t('Không phát hiện khuôn mặt');aiActiveTransition('vision_eye_left_closed',left>.55,'closed',left);aiActiveTransition('vision_eye_left_open',left<=.55,'open',1-left);aiActiveTransition('vision_eye_right_closed',right>.55,'closed',right);aiActiveTransition('vision_eye_right_open',right<=.55,'open',1-right);aiActiveTransition('vision_mouth_open',mouth>.55,'open',mouth);aiActiveTransition('vision_mouth_closed',mouth<=.55,'closed',1-mouth);aiActiveTransition('vision_face_detected',!!r.faceLandmarks?.length,'detected',1)}
 }catch(e){aiSetStatus('aiVisionStatus',e.message,true);console.warn(e);if(aiVisionOptions.classifier&&!aiEmbedder){aiVisionOptions.classifier=false;$('aiUseClassifier').checked=false}if(aiVisionOptions.hand&&!aiHandTask){aiVisionOptions.hand=false;$('aiUseHand').checked=false}if(aiVisionOptions.face&&!aiFaceTask){aiVisionOptions.face=false;$('aiUseFace').checked=false}}finally{aiVisionBusy=false;if(aiCamera)aiVisionTimer=setTimeout(aiVisionLoop,160)}}
function aiApplyVisionOptions(){aiVisionOptions={hand:$('aiUseHand').checked,face:$('aiUseFace').checked,brightness:$('aiUseBrightness').checked,classifier:$('aiUseClassifier').checked};if(aiVisionOptions.hand||aiVisionOptions.face||aiVisionOptions.brightness||aiVisionOptions.classifier){if(!aiCamera)aiStartCamera().catch(e=>aiSetStatus('aiVisionStatus',e.message,true));else aiVisionLoop()}else if(aiVisionTimer){clearTimeout(aiVisionTimer);aiVisionTimer=0}}

