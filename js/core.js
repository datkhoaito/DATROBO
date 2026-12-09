const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dwarn=e=>console.warn(i18t('[DAT ROBO] bỏ qua lỗi:'),e);   /* thay cho catch rỗng: lỗi vẫn hiện trong Console để dễ truy vết */
i18nApplyStatic();
