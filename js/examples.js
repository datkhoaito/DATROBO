/* ===== Ví dụ: đọc từ thư mục examples/ (mỗi ví dụ một thư mục: info.json, project.json, preview) ===== */
async function runExample(info){
 const need=(info.requires||[]).filter(id=>!LIBS.some(l=>l.name===id));
 if(need.length){const libs=await loadCatalog('lib');for(const id of need){const li=libs.find(x=>x.id===id);if(!li)throw new Error(i18t('Thiếu thư viện: ')+id);await installCatalogLib(li)}}
 const r=await fetch(info.base+(info.project||'project.json'));if(!r.ok)throw new Error('HTTP '+r.status);
 const d=await r.json();if(!await openProjectData(d,L10(info.name)))return;mode(info.mode||'b')}
function openExamples(){const d=document.createElement('div');d.className='cat-wrap';
 const p=document.createElement('p'),grid=document.createElement('div'),er=document.createElement('div');
 p.style.margin='0 0 8px';p.textContent=i18t('Chọn ví dụ để nạp vào vùng soạn thảo. Ví dụ cần thư viện sẽ tự thêm thư viện đó.');
 grid.className='cat-grid';grid.textContent=i18t('Đang tải…');er.className='er';d.append(p,grid,er);
 modal(i18t('Kho chương trình mẫu'),d,()=>true,i18t('Xong'));
 loadCatalog('examples').then(list=>{grid.innerHTML='';list.forEach(info=>{
  const b=catButton(i18t('Mở'),async()=>{er.textContent='';try{await runExample(info);$('dlg').style.display='none'}catch(e){er.textContent=i18t('Không mở được ví dụ: ')+e.message}});
  grid.appendChild(catalogCard(info,[b],(info.requires&&info.requires.length)?i18t('Cần thư viện: ')+info.requires.join(', '):''))})
 }).catch(e=>{dwarn(e);grid.textContent=i18t('Không tải được danh sách. Hãy kiểm tra kết nối hoặc thư mục lib/.')})}
