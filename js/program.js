/* ===== Cấu trúc Chương trình: thiết lập + lặp ===== */
function addProgramBlock(){const b=makeBlock('esp32_program');b.moveBy(35,35);return b}
/* Chuyển block 'lặp mãi mãi' cũ sang block Chương trình: các block đứng riêng phía trên vào phần thiết lập, thân vòng lặp vào phần lặp.
   Block lệnh nằm dưới vòng lặp cũ (trước đây không bao giờ chạy) được tắt để giữ nguyên hành vi. */
function migrateProgram(){
 const tops=ws.getTopBlocks(true),olds=tops.filter(b=>b.type==='esp32_forever');
 if(!olds.length)return null;
 const first=olds[0],fi=tops.indexOf(first);
 const above=tops.slice(0,fi).filter(b=>b.previousConnection),below=tops.slice(fi+1).filter(b=>b.previousConnection);
 let disabled=0;
 Blockly.Events.disable();
 try{
  const pts=[first,...above].map(b=>b.getRelativeToSurfaceXY());
  const prog=ws.newBlock('esp32_program');prog.initSvg();prog.render();
  prog.moveBy(Math.min(...pts.map(p=>p.x)),Math.min(...pts.map(p=>p.y)));
  const body=first.getInputTargetBlock('DO');
  if(body)prog.getInput('LOOP').connection.connect(body.previousConnection);
  let last=null;
  for(const blk of above){
   try{
    if(!last)prog.getInput('SETUP').connection.connect(blk.previousConnection);
    else if(last.nextConnection)last.nextConnection.connect(blk.previousConnection);
    else continue;
    last=blk;while(last.getNextBlock())last=last.getNextBlock();
   }catch(e){dwarn(e)}
  }
  first.dispose(false);
  const dead=[...olds.slice(1),...below];
  dead.forEach(b=>{for(let c=b;c;c=c.getNextBlock()){if(c.isEnabled()){c.setEnabled(false);disabled++}}});
 }finally{Blockly.Events.enable()}
 return {disabled}}
function migrateProgramLog(){const r=migrateProgram();if(!r)return;
 log(i18t('[Dự án] Đã chuyển block "lặp mãi mãi" cũ sang block Chương trình (thiết lập + lặp).\n'));
 if(r.disabled)log(i18t2("[Dự án] {0} block nằm dưới vòng lặp cũ (trước đây không bao giờ chạy) đã được tắt để giữ nguyên hành vi.\n",[r.disabled]))}
/* ===== Ví dụ và hướng dẫn học tập ===== */
function makeBlock(type,fields={}){const b=ws.newBlock(type);Object.entries(fields).forEach(([k,v])=>b.setFieldValue(String(v),k));b.initSvg();b.render();return b}
function connectValue(parent,input,child){const c=parent.getInput(input).connection;if(c&&child.outputConnection)c.connect(child.outputConnection)}
