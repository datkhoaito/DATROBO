/* Sinh code: trả về [danh sách import/def, thân code] không kèm phần finish mặc định */
function parts(x){const f=P.finish;P.finish=c=>c;P.bg_=[];P.aiHandlers_=[];P.loop_=[];try{let b=P.workspaceToCode(x);const lp=P.loop_||[];if(lp.length){if(b&&!b.endsWith('\n'))b+='\n';b+='while True:\n'+lp.map(t=>t.endsWith('\n')?t:t+'\n').join('')}return[Object.values(P.definitions_||{}),(P.bg_.length?P.bg_.join('\n')+'\n':'')+b,[...(P.aiHandlers_||[])]]}finally{P.finish=f;P.bg_=[];P.aiHandlers_=[];P.loop_=[]}}
function hparts(s){const h=new Blockly.Workspace();try{Blockly.serialization.workspaces.load(s,h);return parts(h)}finally{h.dispose()}}
/* Phần chương trình trên ESP32 nhận lệnh "idThanhPhan:nộiDung" qua BLE và gọi hàm xử lý tương ứng */
const BLE=D=>`import bluetooth, machine
try:
  import dr
except ImportError:
  dr = None
nut_app = ''
ai_value = ''
ai_confidence = 0.0
AI_HANDLERS = globals().get('AI_HANDLERS', {})
ble_conn = None
rxb = ''

def _so(v):
  try: return int(v)
  except ValueError:
    try: return float(v)
    except ValueError: return v

def _ai_handle(p):
  global ai_value, ai_confidence
  ai_id, _, payload = p.partition(':')
  ai_value, _, conf = payload.partition(':')
  try: ai_confidence = float(conf)
  except ValueError: ai_confidence = 0.0
  handler = AI_HANDLERS.get(ai_id)
  if handler: handler(ai_value, ai_confidence)

def xu_ly(c):
  global nut_app
  if c[:1] == '#':
    if c == '#reset': machine.reset()
    elif c.startswith('#name '):
      f = open('ble_name.txt', 'w'); f.write(c[6:].strip()[:20]); f.close(); machine.reset()
    return
  i, _, p = c.partition(':')
  if i == 'AI':
    try:
      import micropython
      micropython.schedule(_ai_handle, p)
    except Exception:
      _ai_handle(p)
    return
${D.join('\n')}
  if i[:1] == 'w' and p in ('U', 'D', 'L', 'R', 'S', 'a', 'b', 'c', 'd'): nut_app = '' if p == 'S' else p
  if len(c) > 2 and c[0] == 'w' and c[1].isdigit() and ':' in c: return
  if 'ble_khi_nhan' in globals(): ble_khi_nhan(c)
  if '=' in c:
    k, _, v = c.partition('=')
    if 'bt_nhan_kv' in globals(): bt_nhan_kv(k, _so(v))
    return
  n = _so(c)
  if 'bt_nhan_chuoi' in globals(): bt_nhan_chuoi(c)
  if 'bt_nhan_so' in globals() and not isinstance(n, str): bt_nhan_so(n)

def _rx(d):
  global rxb
  rxb += d.decode()
  while '\\n' in rxb:
    c, rxb = rxb.split('\\n', 1)
    if c.strip(): xu_ly(c.strip())

def _conn(h):
  global ble_conn
  ble_conn = h
  if 'bt_khi_ket_noi' in globals(): bt_khi_ket_noi()

def _disc():
  global ble_conn
  ble_conn = None
  if 'bt_khi_ngat' in globals(): bt_khi_ngat()

if dr:
  ble = dr.ble
  tx = dr.tx
  ble_conn = dr.conn
  dr.on_conn = _conn
  dr.on_disc = _disc
  dr.hook = _rx
else:
  ble = bluetooth.BLE(); ble.active(True)
  try: ble.config(mtu=247)
  except Exception: pass
  U = bluetooth.UUID('6E400001-B5A3-F393-E0A9-E50E24DCCA9E')
  TX = (bluetooth.UUID('6E400003-B5A3-F393-E0A9-E50E24DCCA9E'), bluetooth.FLAG_NOTIFY)
  RX = (bluetooth.UUID('6E400002-B5A3-F393-E0A9-E50E24DCCA9E'), bluetooth.FLAG_WRITE | bluetooth.FLAG_WRITE_NO_RESPONSE)
  ((tx, rx),) = ble.gatts_register_services(((U, (TX, RX)),))
  try: ble.gatts_set_buffer(rx, 256, True)
  except TypeError: ble.gatts_set_buffer(rx, 256)
  adv = bytes([2, 1, 6, 17, 7]) + bytes.fromhex('9ECADC240EE5A9E093F3A3B50100406E')
  try: _n = open('ble_name.txt').read().strip()
  except OSError: _n = ''
  _n = (_n or (ble_ten if 'ble_ten' in globals() else 'DAT-ROBO')).encode()
  resp = bytes([len(_n) + 1, 9]) + _n
  def irq(ev, data):
    if ev == 1: _conn(data[0])
    elif ev == 2:
      ble.gap_advertise(100000, adv, resp_data=resp)
      _disc()
    elif ev == 3: _rx(ble.gatts_read(rx))
  ble.irq(irq)
  ble.gap_advertise(100000, adv, resp_data=resp)`;
function gen(){if($('manual').checked)return;const defs=[],H=[],D=[];
 W.forEach(w=>EV[w.type].forEach(([k,t,par,arg])=>{const s=w.code&&w.code[k];let r;if(s&&s.blocks){try{r=hparts(s)}catch(e){return}}else if(s&&s.empty)return;else if(DEFB[w.type]&&DEFB[w.type][k]&&W.find(x=>x.type===w.type)===w)r=hparts(DEFB[w.type][k]);else return;
  if(!r[1].trim())return;defs.push(...r[0]);
  H.push(`def h_${w.id}_${k}(${par||''}):\n`+r[1].replace(/^/gm,'  '));
  D.push(`  if i=='${w.id}'${par?'':` and p=='${k}'`}: h_${w.id}_${k}(${arg||''})`)}));
 const m=parts(ws);
 if(m[2]&&m[2].length){const pairs=m[2].map(x=>`${JSON.stringify(x.id)}: ${x.fn}`).join(', ');defs.push(`AI_HANDLERS = {${pairs}}`)}
 $('py').value=[[...new Set([...m[0],...defs])].join('\n'),H.join('\n\n'),BLE(D),m[1]].filter(x=>x.trim()).join('\n\n');
 $('cnt').textContent=i18t('Số block: ')+ws.getAllBlocks(false).length;saveAuto()}
ws.addChangeListener(e=>{if(!e.isUiEvent)gen();saveAuto()});addEventListener('resize',()=>Blockly.svgResize(ws));
$('manual').onchange=()=>{if(!$('manual').checked)gen();saveAuto()};

