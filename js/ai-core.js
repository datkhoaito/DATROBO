/* ===== AI Studio implementation ===== */
/* ================= DAT ROBO AI STUDIO =================
 * Local-first AI modules. No audio/video is uploaded to a server.
 * Custom image classifier is a lightweight visual-feature k-NN MVP.
 * Voice is a fixed-command acoustic-template classifier, not free dictation.
 */
const AI_DB_NAME='datrobo_ai_studio',AI_DB_VERSION=1;
let aiDB=null,aiConfig={classes:[],commands:[{id:'voice_background',name:i18t('Không có lệnh / Background'),reserved:true}],voiceThreshold:0.65,voiceSens:0.75,visionSens:0.75};
let aiCamera=null,aiVisionTimer=0,aiMp=null,aiHandTask=null,aiFaceTask=null,aiVisionBusy=false;
let aiVisionOptions={hand:false,face:false,brightness:false,classifier:false};
let aiVisionModel=null,aiVoiceModel=null,aiLastStates={},aiEventTimes={},aiEventLog=[];
let aiVoiceStream=null,aiVoiceContext=null,aiVoiceProcessor=null,aiVoiceSource=null,aiVoiceRing=[],aiVoiceLastRun=0,aiVoiceBusy=false,aiVoiceCandidate='',aiVoiceCandidateCount=0,aiVoiceLastFire=0,aiVoiceLatchedId='';
let aiRecordStream=null,aiRecordTimer=0,aiRecordAutoStop=0,aiRecordRaf=0,aiVoiceAnalyser=null,aiVoiceRaf=0,aiRecordedUrl=null,aiRecorder=null;
const aiNow=()=>new Date().toLocaleTimeString();
const aiUid=p=>p+'_'+(crypto.randomUUID?crypto.randomUUID().replace(/-/g,'').slice(0,12):Math.random().toString(36).slice(2,14));
const aiSlug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,28)||'item';
function aiOpenDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error(i18t('Trình duyệt không hỗ trợ IndexedDB')));return}const q=indexedDB.open(AI_DB_NAME,AI_DB_VERSION);q.onupgradeneeded=()=>{const d=q.result;['meta','visionSamples','voiceSamples','models'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id'})})};q.onsuccess=()=>{aiDB=q.result;resolve(aiDB)};q.onerror=()=>reject(q.error||new Error(i18t('Không mở được IndexedDB')))})}
function aiStore(name,mode='readonly'){return aiDB.transaction(name,mode).objectStore(name)}
function aiReq(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function aiGetAll(store){return aiReq(aiStore(store).getAll())}
async function aiGet(store,id){return aiReq(aiStore(store).get(id))}
async function aiPut(store,value){return aiReq(aiStore(store,'readwrite').put(value))}
async function aiDelete(store,id){return aiReq(aiStore(store,'readwrite').delete(id))}
async function aiLoadConfig(){const c=await aiGet('meta','config');if(c)aiConfig={...aiConfig,...c};if(!aiConfig.classes.some(x=>x.reserved))aiConfig.classes.unshift({id:'vision_background',name:i18t('Không có gì / Nền'),reserved:true});aiConfig.classes.forEach(x=>{if(x.id==='vision_background')x.name=i18t('Không có gì / Nền')});aiConfig.commands.forEach(x=>{if(x.id==='voice_background')x.name=i18t('Không có lệnh / Background')});aiCacheNames()}
async function aiSaveConfig(){aiCacheNames();await aiPut('meta',{id:'config',...aiConfig});$('aiDbStatus').textContent=i18t('Đã lưu cục bộ');}
function aiSetStatus(id,msg,bad=false){const e=$(id);if(!e)return;e.textContent=msg;e.classList.toggle('ai-bad',!!bad)}
function aiLog(text,kind='info'){const item={time:aiNow(),text:String(text),kind};aiEventLog.unshift(item);aiEventLog=aiEventLog.slice(0,30);const box=$('aiEventLog');if(box){box.innerHTML='';aiEventLog.forEach(x=>{const r=document.createElement('div');r.className='ai-log-row '+(x.kind==='bad'?'bad':'');const t=document.createElement('small');t.textContent=x.time;const s=document.createElement('span');s.textContent=x.text;r.append(t,s);box.append(r)})}}
function aiEventIdLabel(id){return `<code>${String(id).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</code>`}
async function aiEmitEvent(id,value,confidence=1){const now=Date.now(),key=id+':'+String(value);if(aiEventTimes[key]&&now-aiEventTimes[key]<1400)return;aiEventTimes[key]=now;const conf=Math.max(0,Math.min(1,Number(confidence)||0));aiLog(`AI event ${id} = ${value} (${Math.round(conf*100)}%)`);if(!$('aiBridgeToggle')?.checked)return;if(via!=='ble'){aiSetStatus('aiBridgeStatus',i18t('Cần kết nối ESP32 bằng BLE để gửi sự kiện.'),true);return}try{const v=String(value).replace(/[:\r\n]/g,'_').slice(0,80);await send(`AI:${id}:${v}:${conf.toFixed(3)}\n`);aiSetStatus('aiBridgeStatus',i18t('Đã gửi sự kiện qua BLE'))}catch(e){aiSetStatus('aiBridgeStatus',i18t('Gửi sự kiện lỗi: ')+e.message,true)}}
function aiTransition(id,state,confidence=1){if(aiLastStates[id]===state)return;aiLastStates[id]=state;aiEmitEvent(id,state,confidence)}
function aiActiveTransition(id,active,value,confidence=1){if(active){if(aiLastStates[id]!==true){aiLastStates[id]=true;aiEmitEvent(id,value,confidence)}}else aiLastStates[id]=false}

