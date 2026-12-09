/* ===== Block tuỳ chỉnh (thêm/sửa block ở đây) ===== */
/* Block Chương trình: cảnh báo khi dùng nhiều hơn một block (phần lặp của các block sẽ được nối chung một vòng lặp) */
Blockly.Extensions.register('esp32_program_check',function(){this.setOnChange(function(){if(!this.workspace||this.isInFlyout||this.workspace.isFlyout)return;
 const n=this.workspace.getBlocksByType('esp32_program',false).filter(x=>x.isEnabled()).length;
 this.setWarningText(n>1?i18t('Chỉ nên dùng một block Chương trình: phần lặp của các block còn lại được nối vào cùng một vòng lặp.'):null)})});
Blockly.common.defineBlocksWithJsonArray([
 {type:"esp32_program",message0:i18t("thiết lập (chạy 1 lần) %1 %2"),args0:[{type:"input_dummy"},{type:"input_statement",name:"SETUP"}],message1:i18t("lặp mãi mãi %1 %2"),args1:[{type:"input_dummy"},{type:"input_statement",name:"LOOP"}],colour:"#16a34a",tooltip:i18t("Block Chương trình gồm 2 phần: Thiết lập chạy 1 lần lúc bắt đầu, rồi Lặp mãi mãi chạy liên tục. Block đặt ngoài cũng được coi là phần thiết lập."),extensions:["esp32_program_check"]},
 {type:"esp32_forever",message0:i18t("lặp mãi mãi %1 %2"),args0:[{type:"input_dummy"},{type:"input_statement",name:"DO"}],colour:"#22c55e"},
 {type:"esp32_pin_write",message0:i18t("đặt chân GPIO %1 ở mức %2"),args0:[{type:"field_number",name:"PIN",value:2,min:0,max:39,precision:1},{type:"field_dropdown",name:"VALUE",options:[[i18t("CAO (1)"),"1"],[i18t("THẤP (0)"),"0"]]}],previousStatement:null,nextStatement:null,colour:"#ef4444"},
 {type:"esp32_pin_read",message0:i18t("đọc chân GPIO %1"),args0:[{type:"field_number",name:"PIN",value:4,min:0,max:39,precision:1}],output:"Number",colour:"#60a5fa"},
 {type:"esp32_delay",message0:i18t("chờ %1 giây"),args0:[{type:"input_value",name:"SEC",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#22c55e"},
 {type:"ctl_value",message0:"%1",args0:[{type:"field_dropdown",name:"V",options:[[i18t("giá trị thanh trượt"),"val"],["x joystick","jx"],["y joystick","jy"],[i18t("tốc độ joystick"),"spd"]]}],output:"Number",colour:"#60a5fa",tooltip:i18t("Chỉ dùng trong code của thanh trượt hoặc joystick")},
 {type:"ble_on_recv",message0:i18t("khi nhận dữ liệu Bluetooth %1 %2"),args0:[{type:"input_dummy"},{type:"input_statement",name:"DO"}],colour:"#e11d8a",tooltip:i18t("Chạy mỗi khi ESP32 nhận một chuỗi qua BLE")},
 {type:"ble_data",message0:i18t("dữ liệu Bluetooth nhận được"),output:"String",colour:"#e11d8a",tooltip:i18t("Chỉ dùng bên trong khối: khi nhận dữ liệu Bluetooth")},
 {type:"ble_send",message0:i18t("gửi chuỗi %1 qua bluetooth"),args0:[{type:"input_value",name:"TXT"}],previousStatement:null,nextStatement:null,colour:"#e11d8a"},
 {type:"ble_connected",message0:i18t("đã kết nối bluetooth"),output:"Boolean",colour:"#e11d8a"},
 {type:"ble_name",message0:i18t("đặt tên Bluetooth là %1"),args0:[{type:"field_input",name:"N",text:"DAT-ROBO"}],previousStatement:null,nextStatement:null,colour:"#e11d8a",tooltip:i18t("Tên hiện khi quét Bluetooth (tối đa 29 ký tự)")},
 {type:"serial_println",message0:i18t("in ra Serial %1 (xuống dòng)"),args0:[{type:"input_value",name:"V"}],previousStatement:null,nextStatement:null,colour:"#0f2a4a"},
 {type:"serial_print",message0:i18t("in ra Serial %1 (không xuống dòng)"),args0:[{type:"input_value",name:"V"}],previousStatement:null,nextStatement:null,colour:"#0f2a4a"},
 {type:"io_config",message0:i18t("cấu hình chân GPIO %1 là %2"),args0:[{type:"field_number",name:"PIN",value:2,min:0,max:39,precision:1},{type:"field_dropdown",name:"MODE",options:[[i18t("ngõ ra"),"Pin.OUT"],[i18t("ngõ vào"),"Pin.IN"],[i18t("ngõ vào kéo lên"),"Pin.IN, Pin.PULL_UP"],[i18t("ngõ vào kéo xuống"),"Pin.IN, Pin.PULL_DOWN"],[i18t("ngõ ra hở cực máng (open-drain)"),"Pin.OPEN_DRAIN"]]}],previousStatement:null,nextStatement:null,colour:"#b32424"},
 {type:"io_toggle",message0:i18t("đảo mức chân GPIO %1"),args0:[{type:"field_number",name:"PIN",value:2,min:0,max:39,precision:1}],previousStatement:null,nextStatement:null,colour:"#b32424"},
 {type:"io_adc",message0:i18t("đọc analog chân %1 (0-4095)"),args0:[{type:"field_number",name:"PIN",value:34,min:0,max:39,precision:1}],output:"Number",colour:"#b32424"},
 {type:"io_pwm",message0:i18t("xuất PWM chân %1 tần số %2 Hz độ rộng %3 %%"),args0:[{type:"field_number",name:"PIN",value:5,min:0,max:39,precision:1},{type:"input_value",name:"FREQ",check:"Number"},{type:"input_value",name:"DUTY",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#b32424"},
 {type:"dev_input",message0:i18t("đọc chuỗi nhập từ Console"),output:"String",colour:"#3a3a3a",tooltip:i18t("Chờ bạn gõ một dòng trong Console rồi Enter")},
 {type:"dev_background",message0:i18t("chạy nền %1 %2"),args0:[{type:"input_dummy"},{type:"input_statement",name:"DO"}],colour:"#3a3a3a",tooltip:i18t("Khối đứng riêng: các lệnh bên trong chạy ở một luồng riêng song song chương trình chính")},
 {type:"dev_reset",message0:i18t("khởi động lại thiết bị"),previousStatement:null,nextStatement:null,colour:"#3a3a3a"},
 {type:"dev_ticks",message0:i18t("thời gian đã chạy (ms)"),output:"Number",colour:"#3a3a3a"},
 {type:"dev_delay_ms",message0:i18t("chờ %1 mili giây"),args0:[{type:"input_value",name:"MS",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#3a3a3a"},
 {type:"bt_send_num",message0:i18t("gửi số %1 qua bluetooth"),args0:[{type:"input_value",name:"N",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#e11d8a"},
 {type:"bt_send_kv",message0:i18t("gửi %1 = %2 qua bluetooth"),args0:[{type:"input_value",name:"K"},{type:"input_value",name:"V",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#e11d8a"},
 {type:"bt_on_num",message0:i18t("khi nhận được số %1"),args0:[{type:"input_statement",name:"DO"}],message1:i18t("qua bluetooth"),colour:"#e11d8a",tooltip:i18t("Giá trị nhận được là khối: số nhận được")},
 {type:"bt_on_str",message0:i18t("khi nhận được chuỗi %1"),args0:[{type:"input_statement",name:"DO"}],message1:i18t("qua bluetooth"),colour:"#e11d8a",tooltip:i18t("Giá trị nhận được là khối: chuỗi nhận được")},
 {type:"bt_on_kv",message0:i18t("khi nhận được tên = giá trị %1"),args0:[{type:"input_statement",name:"DO"}],message1:i18t("qua bluetooth"),colour:"#e11d8a",tooltip:i18t("Nhận chuỗi dạng ten=giatri. Dùng khối: tên nhận được, giá trị nhận được")},
 {type:"bt_on_connect",message0:i18t("khi kết nối bluetooth %1"),args0:[{type:"input_statement",name:"DO"}],colour:"#e11d8a"},
 {type:"bt_on_disconnect",message0:i18t("khi bị ngắt kết nối bluetooth %1"),args0:[{type:"input_statement",name:"DO"}],colour:"#e11d8a"},
 {type:"bt_val",message0:"%1",args0:[{type:"field_dropdown",name:"V",options:[[i18t("số nhận được"),"so"],[i18t("chuỗi nhận được"),"chuoi"],[i18t("tên nhận được"),"ten"],[i18t("giá trị nhận được"),"gia_tri"]]}],output:null,colour:"#e11d8a"},
 {type:"bt_app_btn",message0:i18t("nút %1 trên app"),args0:[{type:"field_dropdown",name:"K",options:[["↑","U"],["↓","D"],["←","L"],["→","R"],["A","a"],["B","b"],["C","c"],["D","d"]]}],output:"Boolean",colour:"#e11d8a",tooltip:i18t("Đúng khi đang giữ nút tương ứng trên app (mũi tên hoặc nút A B C D)")},
 {type:"bt_disconnect",message0:i18t("ngắt kết nối bluetooth"),previousStatement:null,nextStatement:null,colour:"#e11d8a"},
 {type:"iot_wifi_connect",message0:i18t("kết nối WiFi tên %1 mật khẩu %2"),args0:[{type:"input_value",name:"SSID"},{type:"input_value",name:"PW"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Chờ tối đa 15 giây")},
 {type:"iot_wifi_ok",message0:i18t("đã kết nối WiFi"),output:"Boolean",colour:"#0891b2"},
 {type:"iot_wifi_ip",message0:i18t("địa chỉ IP của thiết bị"),output:"String",colour:"#0891b2"},
 {type:"iot_mqtt_connect",message0:i18t("kết nối MQTT máy chủ %1 cổng %2 ID %3"),args0:[{type:"input_value",name:"SV"},{type:"input_value",name:"PORT",check:"Number"},{type:"input_value",name:"CID"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Cần WiFi đã kết nối. Thư viện umqtt.simple có sẵn trong firmware ESP32 hoặc cài bằng mip")},
 {type:"iot_mqtt_pub",message0:i18t("gửi MQTT chủ đề %1 nội dung %2"),args0:[{type:"input_value",name:"TOPIC"},{type:"input_value",name:"MSG"}],previousStatement:null,nextStatement:null,colour:"#0891b2"},
 {type:"iot_mqtt_sub",message0:i18t("khi nhận MQTT chủ đề %1 %2"),args0:[{type:"input_value",name:"TOPIC"},{type:"input_statement",name:"DO"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Đặt sau khối kết nối MQTT. Dùng khối: thông điệp MQTT")},
 {type:"iot_msg",message0:i18t("thông điệp MQTT"),output:"String",colour:"#0891b2"},
 {type:"iot_mqtt_check",message0:i18t("kiểm tra tin nhắn MQTT"),previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Đặt trong vòng lặp để nhận tin nhắn")},
 {type:"iot_fb_config",message0:i18t("cấu hình Firebase URL %1 token %2"),args0:[{type:"input_value",name:"URL"},{type:"input_value",name:"AUTH"}],previousStatement:null,nextStatement:null,colour:"#0891b2",tooltip:i18t("Realtime Database, ví dụ https://ten-du-an-default-rtdb.firebaseio.com")},
 {type:"iot_fb_set",message0:i18t("Firebase ghi đường dẫn %1 giá trị %2"),args0:[{type:"input_value",name:"PATH"},{type:"input_value",name:"VAL"}],previousStatement:null,nextStatement:null,colour:"#0891b2"},
 {type:"iot_fb_get",message0:i18t("Firebase đọc đường dẫn %1"),args0:[{type:"input_value",name:"PATH"}],output:null,colour:"#0891b2"},
 {type:"xe_move",message0:i18t("xe %1 tốc độ %2 %%"),args0:[{type:"field_dropdown",name:"DIR",options:[[i18t("tiến"),"F"],[i18t("lùi"),"B"],[i18t("rẽ trái"),"L"],[i18t("rẽ phải"),"R"],[i18t("vòng trái (tiến)"),"FL"],[i18t("vòng phải (tiến)"),"FR"],[i18t("dừng"),"S"]]},{type:"input_value",name:"SPD",check:"Number"}],previousStatement:null,nextStatement:null, colour:"#14b8a6",tooltip:i18t("M1 là bánh trái, M2 là bánh phải")},
 {type:"xe_motor",message0:i18t("động cơ %1 tốc độ %2 (-100 đến 100)"),args0:[{type:"field_dropdown",name:"M",options:[[i18t("M1 (trái)"),"0"],[i18t("M2 (phải)"),"1"]]},{type:"input_value",name:"SPD",check:"Number"}],inputsInline:true,previousStatement:null,nextStatement:null,colour:"#14b8a6"},
 {type:"xe_stop",message0:i18t("dừng xe"),previousStatement:null,nextStatement:null,colour:"#14b8a6"},
 {type:"xe_joystick",message0:i18t("lái xe theo joystick x %1 y %2"),args0:[{type:"input_value",name:"X",check:"Number"},{type:"input_value",name:"Y",check:"Number"}],inputsInline:true,previousStatement:null,nextStatement:null,colour:"#14b8a6",tooltip:i18t("x, y từ -100 đến 100: y đi tới/lùi, x rẽ. Tự trộn tốc độ hai bánh, có vùng chết nhỏ")},
 {type:"xe_config",message0:i18t("cấu hình động cơ: M1 chân %1 %2 M2 chân %3 %4 kiểu %5"),args0:[{type:"field_number",name:"A1",value:26,min:0,max:39,precision:1},{type:"field_number",name:"B1",value:27,min:0,max:39,precision:1},{type:"field_number",name:"A2",value:14,min:0,max:39,precision:1},{type:"field_number",name:"B2",value:12,min:0,max:39,precision:1},{type:"field_dropdown",name:"MODE",options:[[i18t("2 chân PWM (IN1/IN2)"),"dir2"],[i18t("chân PWM + chân hướng"),"pwm_dir"]]}],previousStatement:null,nextStatement:null,colour:"#14b8a6",tooltip:i18t("Mặc định M1 = 26,27 và M2 = 14,12. Chỉ cần dùng khi đấu chân khác")},
 {type:"xe_servo",message0:i18t("servo chân %1 xoay góc %2 (0-180)"),args0:[{type:"field_number",name:"PIN",value:18,min:0,max:39,precision:1},{type:"input_value",name:"ANG",check:"Number"}],inputsInline:true,previousStatement:null,nextStatement:null,colour:"#14b8a6"},
 {type:"xe_servo270",message0:i18t("servo (270°) chân %1 xoay góc %2 (0-270)"),args0:[{type:"field_number",name:"PIN",value:18,min:0,max:39,precision:1},{type:"input_value",name:"ANG",check:"Number"}],inputsInline:true,previousStatement:null,nextStatement:null,colour:"#14b8a6"},
 {type:"xe_servo360",message0:i18t("servo (360°) chân %1 quay tốc độ %2 (-100 đến 100)"),args0:[{type:"field_number",name:"PIN",value:18,min:0,max:39,precision:1},{type:"input_value",name:"SPD",check:"Number"}],inputsInline:true,previousStatement:null,nextStatement:null,colour:"#14b8a6"},
 {type:"io_digital_write",message0:i18t("xuất tín hiệu chân GPIO %1 ở mức %2"),args0:[{type:"field_number",name:"PIN",value:2,min:0,max:39,precision:1},{type:"input_value",name:"VAL"}],previousStatement:null,nextStatement:null,colour:"#b32424",tooltip:i18t("Bật/tắt chân ngõ ra. Có thể thay ô bật/tắt bằng biến hoặc khối lôgic")},
 {type:"io_onoff",message0:"%1",args0:[{type:"field_dropdown",name:"V",options:[[i18t("bật"),"1"],[i18t("tắt"),"0"]]}],output:"Boolean",colour:"#3b82f6"},
 {type:"io_analog_write",message0:i18t("xuất analog chân %1 giá trị %2 (0-255)"),args0:[{type:"field_number",name:"PIN",value:5,min:0,max:39,precision:1},{type:"input_value",name:"VAL",check:"Number"}],previousStatement:null,nextStatement:null,colour:"#b32424",tooltip:i18t("Giống analogWrite: dùng PWM 1000 Hz, giá trị 0-255")},
 {type:"math_str_to_num",message0:i18t("đổi chuỗi thành số %1"),args0:[{type:"input_value",name:"TEXT"}],output:"Number",colour:"#4f46e5"},
 {type:"math_map",message0:i18t("đổi số %1"),args0:[{type:"input_value",name:"V",check:"Number",align:"RIGHT"}],message1:i18t("trong khoảng từ %1"),args1:[{type:"input_value",name:"FMIN",check:"Number",align:"RIGHT"}],message2:i18t("đến %1"),args2:[{type:"input_value",name:"FMAX",check:"Number",align:"RIGHT"}],message3:i18t("sang khoảng từ %1"),args3:[{type:"input_value",name:"TMIN",check:"Number",align:"RIGHT"}],message4:i18t("đến %1"),args4:[{type:"input_value",name:"TMAX",check:"Number",align:"RIGHT"}],inputsInline:false,output:"Number",colour:"#4f46e5"},
 {type:"ctl_wait_until",message0:i18t("chờ cho đến khi %1"),args0:[{type:"input_value",name:"COND",check:"Boolean"}],previousStatement:null,nextStatement:null,colour:"#22c55e"},
 {type:"ctl_for_char",message0:i18t("với mỗi ký tự %1 trong chuỗi %2 %3 %4"),args0:[{type:"field_variable",name:"VAR",variable:i18t("ký tự")},{type:"input_value",name:"TEXT"},{type:"input_dummy"},{type:"input_statement",name:"DO"}],previousStatement:null,nextStatement:null,colour:"#22c55e"},
 {type:"dev_info",message0:i18t("hiện thông tin %1"),args0:[{type:"input_value",name:"V"}],previousStatement:null,nextStatement:null,colour:"#ef4444",tooltip:i18t("In ra Serial và hiện lên khung kéo thả bằng nhân vật đang nói chuyện")}]);
Blockly.Msg.TEXT_PRINT_TITLE=i18t('in ra cửa sổ Serial %1');
try{const lt=Blockly.libraryBlocks.loops.loopTypes;if(lt&&lt.add)['esp32_forever','esp32_program','ctl_for_char'].forEach(t=>lt.add(t))}catch(e){dwarn(e)}   /* cho phép "thoát vòng lặp" trong vòng lặp tự tạo */
const P=Blockly.Python,F=P.forBlock;
F.esp32_forever=(b,g)=>'while True:\n'+(g.statementToCode(b,'DO')||g.PASS);
/* Chương trình = phần thiết lập chạy 1 lần (sinh tại chỗ, cùng các block đặt ngoài) + phần lặp được gom xuống cuối, trong parts() */
F.esp32_program=(b,g)=>{const first=b.getInputTargetBlock('SETUP'),setup=first?g.blockToCode(first):'';(P.loop_||(P.loop_=[])).push(g.statementToCode(b,'LOOP')||g.PASS);return typeof setup==='string'?setup:''};
F.esp32_pin_write=(b,g)=>{g.definitions_.io_pin=PINH;return `pin_xuat(${b.getFieldValue('PIN')}, ${b.getFieldValue('VALUE')})\n`};
F.esp32_pin_read=(b,g)=>{g.definitions_.io_pin=PINH;return [`pin_doc(${b.getFieldValue('PIN')})`,P.ORDER_FUNCTION_CALL]};
F.esp32_delay=(b,g)=>{g.definitions_.import_time='import time';return `time.sleep(${g.valueToCode(b,'SEC',P.ORDER_NONE)||'1'})\n`};
F.ctl_value=b=>[b.getFieldValue('V'),P.ORDER_ATOMIC];
F.ble_on_recv=(b,g)=>{g.definitions_.ble_khi_nhan='def ble_khi_nhan(du_lieu):\n'+(g.statementToCode(b,'DO')||g.PASS);return ''};
F.ble_data=()=>['du_lieu',P.ORDER_ATOMIC];
F.ble_send=(b,g)=>{g.definitions_.ble_gui="def ble_gui(t):\n  if ble_conn is not None:\n    ble.gatts_notify(ble_conn, tx, (str(t) + '\\n').encode())";return `ble_gui(${g.valueToCode(b,'TXT',P.ORDER_NONE)||"''"})\n`};
F.ble_connected=()=>['(ble_conn is not None)',P.ORDER_ATOMIC];
F.ble_name=b=>{P.definitions_.ble_ten='ble_ten = '+JSON.stringify(b.getFieldValue('N'));return ''};
F.serial_println=(b,g)=>`print(${g.valueToCode(b,'V',P.ORDER_NONE)||"''"})\n`;
F.serial_print=(b,g)=>`print(${g.valueToCode(b,'V',P.ORDER_NONE)||"''"}, end='')\n`;
F.io_config=(b,g)=>{g.definitions_.io_pin=PINH;return `pin_cfg(${b.getFieldValue('PIN')}, ${b.getFieldValue('MODE')})\n`};
F.io_toggle=(b,g)=>{g.definitions_.io_pin=PINH;return `pin_dao(${b.getFieldValue('PIN')})\n`};
F.io_adc=(b,g)=>{g.definitions_.import_pin='from machine import Pin';g.definitions_.io_adc="from machine import ADC\ndef adc_doc(n):\n  a = ADC(Pin(n))\n  a.atten(ADC.ATTN_11DB)\n  return a.read()";return [`adc_doc(${b.getFieldValue('PIN')})`,P.ORDER_FUNCTION_CALL]};
F.io_pwm=(b,g)=>{g.definitions_.io_pin=PINH;g.definitions_.io_pwm=PWMH;return `pwm_xuat(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'FREQ',P.ORDER_NONE)||1000}, ${g.valueToCode(b,'DUTY',P.ORDER_NONE)||50})\n`};
F.dev_input=()=>['input()',P.ORDER_FUNCTION_CALL];
F.dev_background=(b,g)=>{g.definitions_.import_thread='import _thread';const n='chay_nen_'+b.id.replace(/[^A-Za-z0-9]/g,'');
 g.definitions_[n]='def '+n+'():\n'+gl(b,g)+(g.statementToCode(b,'DO')||g.PASS);(P.bg_||(P.bg_=[])).push(`_thread.start_new_thread(${n}, ())`);return ''};
F.dev_reset=(b,g)=>{g.definitions_.import_machine='import machine';return 'machine.reset()\n'};
F.dev_ticks=(b,g)=>{g.definitions_.import_time='import time';return ['time.ticks_ms()',P.ORDER_FUNCTION_CALL]};
F.dev_delay_ms=(b,g)=>{g.definitions_.import_time='import time';return `time.sleep_ms(${g.valueToCode(b,'MS',P.ORDER_NONE)||100})\n`};
const GUI="def ble_gui(t):\n  if ble_conn is not None:\n    ble.gatts_notify(ble_conn, tx, (str(t) + '\\n').encode())";
const btHat=(name,par)=>(b,g)=>{g.definitions_[name]='def '+name+'('+par+'):\n'+(g.statementToCode(b,'DO')||g.PASS);return ''};
F.bt_on_num=btHat('bt_nhan_so','so');F.bt_on_str=btHat('bt_nhan_chuoi','chuoi');F.bt_on_kv=btHat('bt_nhan_kv','ten, gia_tri');
F.bt_on_connect=btHat('bt_khi_ket_noi','');F.bt_on_disconnect=btHat('bt_khi_ngat','');
F.bt_val=b=>[b.getFieldValue('V'),P.ORDER_ATOMIC];
F.bt_app_btn=b=>[`(nut_app == '${b.getFieldValue('K')}')`,P.ORDER_ATOMIC];
F.bt_disconnect=()=>"if ble_conn is not None: ble.gap_disconnect(ble_conn)\n";
F.bt_send_num=(b,g)=>{g.definitions_.ble_gui=GUI;return `ble_gui(${g.valueToCode(b,'N',P.ORDER_NONE)||0})\n`};
F.bt_send_kv=(b,g)=>{g.definitions_.ble_gui=GUI;return `ble_gui(str(${g.valueToCode(b,'K',P.ORDER_NONE)||"''"}) + '=' + str(${g.valueToCode(b,'V',P.ORDER_NONE)||0}))\n`};
const vc=(b,g,n,d)=>g.valueToCode(b,n,P.ORDER_NONE)||d;
const WIFI=`import network, time
def wifi_ket_noi(ssid, pw):
  w = network.WLAN(network.STA_IF)
  w.active(True)
  if not w.isconnected():
    w.connect(ssid, pw)
    t = time.ticks_ms()
    while not w.isconnected() and time.ticks_diff(time.ticks_ms(), t) < 15000:
      time.sleep_ms(200)
  return w.isconnected()
def wifi_ok():
  return network.WLAN(network.STA_IF).isconnected()
def wifi_ip():
  return network.WLAN(network.STA_IF).ifconfig()[0]`;
const MQTT=`_mq = None
_mq_cb = {}
def _mq_nhan(t, m):
  t = t.decode()
  if t in _mq_cb: _mq_cb[t](m.decode())
def mqtt_ket_noi(server, port, cid):
  global _mq
  from umqtt.simple import MQTTClient
  _mq = MQTTClient(cid, server, port)
  _mq.set_callback(_mq_nhan)
  _mq.connect()
def mqtt_gui(topic, msg):
  if _mq: _mq.publish(topic, str(msg))
def mqtt_dang_ky(topic, f):
  _mq_cb[topic] = f
  if _mq: _mq.subscribe(topic)
def mqtt_kiem_tra():
  if _mq: _mq.check_msg()`;
const FB=`_fb_url = ''
_fb_auth = ''
def firebase_cau_hinh(url, auth):
  global _fb_url, _fb_auth
  _fb_url = url.rstrip('/')
  _fb_auth = auth
def _fb_dich(path):
  return _fb_url + '/' + path.strip('/') + '.json' + (('?auth=' + _fb_auth) if _fb_auth else '')
def _fb_rq():
  try:
    import urequests as rq
  except ImportError:
    import requests as rq
  return rq
def firebase_ghi(path, value):
  import json
  r = _fb_rq().put(_fb_dich(path), data=json.dumps(value))
  r.close()
def firebase_doc(path):
  import json
  r = _fb_rq().get(_fb_dich(path))
  try:
    return json.loads(r.text)
  finally:
    r.close()`;
F.iot_wifi_connect=(b,g)=>{g.definitions_.iot_wifi=WIFI;return `wifi_ket_noi(${vc(b,g,'SSID',"''")}, ${vc(b,g,'PW',"''")})\n`};
F.iot_wifi_ok=(b,g)=>{g.definitions_.iot_wifi=WIFI;return ['wifi_ok()',P.ORDER_FUNCTION_CALL]};
F.iot_wifi_ip=(b,g)=>{g.definitions_.iot_wifi=WIFI;return ['wifi_ip()',P.ORDER_FUNCTION_CALL]};
F.iot_mqtt_connect=(b,g)=>{g.definitions_.iot_mqtt=MQTT;return `mqtt_ket_noi(${vc(b,g,'SV',"''")}, ${vc(b,g,'PORT',1883)}, ${vc(b,g,'CID',"'dat-robo'")})\n`};
F.iot_mqtt_pub=(b,g)=>{g.definitions_.iot_mqtt=MQTT;return `mqtt_gui(${vc(b,g,'TOPIC',"''")}, ${vc(b,g,'MSG',"''")})\n`};
F.iot_mqtt_sub=(b,g)=>{g.definitions_.iot_mqtt=MQTT;const n='mqtt_cb_'+b.id.replace(/[^A-Za-z0-9]/g,'');g.definitions_[n]='def '+n+'(thong_diep):\n'+(g.statementToCode(b,'DO')||g.PASS);return `mqtt_dang_ky(${vc(b,g,'TOPIC',"''")}, ${n})\n`};
F.iot_msg=()=>['thong_diep',P.ORDER_ATOMIC];
F.iot_mqtt_check=(b,g)=>{g.definitions_.iot_mqtt=MQTT;return 'mqtt_kiem_tra()\n'};
F.iot_fb_config=(b,g)=>{g.definitions_.iot_fb=FB;return `firebase_cau_hinh(${vc(b,g,'URL',"''")}, ${vc(b,g,'AUTH',"''")})\n`};
F.iot_fb_set=(b,g)=>{g.definitions_.iot_fb=FB;return `firebase_ghi(${vc(b,g,'PATH',"''")}, ${vc(b,g,'VAL',0)})\n`};
F.iot_fb_get=(b,g)=>{g.definitions_.iot_fb=FB;return [`firebase_doc(${vc(b,g,'PATH',"''")})`,P.ORDER_FUNCTION_CALL]};
const XE=`from machine import Pin, PWM
_xe = {'m': [[26, 27], [14, 12]], 'mode': 'dir2', 'p': {}}
def xe_cau_hinh(a1, b1, a2, b2, mode):
  _xe['m'] = [[a1, b1], [a2, b2]]
  _xe['mode'] = mode
  _xe['p'] = {}
def _xe_pwm(n, d):
  p = _xe['p'].get(n)
  if p is None:
    p = _xe['p'][n] = PWM(Pin(n), freq=1000, duty_u16=0)
  p.duty_u16(int(d * 655.35))
def _xe_hg(n, v):
  p = _xe['p'].get(n)
  if p is None:
    p = _xe['p'][n] = Pin(n, Pin.OUT)
  p.value(v)
def dong_co(i, t):
  t = max(-100, min(100, t))
  a, b = _xe['m'][i]
  d = abs(t)
  if _xe['mode'] == 'dir2':
    if t >= 0:
      _xe_pwm(a, d)
      _xe_pwm(b, 0)
    else:
      _xe_pwm(a, 0)
      _xe_pwm(b, d)
  else:
    _xe_pwm(a, d)
    _xe_hg(b, 1 if t < 0 else 0)
def xe_dung():
  dong_co(0, 0)
  dong_co(1, 0)
def xe_move(h, t):
  if h == 'F': l, r = t, t
  elif h == 'B': l, r = -t, -t
  elif h == 'L': l, r = -t, t
  elif h == 'R': l, r = t, -t
  elif h == 'FL': l, r = t * 0.4, t
  elif h == 'FR': l, r = t, t * 0.4
  else: l, r = 0, 0
  dong_co(0, l)
  dong_co(1, r)
def xe_joy(x, y):
  if abs(x) < 8: x = 0
  if abs(y) < 8: y = 0
  dong_co(0, y + x)
  dong_co(1, y - x)
_sv = {}
def _sv_duty(n, us):
  p = _sv.get(n)
  if p is None:
    p = _sv[n] = PWM(Pin(n), freq=50)
  p.duty_u16(int(us / 20000 * 65535))
def servo_goc(n, g, mx):
  g = max(0, min(mx, g))
  _sv_duty(n, 500 + g / mx * 2000)
def servo_quay(n, t):
  t = max(-100, min(100, t))
  _sv_duty(n, 1500 + t * 5)`;
F.xe_move=(b,g)=>{g.definitions_.xe_lib=XE;return `xe_move('${b.getFieldValue('DIR')}', ${g.valueToCode(b,'SPD',P.ORDER_NONE)||'50'})\n`};
F.xe_motor=(b,g)=>{g.definitions_.xe_lib=XE;return `dong_co(${b.getFieldValue('M')}, ${g.valueToCode(b,'SPD',P.ORDER_NONE)||0})\n`};
F.xe_stop=(b,g)=>{g.definitions_.xe_lib=XE;return 'xe_dung()\n'};
F.xe_joystick=(b,g)=>{g.definitions_.xe_lib=XE;return `xe_joy(${g.valueToCode(b,'X',P.ORDER_NONE)||0}, ${g.valueToCode(b,'Y',P.ORDER_NONE)||0})\n`};
F.xe_config=(b,g)=>{g.definitions_.xe_lib=XE;g.definitions_.xe_cfg=`xe_cau_hinh(${b.getFieldValue('A1')}, ${b.getFieldValue('B1')}, ${b.getFieldValue('A2')}, ${b.getFieldValue('B2')}, '${b.getFieldValue('MODE')}')`;return ''};
F.xe_servo=(b,g)=>{g.definitions_.xe_lib=XE;return `servo_goc(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'ANG',P.ORDER_NONE)||90}, 180)\n`};
F.xe_servo270=(b,g)=>{g.definitions_.xe_lib=XE;return `servo_goc(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'ANG',P.ORDER_NONE)||135}, 270)\n`};
F.xe_servo360=(b,g)=>{g.definitions_.xe_lib=XE;return `servo_quay(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'SPD',P.ORDER_NONE)||0})\n`};
const PINH=`from machine import Pin
_pins = {}
def pin_cfg(n, m, p=None):
  _pins[n] = Pin(n, m, p) if p is not None else Pin(n, m)
def pin_doc(n):
  if n not in _pins: _pins[n] = Pin(n, Pin.IN)
  return _pins[n].value()
def pin_xuat(n, v):
  if n not in _pins: _pins[n] = Pin(n, Pin.OUT)
  _pins[n].value(1 if v else 0)
def pin_dao(n):
  if n not in _pins: _pins[n] = Pin(n, Pin.OUT)
  _pins[n].value(0 if _pins[n].value() else 1)`;
const PWMH=`from machine import PWM
_pwms = {}
def pwm_xuat(n, f, d):
  p = _pwms.get(n)
  if p is None:
    p = _pwms[n] = PWM(Pin(n), freq=int(f))
  elif p.freq() != int(f):
    p.freq(int(f))
  p.duty_u16(max(0, min(65535, int(d * 655.35))))`;
const gl=(b,g)=>{try{const v=Blockly.Variables.allUsedVarModels(b.workspace).map(m=>g.getVariableName(m.getId()));return v.length?'  global '+v.join(', ')+'\n':''}catch(e){return ''}};
const vname=(b,g)=>g.getVariableName?g.getVariableName(b.getFieldValue('VAR')):g.nameDB_.getName(b.getFieldValue('VAR'),'VARIABLE');
F.io_digital_write=(b,g)=>{g.definitions_.io_pin=PINH;return `pin_xuat(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'VAL',P.ORDER_NONE)||'False'})\n`};
F.io_onoff=b=>[b.getFieldValue('V')==='1'?'True':'False',P.ORDER_ATOMIC];
F.io_analog_write=(b,g)=>{g.definitions_.io_pin=PINH;g.definitions_.io_pwm=PWMH;g.definitions_.io_analog="def analog_xuat(n, v):\n  pwm_xuat(n, 1000, max(0, min(255, v)) / 2.55)";return `analog_xuat(${b.getFieldValue('PIN')}, ${g.valueToCode(b,'VAL',P.ORDER_NONE)||0})\n`};
F.math_str_to_num=(b,g)=>{g.definitions_.math_chuoi_so="def chuoi_sang_so(x):\n  try:\n    return int(x)\n  except ValueError:\n    return float(x)";return [`chuoi_sang_so(${g.valueToCode(b,'TEXT',P.ORDER_NONE)||"'0'"})`,P.ORDER_FUNCTION_CALL]};
F.math_map=(b,g)=>{g.definitions_.math_map="def map_so(x, a, b, c, d):\n  if b == a: return c\n  return (x - a) * (d - c) / (b - a) + c";return [`map_so(${vc(b,g,'V',0)}, ${vc(b,g,'FMIN',0)}, ${vc(b,g,'FMAX',1023)}, ${vc(b,g,'TMIN',0)}, ${vc(b,g,'TMAX',100)})`,P.ORDER_FUNCTION_CALL]};
F.ctl_wait_until=(b,g)=>{g.definitions_.import_time='import time';return `while not (${g.valueToCode(b,'COND',P.ORDER_NONE)||'True'}):\n  time.sleep_ms(10)\n`};
F.ctl_for_char=(b,g)=>`for ${vname(b,g)} in str(${g.valueToCode(b,'TEXT',P.ORDER_NONE)||"''"}):\n`+(g.statementToCode(b,'DO')||g.PASS);
F.dev_info=(b,g)=>{g.definitions_.dev_info="def hien_thong_tin(v):\n  print('\\x1f' + str(v))";return `hien_thong_tin(${g.valueToCode(b,'V',P.ORDER_NONE)||"''"})\n`};
const shd=(ty,f)=>({shadow:{type:ty,fields:f}}),bk=(type,o={})=>({kind:"block",type,...o}),num=n=>shd("math_number",{NUM:n}),txt=t=>shd("text",{TEXT:t}),vget=n=>({block:{type:"variables_get",fields:{VAR:{name:n}}}});
const CATS=[[i18t("Chương trình"),"#16a34a",["esp32_program"]],[i18t("Di chuyển"),"#14b8a6",[bk("xe_move",{inputs:{SPD:num(50)}}),bk("xe_motor",{inputs:{SPD:num(50)}}),"xe_stop",
  bk("xe_joystick",{inputs:{X:num(0),Y:num(0)}}),bk("xe_servo",{inputs:{ANG:num(90)}}),bk("xe_servo270",{inputs:{ANG:num(135)}}),bk("xe_servo360",{inputs:{SPD:num(50)}}),"xe_config"]],
 [i18t("Đầu vào"),"#60a5fa",["esp32_pin_read","ctl_value"]],[i18t("Hiệu ứng"),"#ef4444",["esp32_pin_write",bk("dev_info",{inputs:{V:txt(i18t("xin chào"))}})]],
 [i18t("Vòng lặp"),"#22c55e",[bk("controls_repeat_ext",{inputs:{TIMES:num(10)}}),"controls_whileUntil",
  bk("controls_for",{fields:{VAR:{name:"i"}},inputs:{FROM:num(1),TO:num(10),BY:num(1)}}),
  bk("ctl_for_char",{fields:{VAR:{name:i18t("ký tự")}},inputs:{TEXT:txt("abc")}}),
  "controls_flow_statements",bk("esp32_delay",{inputs:{SEC:num(1)}}),"ctl_wait_until"]],
 [i18t("Lôgic"),"#3b82f6",["controls_if","logic_compare","logic_operation","logic_boolean"]],
 [i18t("Tính toán"),"#4f46e5",[bk("math_number",{fields:{NUM:0}}),"math_str_to_num",bk("math_arithmetic",{inputs:{A:num(1),B:num(1)}}),
  bk("math_random_int",{inputs:{FROM:num(1),TO:num(100)}}),"math_random_float",bk("math_single",{inputs:{NUM:num(9)}}),bk("math_trig",{inputs:{NUM:num(45)}}),
  bk("math_number_property",{inputs:{NUMBER_TO_CHECK:num(0)}}),bk("math_round",{inputs:{NUM:num(3.1)}}),bk("math_modulo",{inputs:{DIVIDEND:num(64),DIVISOR:num(10)}}),
  bk("math_map",{inputs:{V:num(0),FMIN:num(0),FMAX:num(1023),TMIN:num(0),TMAX:num(100)}})]],
 [i18t("Chữ viết"),"#34d399",["text",bk("text_join",{extraState:{itemCount:2}}),bk("text_append",{fields:{VAR:{name:i18t("vật")}},inputs:{TEXT:txt("")}}),
  bk("text_length",{inputs:{VALUE:txt("abc")}}),bk("text_isEmpty",{inputs:{VALUE:txt("")}}),bk("text_indexOf",{inputs:{VALUE:vget("text"),FIND:txt("abc")}}),
  bk("text_charAt",{inputs:{VALUE:vget("text")}}),bk("text_getSubstring",{inputs:{STRING:vget("text")}}),bk("text_changeCase",{inputs:{TEXT:txt("abc")}}),
  bk("text_trim",{inputs:{TEXT:txt("abc")}}),bk("text_print",{inputs:{TEXT:txt("abc")}})]]];
const mk=c=>({colourPrimary:c,colourSecondary:Blockly.utils.colour.blend('#ffffff',c,.3),colourTertiary:Blockly.utils.colour.blend('#000000',c,.2)});
/* Block có sẵn của Blockly cũng đổi sang đúng màu danh mục */
const THEME=Blockly.Theme.defineTheme('ide',{base:Blockly.Themes.Classic,fontStyle:{family:'system-ui,"Segoe UI",sans-serif',weight:'600',size:12},blockStyles:{loop_blocks:mk('#22c55e'),logic_blocks:mk('#3b82f6'),math_blocks:mk('#4f46e5'),text_blocks:mk('#34d399'),variable_blocks:mk('#f59e0b'),variable_dynamic_blocks:mk('#f59e0b'),procedure_blocks:mk('#a43fb5'),list_blocks:mk('#6d3fb8')}});
let LIBCATS=[],LIBS=[],cur,ed,edTarget;
const ADV=[[i18t("Hàm"),"#a43fb5",null,"PROCEDURE"],
 ["Serial","#0f2a4a",[{kind:"block",type:"serial_println",inputs:{V:shd("text",{TEXT:i18t("xin chào")})}},{kind:"block",type:"serial_print",inputs:{V:shd("text",{TEXT:i18t("xin chào")})}}]],
 [i18t("Danh sách"),"#6d3fb8",[{kind:"block",type:"lists_create_with",extraState:{itemCount:0}},"lists_create_with",
  {kind:"block",type:"lists_repeat",inputs:{NUM:shd("math_number",{NUM:5})}},"lists_length","lists_isEmpty","lists_indexOf","lists_getIndex","lists_setIndex","lists_getSublist",
  {kind:"block",type:"lists_split",inputs:{DELIM:shd("text",{TEXT:","})}},"lists_sort"]],
 ["Bluetooth","#e11d8a",["ble_name","ble_connected",
  {kind:"block",type:"bt_send_num",inputs:{N:shd("math_number",{NUM:0})}},{kind:"block",type:"ble_send",inputs:{TXT:shd("text",{TEXT:""})}},
  {kind:"block",type:"bt_send_kv",inputs:{K:shd("text",{TEXT:""}),V:shd("math_number",{NUM:0})}},
  "bt_on_num","bt_on_str","bt_on_kv","bt_on_connect","bt_on_disconnect","bt_val","bt_app_btn","bt_disconnect"]],
 [i18t("Chân cắm"),"#b32424",["io_config",bk("io_digital_write",{inputs:{VAL:shd("io_onoff",{V:"1"})}}),"esp32_pin_read","io_toggle","io_adc",bk("io_analog_write",{inputs:{VAL:num(128)}}),bk("io_pwm",{inputs:{FREQ:num(1000),DUTY:num(50)}})]],
 [i18t("Thiết bị"),"#3a3a3a",["dev_input","dev_background","dev_reset","dev_ticks",{kind:"block",type:"dev_delay_ms",inputs:{MS:shd("math_number",{NUM:100})}}]],
 ["IoT","#0891b2",[{kind:"block",type:"iot_wifi_connect",inputs:{SSID:shd("text",{TEXT:"ten-wifi"}),PW:shd("text",{TEXT:"mat-khau"})}},"iot_wifi_ok","iot_wifi_ip",
  {kind:"block",type:"iot_mqtt_connect",inputs:{SV:shd("text",{TEXT:"broker.hivemq.com"}),PORT:shd("math_number",{NUM:1883}),CID:shd("text",{TEXT:"dat-robo"})}},
  {kind:"block",type:"iot_mqtt_pub",inputs:{TOPIC:shd("text",{TEXT:"datrobo/nhiet-do"}),MSG:shd("text",{TEXT:"25"})}},
  {kind:"block",type:"iot_mqtt_sub",inputs:{TOPIC:shd("text",{TEXT:"datrobo/den"})}},"iot_msg","iot_mqtt_check",
  {kind:"block",type:"iot_fb_config",inputs:{URL:shd("text",{TEXT:"https://ten-du-an-default-rtdb.firebaseio.com"}),AUTH:shd("text",{TEXT:""})}},
  {kind:"block",type:"iot_fb_set",inputs:{PATH:shd("text",{TEXT:"nhiet_do"}),VAL:shd("math_number",{NUM:25})}},
  {kind:"block",type:"iot_fb_get",inputs:{PATH:shd("text",{TEXT:"nhiet_do"})}}]]];
const BIEN=[i18t("Biến"),"#f59e0b",null,"VARIABLE"];
const ALL=()=>[...CATS,BIEN,...ADV,...LIBCATS];
const tbx=()=>({kind:"categoryToolbox",contents:ALL().map(c=>c[3]?{kind:"category",name:c[0],colour:c[1],custom:c[3]}:c[2]?{kind:"category",name:c[0],colour:c[1],contents:c[2].map(t=>typeof t=="string"?{kind:"block",type:t}:t)}:{kind:"category",name:c[0],colour:c[1],custom:"VARIABLE"})});
const edBox=t=>({...t,contents:t.contents.map(c=>c.name===CATS[0][0]?{...c,contents:[]}:c)});   /* trình soạn code widget không dùng block Chương trình; giữ danh mục để chỉ số các danh mục không lệch */
let TOOLBOX=tbx();
function requestLandscape(){try{if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(dwarn);}catch(e){dwarn(e)}}
addEventListener('pointerdown',requestLandscape,{once:true,passive:true});
