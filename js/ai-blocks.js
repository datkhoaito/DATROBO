/* ===== Blockly AI event blocks: AI runs in browser, handler runs on ESP32 ===== */
Blockly.Blocks.ai_when_event={init:function(){this.appendDummyInput().appendField(i18t('khi nhận sự kiện AI ID')).appendField(new Blockly.FieldTextInput('voice_cmd_001'), 'EVENT');this.appendStatementInput('DO').appendField(i18t('thực hiện'));this.setColour('#7c3aed');this.setTooltip(i18t('ID phải trùng với Event ID trong AI Studio. Nội dung chạy trên ESP32 khi trình duyệt gửi sự kiện qua BLE.'))}};
/* Khối chọn từ danh sách: lớp ảnh / lệnh giọng nói lấy từ AI Studio (có bản nhớ trong localStorage để mở lại dự án vẫn thấy đúng) */
const AI_NAMES_KEY='datrobo_ai_names';
function aiNamesCache(){try{return JSON.parse(localStorage.getItem(AI_NAMES_KEY)||'{}')}catch(e){return{}}}
function aiNameList(kind){let live=[];try{live=(kind==='classes'?aiConfig.classes:aiConfig.commands).filter(c=>!c.reserved).map(c=>[c.name,c.id])}catch(e){dwarn(e)}
 const list=live.length?live:(aiNamesCache()[kind]||[]);return list.length?list:[[kind==='classes'?i18t('(chưa có lớp: tạo trong AI Studio)'):i18t('(chưa có lệnh: tạo trong AI Studio)'),'']]}
function aiCacheNames(){try{localStorage.setItem(AI_NAMES_KEY,JSON.stringify({classes:aiConfig.classes.filter(c=>!c.reserved).map(c=>[c.name,c.id]),commands:aiConfig.commands.filter(c=>!c.reserved).map(c=>[c.name,c.id])}))}catch(e){dwarn(e)}}
const AI_GESTURE_OPTS=[[i18t('✋ Bàn tay mở'),'Open_Palm'],[i18t('✊ Nắm đấm'),'Closed_Fist'],[i18t('☝ Chỉ lên'),'Pointing_Up'],[i18t('👍 Giơ ngón cái'),'Thumb_Up'],[i18t('👎 Ngón cái xuống'),'Thumb_Down'],[i18t('✌ Chữ V'),'Victory'],[i18t('🤟 Yêu bạn'),'ILoveYou']];
const AI_SENSE_OPTS=[[i18t('mắt trái nhắm'),'vision_eye_left_closed'],[i18t('mắt trái mở'),'vision_eye_left_open'],[i18t('mắt phải nhắm'),'vision_eye_right_closed'],[i18t('mắt phải mở'),'vision_eye_right_open'],[i18t('miệng mở'),'vision_mouth_open'],[i18t('miệng ngậm'),'vision_mouth_closed'],[i18t('thấy khuôn mặt'),'vision_face_detected'],[i18t('trời tối'),'vision_brightness_dark'],[i18t('trời sáng'),'vision_brightness_bright']];
const aiWhenBlock=(label,field,opts,tip)=>({init:function(){this.appendDummyInput().appendField(label).appendField(new Blockly.FieldDropdown(typeof opts==='function'?function(){return opts()}:opts),field);this.appendStatementInput('DO').appendField(i18t('thực hiện'));this.setColour('#7c3aed');this.setTooltip(tip)}});
Blockly.Blocks.ai_when_see=aiWhenBlock(i18t('khi camera thấy'),'CLASS',()=>aiNameList('classes'),i18t('Chạy trên ESP32 khi AI Studio nhận ra lớp ảnh này. Cần bật “Gửi sự kiện AI xuống ESP32 qua BLE”.'));
Blockly.Blocks.ai_when_voice=aiWhenBlock(i18t('khi nghe lệnh'),'CMD',()=>aiNameList('commands'),i18t('Chạy trên ESP32 khi AI Studio nghe đúng lệnh giọng nói này.'));
Blockly.Blocks.ai_when_gesture=aiWhenBlock(i18t('khi cử chỉ tay là'),'GESTURE',AI_GESTURE_OPTS,i18t('Chạy trên ESP32 khi camera thấy cử chỉ tay này.'));
Blockly.Blocks.ai_when_sense=aiWhenBlock('khi','SENSE',AI_SENSE_OPTS,i18t('Mắt, miệng, khuôn mặt hoặc độ sáng từ camera.'));
Blockly.Blocks.ai_event_value={init:function(){this.appendDummyInput().appendField(i18t('giá trị sự kiện AI'));this.setOutput(true,'String');this.setColour('#8b5cf6')}};
Blockly.Blocks.ai_event_confidence={init:function(){this.appendDummyInput().appendField(i18t('độ tin cậy sự kiện AI'));this.setOutput(true,'Number');this.setColour('#8b5cf6')}};
const aiGenHandler=(b,g,rawId)=>{const id=String(rawId||'').trim().replace(/[^A-Za-z0-9_-]/g,'_');if(!id)return '';const fn='ai_handler_'+id.replace(/[^A-Za-z0-9_]/g,'_');const body=g.statementToCode(b,'DO')||g.PASS;const globals=gl(b,g);g.definitions_[fn]=`def ${fn}(ai_value, ai_confidence):\n${globals}${body}`;g.aiHandlers_??=[];if(!g.aiHandlers_.some(x=>x.id===id))g.aiHandlers_.push({id,fn});return ''};
F.ai_when_event=(b,g)=>aiGenHandler(b,g,String(b.getFieldValue('EVENT')||'').trim()||'event');
F.ai_when_see=(b,g)=>{const v=b.getFieldValue('CLASS');return aiGenHandler(b,g,v?'vision_class_'+v:'')};
F.ai_when_voice=(b,g)=>aiGenHandler(b,g,b.getFieldValue('CMD'));
F.ai_when_gesture=(b,g)=>aiGenHandler(b,g,'vision_hand_'+b.getFieldValue('GESTURE'));
F.ai_when_sense=(b,g)=>aiGenHandler(b,g,b.getFieldValue('SENSE'));
F.ai_event_value=()=>['ai_value',P.ORDER_ATOMIC];F.ai_event_confidence=()=>['ai_confidence',P.ORDER_ATOMIC];
CATS.push(['AI','#7c3aed',[bk('ai_when_see'),bk('ai_when_voice'),bk('ai_when_gesture'),bk('ai_when_sense'),bk('ai_when_event'), 'ai_event_value','ai_event_confidence']]);

