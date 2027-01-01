/* Formula Education: runs the site on Supabase (data, logins, files). */
(() => {
const CFG = window.FE_CFG;
const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false } });
const TK = 'fe-token';
let tok = localStorage.getItem(TK) || '';
let me = null;
const L = () => { try { return JSON.parse(localStorage.getItem('fe-lang')) === 'ru' ? 'ru' : 'kk'; } catch (e) { return 'kk'; } };
const X = {
  kk: { in: 'Кіру', reg: 'Тіркелу', login: 'Логин', loginH: 'латын әріптері, сандар, кемінде 3 таңба', pass: 'Құпиясөз', passH: 'кемінде 6 таңба', name: 'Аты-жөнің', go: 'Кіру', goReg: 'Тіркелу', wait: 'Күте тұрыңыз…', out: 'Шығу', install: 'Қосымшаны орнату',
    bad_login: 'Логин немесе құпиясөз қате.', bad_login_format: 'Логин тек латын әріптері мен сандардан тұрсын (кемінде 3 таңба).', short_pass: 'Құпиясөз кемінде 6 таңба болсын.', need_name: 'Аты-жөніңді жаз.', login_taken: 'Бұл логин бос емес, басқасын таңда.', net: 'Байланыс жоқ. Интернетті тексеріп, қайталаңыз.',
    hello: 'Сабақтарға кіру', helloS: 'Алғаш рет болсаң, «Тіркелу» бетінде логин мен құпиясөз ойлап тап. Құпиясөзді ұмытсаң, мұғалімге айт.',
    pBadge: 'Тіркелу — тегін', pTitle: 'Тіркел де, оқуды баста!', pSub: 'Химия мен ҰБТ-ға дайындықтың бәрі — бір қосымшада. Телефоннан да, компьютерден де.', pAll: 'Осының бәрі бір қосымшада', pCta: 'Тіркеліп, оқуды бастау', pHave: 'Аккаунтың бар ма? Кір де, оқуды жалғастыр.', pNew: 'Алғаш рет келдің бе? Тіркелу 1 минут қана.', pForgot: 'Құпиясөзді ұмытсаң, мұғалімге айт.', pAsk: 'Сұрақтарың болса, WhatsApp-қа жаз', pRights: 'Барлық құқықтар қорғалған.', pFollow: 'Бізді бақылаңыз', hImp: 'Маңызды', hSoon: 'ҰБТ-2027 жақын қалды', hSoonS: 'Дайындықты ертеңге қалдырма', hT1: 'Химиядан ҰБТ-ға онлайн дайындық — ', hT2: 'бәрі бір қосымшада', hGo: 'Тегін тіркелу', hSchool: 'Formula Education онлайн оқу орталығы', hForm: 'Тіркел де, оқуды баста', hFormS: 'Аккаунт ашу 1 минут алады. Логин мен құпиясөз ойлап тап.',
    pF: ['Видеосабақтар', 'Тесттер', 'Тапсырмалар', 'ҰБТ сұрақтары', 'Оқулықтар', 'Қатемен жұмыс', 'Қадағалаушы куратор', 'Координатор', 'Қайталауға арналған ойындар'],
    pFs: ['кез келген уақытта көр', 'білімін бірден тексер', 'үйде бекіт', 'нақты форматта дайындал', 'конспект пен материал', 'қатені талдап үйрен', 'үлгеріміңді бақылайды', 'сұрағыңа жауап береді', 'ойнап отырып қайтала'],
    acc: 'Аккаунттар', accH: 'Мұнда әкімші (мұғалім) қосасыз, оқушының ұмытқан құпиясөзін жаңартасыз. Әкімші сайттағы бәрін өңдей алады, сондықтан бұл рұқсатты тек сенімді адамдарға беріңіз.', accNew: 'Жаңа аккаунт', role: 'Рөлі', admin: 'Әкімші', student: 'Оқушы', add: 'Қосу', newPass: 'Жаңа құпиясөз', setPass: 'Құпиясөзді ауыстыру', makeAdmin: 'Әкімші ету', makeStudent: 'Оқушы ету', del: 'Жою', sure: 'Сенімдісіз бе?', done: 'Сақталды', myPass: 'Менің құпиясөзім', oldPass: 'Қазіргі құпиясөз', self_demote: 'Өзіңізді әкімшіліктен шығара алмайсыз.', denied: 'Рұқсат жоқ.', locked: 'Тым көп қате әрекет. 15 минуттан кейін қайталаңыз.', bad_code: 'Код қате.', busy: 'Қазір тіркелушілер көп. Бірнеше минуттан кейін қайталаңыз.', created: 'Тіркелген' },
  ru: { in: 'Вход', reg: 'Регистрация', login: 'Логин', loginH: 'латинские буквы и цифры, от 3 символов', pass: 'Пароль', passH: 'от 6 символов', name: 'Имя и фамилия', go: 'Войти', goReg: 'Зарегистрироваться', wait: 'Подождите…', out: 'Выйти', install: 'Установить приложение',
    bad_login: 'Неверный логин или пароль.', bad_login_format: 'Логин — только латинские буквы и цифры (от 3 символов).', short_pass: 'Пароль должен быть не короче 6 символов.', need_name: 'Впиши имя и фамилию.', login_taken: 'Этот логин занят, выбери другой.', net: 'Нет связи. Проверьте интернет и попробуйте ещё раз.',
    hello: 'Вход на уроки', helloS: 'Если ты здесь впервые, на вкладке «Регистрация» придумай логин и пароль. Если забыл пароль, скажи учителю.',
    pBadge: 'Регистрация — бесплатно', pTitle: 'Зарегистрируйся и начни учиться!', pSub: 'Всё для химии и подготовки к ЕНТ — в одном приложении. С телефона и с компьютера.', pAll: 'Всё это в одном приложении', pCta: 'Зарегистрироваться и начать', pHave: 'Уже есть аккаунт? Войди и продолжай учиться.', pNew: 'Впервые здесь? Регистрация займёт 1 минуту.', pForgot: 'Если забыл пароль, скажи учителю.', pAsk: 'Есть вопросы? Пиши в WhatsApp', pRights: 'Все права защищены.', pFollow: 'Мы в соцсетях', hImp: 'Важно', hSoon: 'ЕНТ-2027 уже скоро', hSoonS: 'Не откладывай подготовку на завтра', hT1: 'Онлайн-подготовка к ЕНТ по химии — ', hT2: 'всё в одном приложении', hGo: 'Зарегистрироваться бесплатно', hSchool: 'Онлайн учебный центр Formula Education', hForm: 'Зарегистрируйся и начни учиться', hFormS: 'Аккаунт создаётся за 1 минуту. Придумай логин и пароль.',
    pF: ['Видеоуроки', 'Тесты', 'Задания', 'Вопросы ЕНТ', 'Учебники', 'Работа над ошибками', 'Куратор', 'Координатор', 'Игры для повторения'],
    pFs: ['смотри в любое время', 'проверь себя сразу', 'закрепи дома', 'готовься в формате экзамена', 'конспекты и материалы', 'разбери и не повторяй', 'следит за успехами', 'отвечает на вопросы', 'повторяй играя'],
    acc: 'Аккаунты', accH: 'Здесь вы добавляете администраторов (учителей) и меняете забытый пароль ученика. Администратор может менять на сайте всё, давайте этот доступ только тем, кому доверяете.', accNew: 'Новый аккаунт', role: 'Роль', admin: 'Администратор', student: 'Ученик', add: 'Добавить', newPass: 'Новый пароль', setPass: 'Сменить пароль', makeAdmin: 'Сделать администратором', makeStudent: 'Сделать учеником', del: 'Удалить', sure: 'Уверены?', done: 'Сохранено', myPass: 'Мой пароль', oldPass: 'Текущий пароль', self_demote: 'Нельзя снять права администратора с себя.', denied: 'Нет доступа.', locked: 'Слишком много неверных попыток. Попробуйте через 15 минут.', bad_code: 'Неверный код.', busy: 'Сейчас много регистраций. Попробуйте через несколько минут.', created: 'Создан' }
};
const x = k => X[L()][k] ?? X.kk[k] ?? k;
const errText = e => { const m = String(e?.message || e || ''); for (const k of ['bad_login_format', 'bad_login', 'short_pass', 'need_name', 'login_taken', 'self_demote', 'denied', 'locked', 'bad_code', 'busy']) if (m.includes(k)) return x(k); return x('net'); };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function rpc(fn, args) { const { data, error } = await sb.rpc(fn, args); if (error) throw new Error(error.message); if (data && data.error) throw new Error(data.error); return data; }

/* ---------- files ---------- */
window.FE_blob = id => '_blob/' + encodeURIComponent(id);
// lesson files live in a private store; a link is given only to a signed-in account and lasts one hour
const urlCache = {};
window.FE_url = id => {
  const c = urlCache[id];
  if (c && c.at > Date.now() - 50 * 60000) return c.p;
  const p = fetch(`${CFG.url}/functions/v1/file-url`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }, body: JSON.stringify({ token: tok, id }) })
    .then(r => r.json()).then(j => { if (!j.url) throw new Error(j.error || 'file'); return j.url; })
    .catch(e => { delete urlCache[id]; throw e; });
  urlCache[id] = { p, at: Date.now() };
  return p;
};
const isAdm = () => me?.role === 'admin';
// the file itself comes encrypted with a one-time key and is opened only inside the page
const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const dataCache = new Map();
window.FE_data = id => {
  if (!dataCache.has(id)) { if (dataCache.size > 6) dataCache.delete(dataCache.keys().next().value); dataCache.set(id, loadData(id).catch(e => { dataCache.delete(id); throw e; })); }
  return dataCache.get(id).then(b => { const c = b.slice(0); c.feType = b.feType; return c; });
};
async function loadData(id) {
  const r = await fetch(`${CFG.url}/functions/v1/file-data`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }, body: JSON.stringify({ token: tok, id }) });
  if (!r.ok) throw new Error('file');
  const key = await crypto.subtle.importKey('raw', b64(r.headers.get('x-k') || ''), 'AES-CTR', false, ['decrypt']);
  const buf = await crypto.subtle.decrypt({ name: 'AES-CTR', counter: new Uint8Array(16), length: 64 }, key, await r.arrayBuffer());
  buf.feType = r.headers.get('x-t') || '';
  return buf;
}
// site mark on every page and on the video
const wmText = () => 'formula_edu.kz';
window.FE_wm = cv => {
  try {
    const g = cv.getContext('2d'), t = wmText(); if (!t) return;
    const fs = Math.max(14, Math.round(cv.width / 28));
    g.save(); g.globalAlpha = 0.13; g.fillStyle = '#7a1c2e'; g.font = `600 ${fs}px Inter, Arial, sans-serif`;
    g.translate(cv.width / 2, cv.height / 2); g.rotate(-Math.PI / 6);
    const w = g.measureText(t).width + fs * 3;
    for (let y = -cv.height; y < cv.height; y += fs * 6) for (let x = -cv.width; x < cv.width; x += w) g.fillText(t, x + ((y / (fs * 6)) % 2 ? w / 2 : 0), y);
    g.restore();
  } catch (e) {}
};
function wmLayer() {
  const d = document.createElement('div'); d.className = 'fe-wm'; d.setAttribute('aria-hidden', 'true');
  d.textContent = Array(40).fill(wmText()).join('     ');
  return d;
}
// video and "open" links get their private link here
function protect(root) {
  root.querySelectorAll('video[data-fe]:not([data-fed])').forEach(v => {
    v.dataset.fed = '1';
    v.setAttribute('controlslist', 'nodownload noremoteplayback'); v.disablePictureInPicture = true;
    v.addEventListener('contextmenu', e => e.preventDefault());
    const box = v.parentElement; if (box && !box.querySelector('.fe-wm')) { box.style.position = 'relative'; box.append(wmLayer()); }
    FE_data(v.dataset.fe).then(buf => { v.src = URL.createObjectURL(new Blob([buf], { type: buf.feType || 'video/mp4' })); }).catch(() => {});
  });
  root.querySelectorAll('a[data-fe-href]:not([data-fed])').forEach(a => {
    a.dataset.fed = '1';
    if (!isAdm()) { a.remove(); return; }
    a.addEventListener('click', e => { e.preventDefault(); const w = window.open('', '_blank'); FE_url(a.dataset.feHref).then(u => { if (w) w.location = u; }).catch(() => { if (w) w.close(); }); });
  });
}
new MutationObserver(() => protect(document)).observe(document.documentElement, { childList: true, subtree: true });
// save, print and developer-tool keys do nothing for students
document.addEventListener('keydown', e => {
  if (isAdm()) return;
  const k = (e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
  if (k === 'f12' || (c && ['s', 'p', 'u'].includes(k)) || (c && e.shiftKey && ['i', 'j', 'c'].includes(k))) { e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.pvp, video, .fe-wm')) e.preventDefault(); });
const st = document.createElement('style');
st.textContent = `.pvp canvas,video{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.fe-wm{position:absolute;inset:0;overflow:hidden;pointer-events:none;color:#fff;opacity:.16;font:600 15px/3.2 Inter,Arial,sans-serif;transform:rotate(-12deg) scale(1.3);word-spacing:8px;text-shadow:0 0 2px #000;z-index:2}
@media print{body *{display:none!important}body::after{content:'Formula Education';display:block}}
.a-tabs{justify-content:center;margin:12px 0 6px}.a-tabs button{flex:1}
.a-hint{text-align:center;margin:4px 0 10px}
.a-go{width:100%;min-height:52px;font-size:17px;box-shadow:0 8px 20px rgba(122,28,46,.3)}
.a-small{font-size:13px;margin:14px 0 0;text-align:center}
.a-wa{display:flex;align-items:center;gap:12px;margin-top:16px;padding:12px 14px;border-radius:14px;background:#25d366;color:#fff;text-decoration:none;box-shadow:0 6px 16px rgba(37,211,102,.3)}
.a-wa:hover{background:#1ebe5b}.a-wa b{display:block;font-size:15px;line-height:1.2}.a-wa small{display:block;font-size:14px;opacity:.92;font-weight:600;letter-spacing:.02em}
#top[hidden]{display:none!important}main:has(>.lp){padding:0!important;max-width:none!important;margin:0!important}
.lp{--dk:#1f1c21;--ac:#e0566d;--ac2:#7a1c2e;font-family:Inter,system-ui,sans-serif}
.lp-in{max-width:1120px;margin:0 auto;padding:0 max(4vw,16px)}
.lp-hero{background:var(--dk);color:#fff;padding:18px 0 clamp(48px,7vw,90px);position:relative;overflow:hidden}
.lp-hero::before{content:"";position:absolute;left:50%;top:-220px;width:900px;height:620px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(224,86,109,.28),transparent);pointer-events:none}
.lp-nav{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;color:#1d1a1e;border-radius:999px;padding:8px 8px 8px 22px;max-width:760px;margin:0 auto}
.lp-logo{display:inline-flex;flex-direction:column;align-items:center;line-height:1;color:#7a1c2e}.lp-logo b{font:900 26px/1 "Playfair Display",Georgia,serif}.lp-logo small{font:700 7.5px/1 "Playfair Display",Georgia,serif;letter-spacing:.42em;margin:3px 0 0 .42em}.lp-logo.light{color:#fff}
.lp-nr{display:flex;gap:6px;align-items:center}
.lp-lang{border:0;background:transparent;color:#625b63;min-height:40px;padding:6px 10px;font-size:14px}
.lp-btn{background:var(--ac2)!important;color:#fff!important;border:0!important;border-radius:999px!important;padding:8px 22px!important;min-height:42px}
.lp-h1{position:relative;font:900 clamp(30px,5.2vw,58px)/1.05 Inter,system-ui,sans-serif;text-transform:uppercase;text-align:center;letter-spacing:-.01em;margin:clamp(40px,7vw,80px) auto 30px;max-width:980px;color:#fff}
.lp-h1 em{font-style:normal;color:var(--ac)}
.lp-imp{position:relative;display:flex;align-items:center;gap:16px;max-width:460px;margin:0 auto;border:2px dashed rgba(255,255,255,.55);border-radius:18px;padding:16px 22px}
.lp-vt{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:900;text-transform:uppercase;letter-spacing:.12em;font-size:13px;color:rgba(255,255,255,.55)}
.lp-imp b{display:block;font-size:clamp(18px,2.2vw,22px);font-weight:800}.lp-imp span{display:block;opacity:.85}
.lp-cta{position:relative;display:flex!important;flex-direction:column;margin:26px auto 0;background:var(--ac)!important;color:#fff!important;border:0!important;border-radius:22px 18px 24px 16px!important;padding:14px 48px!important;font:italic 900 clamp(18px,2vw,22px)/1.15 Inter,system-ui,sans-serif!important;text-transform:uppercase;box-shadow:0 14px 34px rgba(224,86,109,.45);transform:rotate(-1.5deg);transition:transform .2s}
.lp-cta:hover{transform:rotate(0) scale(1.03)}.lp-cta small{font:500 13px/1.2 Inter,sans-serif;text-transform:none;opacity:.9;font-style:normal;margin-bottom:2px}
.lp-h2{font:900 clamp(24px,3.4vw,38px)/1.1 Inter,system-ui,sans-serif;text-transform:uppercase;text-align:center;margin:clamp(56px,8vw,96px) 0 26px;color:#fff}.lp-h2.dark{color:var(--ink);margin-top:0}
.lp-feats{list-style:none;margin:0 auto;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;max-width:1000px}
.lp-feats li{background:#fff;color:#1d1a1e;border-radius:20px;padding:18px 16px;width:calc((100% - 28px)/3);min-width:200px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .2s}
.lp-feats li:hover{transform:translateY(-4px)}
.lp-feats .ai{font-size:30px;line-height:1;margin-bottom:4px}.lp-feats b{font-size:clamp(17px,1.8vw,20px);font-weight:800;color:var(--ac2)}.lp-feats small{color:#625b63;font-size:14.5px}
.lp-form{background:var(--soft);border-radius:36px 36px 0 0;margin-top:-34px;position:relative;padding:clamp(44px,6vw,72px) 0}
.lp-sub{text-align:center;color:var(--mute);margin:-12px 0 24px}
.lp-card{max-width:480px;margin:0 auto;background:var(--card);border-radius:26px;padding:clamp(20px,3vw,32px);box-shadow:0 18px 50px rgba(0,0,0,.08)}
.lp-foot{background:var(--dk);color:rgba(255,255,255,.8);padding:34px 0;text-align:center;font-size:14px}
.lp-foot .lp-in{display:flex;flex-direction:column;align-items:center;gap:14px}.lp-foot p{margin:0}
.lp-soc{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.lp-soc a{color:#fff;text-decoration:none;font-weight:700;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:8px 18px}.lp-soc a:hover{background:rgba(255,255,255,.1)}
.lp-sec{background:var(--card);padding:clamp(48px,7vw,84px) 0}.lp-alt{background:var(--soft)}
.lp-course{display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:1000px;margin:0 auto}
.lp-cc{background:var(--soft);border-radius:26px;padding:26px}
.lp-alt .lp-cc{background:var(--card)}
.lp-num{display:flex;align-items:center;gap:14px;background:var(--ac2);color:#fff;border-radius:18px;padding:12px 18px;margin-bottom:18px}
.lp-num b{font:900 38px/1 Inter,sans-serif;opacity:.55}.lp-num span{font:900 clamp(17px,2vw,21px)/1.15 Inter,sans-serif;text-transform:uppercase}
.lp-ck{list-style:none;margin:0;padding:0;display:grid;gap:10px}.lp-ck li{display:flex;gap:10px;align-items:flex-start;line-height:1.35}.lp-ck svg{flex:none;margin-top:1px}
.lp-tar{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;max-width:1040px;margin:0 auto;align-items:stretch}
.lp-t{position:relative;background:var(--card);border:2px solid var(--line);border-radius:26px;padding:28px 22px 22px;display:flex;flex-direction:column;gap:14px}
.lp-t.hit{border-color:var(--ac);box-shadow:0 18px 44px rgba(224,86,109,.22)}
.lp-hit{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:var(--ac);color:#fff;font-weight:800;font-size:13px;border-radius:999px;padding:5px 14px;white-space:nowrap}
.lp-t h3{margin:0;font:900 26px/1.1 Inter,sans-serif;text-transform:uppercase;color:var(--ac2);text-align:center}
.lp-price{margin:0;text-align:center;font-weight:800;font-size:20px;color:var(--mute)}
.lp-t .lp-ck{flex:1}
.lp-tbtn{display:block;text-align:center;text-decoration:none;font-weight:800;border-radius:16px;padding:13px;background:var(--ac2);color:#fff}.lp-t.hit .lp-tbtn{background:var(--ac)}.lp-tbtn:hover{filter:brightness(1.08)}
.lp-rev{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:1000px;margin:0 auto}
.lp-rph{aspect-ratio:3/4;border:2px dashed var(--line);border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--mute);background:var(--soft)}.lp-rph span{font-size:34px;opacity:.6}
.lp-form{margin-top:0;border-radius:0}.lp-hero+.lp-sec{border-radius:36px 36px 0 0;margin-top:-34px;position:relative}
@media(max-width:860px){.lp-course,.lp-tar{grid-template-columns:1fr}.lp-tar{max-width:460px;gap:26px}.lp-rev{grid-template-columns:repeat(2,1fr)}}
.lp-why{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;max-width:1040px;margin:0 auto}
.lp-w{border-radius:26px;padding:26px 24px;color:#fff;min-height:220px;display:flex;flex-direction:column;gap:8px;position:relative;overflow:hidden}
.lp-w.w0{background:linear-gradient(150deg,#7a1c2e,#b03a52)}.lp-w.w1{background:linear-gradient(150deg,#e0566d,#f08a6a)}.lp-w.w2{background:linear-gradient(150deg,#2b2530,#5a3a48)}
.lp-we{font-size:44px;line-height:1;margin-bottom:6px}
.lp-w h3{margin:0;font:900 clamp(19px,2vw,23px)/1.15 Inter,sans-serif;text-transform:uppercase}.lp-w p{margin:0;opacity:.92;line-height:1.45}
.lp-w::after{content:"";position:absolute;right:-40px;bottom:-40px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.08)}
@media(max-width:860px){.lp-why{grid-template-columns:1fr 1fr}}@media(max-width:560px){.lp-why{grid-template-columns:1fr}.lp-w{min-height:0}}
@media(max-width:760px){.lp-feats li{width:calc((100% - 14px)/2);min-width:0}.lp-nav{padding-left:16px}.lp-lang{padding:6px}}
@media(max-width:420px){.lp-feats li{padding:14px 10px}.lp-feats small{font-size:13px}}
@media(prefers-reduced-motion:reduce){.lp-cta,.lp-feats li{transition:none}}`;
document.head.append(st);
const assets = {
  async upload(file) {
    const r = await fetch(`${CFG.url}/functions/v1/upload-url`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }, body: JSON.stringify({ token: tok, name: file.name }) });
    const j = await r.json();
    if (!r.ok || !j.path) throw new Error(j.error || 'upload');
    const { error } = await sb.storage.from('secure').uploadToSignedUrl(j.path, j.token, file, { contentType: file.type || 'application/octet-stream' });
    if (error) throw error;
    return { id: j.path };
  }
};

// course code is checked on the server; returns true or an error text
window.FE_redeem = async code => { try { await rpc('fe_redeem', { tok, p_code: code }); return true; } catch (e) { return errText(e); } };

// pdf.js (latest, kept on the site itself)
let pdfP = null;
window.FE_pdf = () => pdfP || (pdfP = import(new URL('vendor/pdfjs/pdf.min.mjs', location.href).href).then(lib => { lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', location.href).href; return lib; }).catch(e => { pdfP = null; throw e; }));

// PowerPoint and Word files are shown with Microsoft's free viewer
window.FE_isOffice = id => /\.(pptx?|ppsx?|docx?)$/i.test(String(id || ''));
window.FE_office = (box, id) => {
  if (!box) return;
  const f = document.createElement('iframe');
  FE_url(id).then(src => { f.src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(src) + '&wdDownloadButton=False&wdPrint=0'; }).catch(() => { box.innerHTML = '<p class="note" style="padding:20px">—</p>'; });
  f.title = 'PowerPoint';
  f.loading = 'lazy';
  f.allowFullscreen = true;
  f.setAttribute('referrerpolicy', 'no-referrer');
  f.style.cssText = 'width:100%;aspect-ratio:16/10;min-height:320px;border:0;background:#fff;display:block';
  box.replaceChildren(f);
  box.style.position = 'relative'; box.append(wmLayer());
};


// files for the Test and Homework tabs (PDF, Word, PowerPoint)
const SLOT = {
  kk: { q: 'Тест файлы (PDF, Word, PowerPoint)', h: 'Тапсырма файлы (PDF, Word, PowerPoint)', qH: 'Оқушылар бұл файлды «Тест» бөлімінде ашады. Жоғарыдағы онлайн тест өзгеріссіз қалады.', hH: 'Оқушылар бұл файлды «Тапсырма» бөлімінде ашады. Жоғарыдағы тапсырмалар өзгеріссіз қалады.', full: 'Толық экран', open: 'Жаңа бетте ашу', load: 'Жүктелуде…', rm: 'Алып тастау', upl: 'Жүктелуде…', ok: 'Жүктелді', err: 'Жүктеу сәтсіз болды', big: 'Файл 50 МБ-тан үлкен.', type: 'PDF, Word немесе PowerPoint файлы ғана қабылданады.' },
  ru: { q: 'Файл теста (PDF, Word, PowerPoint)', h: 'Файл задания (PDF, Word, PowerPoint)', qH: 'Ученики откроют этот файл во вкладке «Тест». Онлайн-тест выше остаётся как есть.', hH: 'Ученики откроют этот файл во вкладке «Задание». Задания выше остаются как есть.', full: 'Во весь экран', open: 'Открыть в новой вкладке', load: 'Загрузка…', rm: 'Убрать', upl: 'Загружается…', ok: 'Загружено', err: 'Не удалось загрузить', big: 'Файл больше 50 МБ.', type: 'Принимаются только PDF, Word или PowerPoint.' }
};
const sx = k => SLOT[L()][k];
const DOC_RE = /\.(pdf|pptx?|ppsx?|docx?)$/i;
window.FE_slot = k => `<div class="f" style="font-weight:600;margin-bottom:16px">${sx(k)}<small>${sx(k + 'H')}</small><div id="efl${k}" class="chips" style="margin:8px 0"></div><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><input type="file" id="ep${k}" accept=".pdf,.doc,.docx,.ppt,.pptx,.pps,.ppsx,application/pdf" multiple><span id="eps${k}" class="note"></span></div></div>`;
window.FE_slotInit = (k, start) => {
  const list = Array.isArray(start) ? start.filter(f => f && f.id).map(f => ({ id: f.id, name: f.name || '' })) : [];
  const box = document.getElementById('efl' + k), inp = document.getElementById('ep' + k), st = document.getElementById('eps' + k);
  const ui = () => { box.innerHTML = ''; list.forEach((f, i) => { const c = document.createElement('span'); c.className = 'chip'; c.style.cssText = 'display:inline-flex;gap:6px;align-items:center'; c.append(f.name || 'PDF'); const b = document.createElement('button'); b.type = 'button'; b.textContent = '✕'; b.setAttribute('aria-label', sx('rm')); b.style.cssText = 'min-height:30px;padding:0 8px'; b.onclick = () => { list.splice(i, 1); ui(); }; c.append(b); box.append(c); }); };
  if (box && inp) {
    ui();
    inp.onchange = async () => {
      for (const file of [...inp.files]) {
        if (!DOC_RE.test(file.name)) { st.textContent = sx('type'); continue; }
        if (file.size > 50 * 1024 * 1024) { st.textContent = sx('big'); continue; }
        st.textContent = sx('upl') + ' ' + file.name;
        try { const r = await assets.upload(file); list.push({ id: r.id, name: file.name.replace(DOC_RE, '') }); st.textContent = sx('ok'); ui(); } catch (e) { st.textContent = sx('err'); }
      }
      inp.value = '';
    };
  }
  return () => list.map(f => ({ ...f }));
};
window.FE_attach = (files, pre, render) => {
  const fs = Array.isArray(files) ? files.filter(f => f && f.id) : [];
  const pn = document.getElementById('pn');
  if (!fs.length || !pn) return;
  // with a file there is no need for the "no questions yet" note
  const only = pn.querySelector(':scope > .panel > .empty');
  if (only && only.parentElement.children.length === 1) only.parentElement.remove();
  const d = document.createElement('div');
  d.className = 'panel'; d.style.marginBottom = '18px';
  d.innerHTML = fs.map((f, i) => `<div class="pdfv" id="pv${pre}${i}"><div class="pvh"><b class="pvn">${esc(f.name || 'PDF')}</b><span class="note" id="pvc${pre}${i}"></span><button data-fs="${pre}${i}">${sx('full')}</button><a class="btn" href="#" data-fe-href="${esc(f.id)}" target="_blank" rel="noopener">${sx('open')}</a></div><div class="pvp" id="pvp${pre}${i}"><p class="note" style="padding:20px">${sx('load')}</p></div></div>`).join('');
  pn.prepend(d);
  d.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { const el = document.getElementById('pv' + b.dataset.fs); try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) {} });
  fs.forEach((f, i) => render(pre + i, f.id));
};


/* ---------- trial tests (UBT format) ---------- */
const TRX = {
  kk: { tab: 'Сынақ тест', match: 'Сәйкестік сұрақтары нөмірлері', many: 'бір немесе бірнеше жауап', on: 'Бұл сабақ — сынақ тест (ҰБТ форматы)', onH: 'Оқушылар тест файлын «Сынақ тест» бөлімінде ашады да, жауаптарды бланкке белгілейді. Баллды сервер есептейді, нәтиже рейтингке шығады. Тест файлын жоғарыдағы «Тест файлы» өрісіне қосыңыз.', key: 'Жауаптар кілті', keyH: 'Әр жолға бір сұрақ: «1 A». Сәйкестік: «31 I-3 II-1» (немесе «31 3 1»). Бірнеше жауап: «36 ACE». Кілтті оқушылар көрмейді.', multi: 'Бірнеше жауапты сұрақтар нөмірлері', optS: 'Бір жауапты: нұсқа саны', optM: 'Бірнеше жауапты: нұсқа саны', optC: 'Сәйкестік: нұсқа саны', time: 'Уақыты (минут, 0 — шексіз)', tries: 'Әрекет саны (0 — шексіз)', sum: (n, m) => `Кілтте ${n} сұрақ, ең көбі ${m} балл.`, noKey: 'Кілт әлі енгізілмеген.',
    qn: 'сұрақ', pts: 'балл', min: 'минут', left: 'әрекет қалды', best: 'ең жақсы нәтиже', last: 'соңғы нәтиже', start: 'Тестті бастау', again: 'Қайта тапсыру', noTries: 'Әрекет таусылды.', send: 'Жауаптарды жіберу', sure: 'Жауаптарды жіберу керек пе? Кейін өзгерту мүмкін емес.', yes: 'Иә, жіберу', no: 'Жалғастыру', answered: 'белгіленді', timeLeft: 'Қалған уақыт', timeUp: 'Уақыт бітті, жауаптар жіберілуде…', sending: 'Жіберілуде…', err: 'Жіберу сәтсіз болды. Интернетті тексеріп, қайталаңыз.', no_key: 'Мұғалім кілтті әлі енгізбеген.', no_tries: 'Әрекет таусылды.', denied: 'Рұқсат жоқ.', res: 'Нәтиже', grid: 'Сұрақтар бойынша', hint: 'Тест файлын жоғарыда ашып, жауаптарды осы бланкке белгілеңіз.', keyNeed: 'Сынақ тест үшін жауаптар кілтін енгізіңіз.', teacher: 'Әкімші ретінде тапсырсаңыз, нәтиже де сақталады.' },
  ru: { tab: 'Пробный тест', match: 'Номера вопросов на соответствие', many: 'один или несколько ответов', on: 'Этот урок — пробный тест (формат ЕНТ)', onH: 'Ученики открывают файл теста во вкладке «Пробный тест» и отмечают ответы в бланке. Баллы считает сервер, результат попадает в рейтинг. Файл теста добавьте в поле «Файл теста» выше.', key: 'Ключ ответов', keyH: 'По одному вопросу в строке: «1 A». Соответствие: «31 I-3 II-1» (или «31 3 1»). Несколько ответов: «36 ACE». Ученики ключ не видят.', multi: 'Номера вопросов с несколькими ответами', optS: 'Один ответ: число вариантов', optM: 'Несколько ответов: число вариантов', optC: 'Соответствие: число вариантов', time: 'Время (минут, 0 — без ограничения)', tries: 'Число попыток (0 — без ограничения)', sum: (n, m) => `В ключе ${n} вопросов, максимум ${m} баллов.`, noKey: 'Ключ ещё не введён.',
    qn: 'вопросов', pts: 'баллов', min: 'минут', left: 'попыток осталось', best: 'лучший результат', last: 'последний результат', start: 'Начать тест', again: 'Пройти ещё раз', noTries: 'Попытки закончились.', send: 'Отправить ответы', sure: 'Отправить ответы? Изменить их потом нельзя.', yes: 'Да, отправить', no: 'Продолжить', answered: 'отмечено', timeLeft: 'Осталось времени', timeUp: 'Время вышло, ответы отправляются…', sending: 'Отправка…', err: 'Не удалось отправить. Проверьте интернет и попробуйте ещё раз.', no_key: 'Учитель ещё не ввёл ключ.', no_tries: 'Попытки закончились.', denied: 'Нет доступа.', res: 'Результат', grid: 'По вопросам', hint: 'Откройте файл теста выше и отмечайте ответы в этом бланке.', keyNeed: 'Для пробного теста введите ключ ответов.', teacher: 'Если вы проходите тест как администратор, результат тоже сохранится.' }
};
const tx = k => TRX[L()][k];
window.FE_trialTab = () => tx('tab');
const LAT = { 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Д': 'D', 'Ф': 'F', 'Б': 'B', 'І': 'I', 'Ӏ': 'I' };
const normKey = v => String(v || '').toUpperCase().replace(/[АВСЕДФБІӀ]/g, c => LAT[c]);
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const LET = 'ABCDEFGH';
const parseRange = s => { const out = new Set(); String(s || '').split(/[,;\s]+/).forEach(p => { const m = p.match(/^(\d+)(?:-(\d+))?$/); if (m) { const a = +m[1], b = +(m[2] || m[1]); for (let i = Math.min(a, b); i <= Math.max(a, b) && i - a < 200; i++) out.add(String(i)); } }); return out; };
function parseKey(text, multi, match) {
  const k = {}, ty = {}, pairs = {};
  match = match || new Set();
  String(text || '').split('\n').forEach(line => {
    const m = normKey(line).match(/^\s*(\d{1,3})\s*[).:\-–]?\s*(.+?)\s*$/); if (!m) return;
    const n = String(+m[1]), v = m[2];
    // matching in UBT style: left I, II…, right 1–4. "31 I-3 II-1" or "31 3 1"
    if (match.has(n)) {
      let ps = [...v.matchAll(/(IV|VI|V|I{1,3})\s*[-–:)→]?\s*(\d)/g)].map(x => [ROM.indexOf(x[1]) + 1, +x[2]]);
      if (!ps.length) ps = [...v.replace(/[^0-9]/g, '')].map((d, i) => [i + 1, +d]);
      ps = ps.filter(([a, b]) => a > 0 && b > 0 && b <= 8); if (!ps.length) return;
      k[n] = ps.map(([a, b]) => a + LET[b - 1]).join(''); ty[n] = 'c'; pairs[n] = ps.length; return;
    }
    if (/\d/.test(v)) { const ps = [...v.matchAll(/(\d+)\s*[-–:)]?\s*([A-H])/g)]; if (!ps.length) return; k[n] = ps.map(x => x[1] + x[2]).join(''); ty[n] = 'c'; pairs[n] = ps.length; return; }
    const letters = v.replace(/[^A-H]/g, ''); if (!letters) return;
    k[n] = letters; ty[n] = multi.has(n) || letters.length > 1 ? 'm' : 's';
  });
  return { k, ty, pairs };
}
const keyText = d => Object.keys(d?.k || {}).sort((a, b) => a - b).map(n => d.ty?.[n] === 'c' ? `${n} ${(d.k[n].match(/\d+[A-Z]/g) || []).map(x => ROM[+x.slice(0, -1) - 1] + '-' + (LET.indexOf(x.slice(-1)) + 1)).join(' ')}` : `${n} ${d.k[n]}`).join('\n');
const maxOf = ty => Object.values(ty || {}).reduce((s, t) => s + (t === 's' ? 1 : 2), 0);

// teacher: settings block in the lesson form
window.FE_trialSlot = d => `<div class="box" id="trbox"><label class="opt"><input type="checkbox" id="tron" ${d.trial ? 'checked' : ''}> <b>${tx('on')}</b></label><p class="note">${tx('onH')}</p><div id="trset" ${d.trial ? '' : 'hidden'}>
<label class="f">${tx('key')}<small>${tx('keyH')}</small><textarea id="trkey" style="min-height:200px;font-family:ui-monospace,monospace" placeholder="1 A&#10;2 C&#10;…&#10;31 I-3 II-1&#10;…&#10;36 ACE"></textarea></label><p class="note" id="trsum"></p>
<div class="row"><label class="f">${tx('match')}<input id="trmat" value="${esc(d.tMatch ?? '31-35')}"></label><label class="f">${tx('multi')}<input id="trmul" value="${esc(d.tMulti ?? '36-40')}"></label></div><div class="row"><label class="f">${tx('time')}<input id="trtime" type="number" min="0" value="${esc(d.tTime ?? 80)}"></label><label class="f">${tx('tries')}<input id="trtries" type="number" min="0" value="${esc(d.tTries ?? 1)}"></label></div>
<div class="row"><label class="f">${tx('optS')}<input id="tros" type="number" min="2" max="8" value="${esc(d.tOpt?.s ?? 4)}"></label><label class="f">${tx('optM')}<input id="trom" type="number" min="2" max="8" value="${esc(d.tOpt?.m ?? 6)}"></label><label class="f">${tx('optC')}<input id="troc" type="number" min="2" max="8" value="${esc(d.tOpt?.c ?? 4)}"></label></div></div></div>`;
window.FE_trialInit = id => {
  const on = document.getElementById('tron'); if (!on) return { body: () => ({}), save: async () => {}, ok: () => true };
  const ta = document.getElementById('trkey'), sum = document.getElementById('trsum'), mul = document.getElementById('trmul'), mat = document.getElementById('trmat');
  let loaded = false;
  const upd = () => { const p = parseKey(ta.value, parseRange(mul.value), parseRange(mat.value)); const n = Object.keys(p.k).length; sum.textContent = n ? tx('sum')(n, maxOf(p.ty)) : tx('noKey'); };
  on.onchange = () => { document.getElementById('trset').hidden = !on.checked; };
  ta.oninput = upd; mul.oninput = upd; mat.oninput = upd;
  if (id) load('tkey').then(() => { const d = cache.tkey?.get(id); if (d && !ta.value) ta.value = keyText(d); loaded = true; upd(); }).catch(() => { upd(); }); else { loaded = true; upd(); }
  const num = (i, def) => { const v = parseInt(document.getElementById(i).value, 10); return isNaN(v) ? def : Math.max(0, v); };
  return {
    ok: () => !on.checked || Object.keys(parseKey(ta.value, parseRange(mul.value), parseRange(mat.value)).k).length > 0 || !loaded,
    need: () => tx('keyNeed'),
    body: () => {
      if (!on.checked) return { trial: false };
      const p = parseKey(ta.value, parseRange(mul.value), parseRange(mat.value)), ns = Object.keys(p.k).sort((a, b) => a - b);
      return { trial: true, tMulti: mul.value.trim(), tMatch: mat.value.trim(), tTime: num('trtime', 80), tTries: num('trtries', 1), tOpt: { s: num('tros', 4) || 4, m: num('trom', 6) || 6, c: num('troc', 4) || 4 }, tQs: ns.map(n => ({ n, ty: p.ty[n], pairs: p.pairs[n] || 0 })), tMax: maxOf(p.ty) };
    },
    save: async lid => { if (!on.checked || !loaded) return; const p = parseKey(ta.value, parseRange(mul.value), parseRange(mat.value)); if (!Object.keys(p.k).length) return; await db.doc('tkey/' + lid).set({ k: p.k, ty: p.ty, at: Date.now() }); }
  };
};

// student: answer sheet
let TR = null;
window.FE_trialView = (L, S, render) => {
  const pn = document.getElementById('pn'); if (!pn) return;
  if (TR && TR.lid !== L.id) { clearInterval(TR.timer); TR = null; }
  const r = S.me?.l?.[L.id] || {}, used = r.t?.[2] || 0, tries = +L.tTries || 0, left = tries ? Math.max(0, tries - used) : Infinity, qs = Array.isArray(L.tQs) ? L.tQs : [];
  const max = L.tMax || r.t?.[1] || 0;
  if (TR && TR.active) return sheet(L, S, render);
  const grid = r.tp ? `<h3 style="margin:22px 0 8px">${tx('grid')}</h3><div style="display:flex;flex-wrap:wrap;gap:6px">${Object.keys(r.tp).sort((a, b) => a - b).map(n => { const p = r.tp[n], q = qs.find(x => x.n === n), mx = q && q.ty !== 's' ? 2 : 1; const c = p >= mx ? 'ok' : ''; return `<span class="chip ${c}" style="${p ? '' : 'color:var(--bad);border-color:var(--bad)'}">${n}: ${p}/${mx}</span>`; }).join('')}</div>` : '';
  pn.innerHTML = `<div class="panel"><div class="intro"><h2>${esc(tx('tab'))}: ${esc(L.title)}</h2><div class="facts"><div><b>${qs.length}</b>${tx('qn')}</div><div><b>${max}</b>${tx('pts')}</div><div><b>${+L.tTime ? L.tTime : '∞'}</b>${tx('min')}</div>${tries ? `<div><b>${left}</b>${tx('left')}</div>` : ''}${r.t ? `<div><b>${r.t[0]}/${r.t[1]}</b>${tx('best')}</div>` : ''}${r.t && r.tl !== r.t[0] ? `<div><b>${r.tl}/${r.t[1]}</b>${tx('last')}</div>` : ''}</div>
<p class="note">${S.teacher ? tx('teacher') : tx('hint')}</p><p style="display:flex;gap:8px;flex-wrap:wrap">${!qs.length ? `<span class="empty">${tx('no_key')}</span>` : left > 0 || S.teacher ? `<button class="pri" id="trgo">${r.t ? tx('again') : tx('start')}</button>` : `<span class="empty">${tx('noTries')}</span>`}</p>${grid}</div></div>`;
  const b = document.getElementById('trgo');
  if (b) b.onclick = () => { const k = 'fe-tr-' + L.id; let st = null; try { st = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (!st || st.n !== used) st = { n: used, at: Date.now(), ans: {} }; localStorage.setItem(k, JSON.stringify(st)); TR = { lid: L.id, active: true, st, key: k, timer: null }; sheet(L, S, render); };
  window.FE_attach(L.qFiles, 'q', render);
};
function sheet(L, S, render) {
  const pn = document.getElementById('pn'), qs = L.tQs || [], st = TR.st, ans = st.ans, opt = L.tOpt || {};
  const save = () => localStorage.setItem(TR.key, JSON.stringify(st));
  const btns = (n, letters, sel, attr, num) => letters.split('').map((c, i) => `<button type="button" ${attr}="${n}" data-c="${c}" class="${sel.includes(c) ? 'on' : ''}" style="min-width:42px;min-height:40px;padding:0 10px;${sel.includes(c) ? 'background:var(--ink,#222);color:#fff' : ''}">${num ? i + 1 : c}</button>`).join('');
  const row = q => {
    const v = ans[q.n] || '';
    if (q.ty === 'c') { const L2 = LET.slice(0, opt.c || 4); return `<div style="padding:8px 0;border-bottom:1px solid var(--line,#ddd)"><b>${q.n}.</b> ${[...Array(q.pairs || 2)].map((_, i) => { const cur = (v.match(new RegExp('(?:^|[^0-9])' + (i + 1) + '([A-H])')) || [])[1] || ''; return `<div style="display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap"><span style="min-width:34px">${ROM[i] || i + 1} →</span>${btns(q.n + ':' + (i + 1), L2, cur, 'data-p', true)}</div>`; }).join('')}</div>`; }
    const letters = LET.slice(0, q.ty === 'm' ? (opt.m || 6) : (opt.s || 4));
    return `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--line,#ddd)"><b style="min-width:34px">${q.n}.</b>${btns(q.n, letters, v, q.ty === 'm' ? 'data-m' : 'data-s')}${q.ty === 'm' ? `<span class="note">${tx('many')}</span>` : ''}</div>`;
  };
  const done = () => qs.filter(q => ans[q.n]).length;
  pn.innerHTML = `<div class="panel" style="margin-bottom:18px"><div class="qbar"><b id="trt"></b><span class="note" id="trc"></span><span style="flex:1"></span><button class="pri" id="trsend">${tx('send')}</button></div><div id="trconf" class="msg"></div><div id="trq">${qs.map(row).join('')}</div><p><button class="pri" id="trsend2">${tx('send')}</button></p></div>`;
  const cnt = () => { document.getElementById('trc').textContent = `${done()}/${qs.length} ${tx('answered')}`; };
  const rerow = n => { const q = qs.find(x => x.n === n); const box = document.getElementById('trq'); const i = qs.indexOf(q); box.children[i].outerHTML = row(q); wire(); cnt(); save(); };
  const wire = () => {
    pn.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const n = b.dataset.s; ans[n] = ans[n] === b.dataset.c ? '' : b.dataset.c; rerow(n); });
    pn.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const n = b.dataset.m, c = b.dataset.c, v = ans[n] || ''; ans[n] = (v.includes(c) ? v.replace(c, '') : v + c).split('').sort().join(''); rerow(n); });
    pn.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [n, i] = b.dataset.p.split(':'), c = b.dataset.c; const m = {}; (ans[n] || '').replace(/(\d+)([A-H])/g, (_, a, l) => { m[a] = l; }); m[i] = m[i] === c ? '' : c; ans[n] = Object.keys(m).sort((a, b) => a - b).filter(k => m[k]).map(k => k + m[k]).join(''); rerow(n); });
  };
  wire(); cnt();
  const send = async auto => {
    const conf = document.getElementById('trconf');
    if (!auto && !TR.sure) { TR.sure = true; conf.className = 'msg'; conf.innerHTML = `${tx('sure')} <button id="tryes" class="pri">${tx('yes')}</button> <button id="trno">${tx('no')}</button>`; document.getElementById('tryes').onclick = () => send(true); document.getElementById('trno').onclick = () => { TR.sure = false; conf.innerHTML = ''; }; return; }
    clearInterval(TR.timer);
    conf.className = 'msg ok'; conf.textContent = auto === 'time' ? tx('timeUp') : tx('sending');
    pn.querySelectorAll('button').forEach(b => b.disabled = true);
    try {
      const res = await rpc('fe_trial', { tok, p_lesson: L.id, p_ans: ans });
      S.me = S.me || { name: me?.name, codes: [], l: {} }; S.me.l = S.me.l || {}; S.me.l[L.id] = res.entry;
      try { localStorage.setItem('fe-me', JSON.stringify(S.me)); } catch (e) {}
      localStorage.removeItem(TR.key); TR = null; window.FE_trialView(L, S, render);
    } catch (e) {
      const m = String(e?.message || ''); conf.className = 'msg'; conf.textContent = ['no_key', 'no_tries', 'denied'].includes(m) ? tx(m) : tx('err');
      pn.querySelectorAll('button').forEach(b => b.disabled = false); TR.sure = false;
    }
  };
  document.getElementById('trsend').onclick = () => send(); document.getElementById('trsend2').onclick = () => send();
  const lim = (+L.tTime || 0) * 60000, tt = document.getElementById('trt');
  const tick = () => { if (!document.getElementById('trt')) { clearInterval(TR?.timer); return; } if (!lim) { tt.textContent = ''; return; } const ms = st.at + lim - Date.now(); if (ms <= 0) { tt.textContent = '0:00'; send('time'); return; } const m = Math.floor(ms / 60000), s2 = Math.floor(ms / 1000) % 60; tt.textContent = `${tx('timeLeft')}: ${m}:${String(s2).padStart(2, '0')}`; };
  clearInterval(TR.timer); tick(); if (lim) TR.timer = setInterval(tick, 1000);
  window.FE_attach(L.qFiles, 'q', render);
}

/* ---------- data ---------- */
const PRIV = new Set(['codeText', 'gameKey', 'tkey']);
const cache = {}, loading = {}, cl = {}, dl = {};
const snapC = c => ({ docs: [...(cache[c] || new Map())].map(([id, d]) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(d)) })) });
const snapD = (c, id) => { const d = cache[c]?.get(id); return { id, exists: !!d, data: () => d ? JSON.parse(JSON.stringify(d)) : undefined }; };
function notify(c, id) {
  (cl[c] || new Set()).forEach(f => { try { f(snapC(c)); } catch (e) { console.error(e); } });
  const ids = id ? [id] : [...Object.keys(dl)].filter(p => p.startsWith(c + '/')).map(p => p.slice(c.length + 1));
  ids.forEach(i => (dl[c + '/' + i] || new Set()).forEach(f => { try { f(snapD(c, i)); } catch (e) { console.error(e); } }));
}
async function fetchColl(c) {
  let rows;
  if (PRIV.has(c)) rows = await rpc('fe_private', { tok, p_coll: c });
  else { const { data, error } = await sb.from('docs').select('id,data').eq('coll', c).limit(10000); if (error) throw error; rows = data; }
  cache[c] = new Map(rows.map(r => [r.id, r.data]));
  notify(c);
}
function load(c) { if (!loading[c]) loading[c] = fetchColl(c).catch(e => { loading[c] = null; throw e; }); return loading[c]; }
let live = false;
function startLive() {
  if (live) return; live = true;
  sb.channel('docs').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, p => {
    const row = p.eventType === 'DELETE' ? p.old : p.new; if (!row?.coll || !cache[row.coll]) return;
    if (p.eventType === 'DELETE') cache[row.coll].delete(row.id); else cache[row.coll].set(row.id, row.data);
    notify(row.coll, row.id);
  }).subscribe(st => { if (st === 'SUBSCRIBED' && startLive.once) refreshAll(); startLive.once = true; });
}
function refreshAll() { Object.keys(cache).forEach(c => fetchColl(c).catch(() => {})); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshAll(); });
const split = p => { const i = p.indexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
const db = {
  collection(c) { return { onSnapshot(cb, err) { (cl[c] ||= new Set()).add(cb); startLive(); load(c).then(() => cb(snapC(c)), e => err && err(e)); return () => cl[c].delete(cb); } }; },
  doc(p) {
    const [c, id] = split(p);
    return {
      onSnapshot(cb, err) { (dl[p] ||= new Set()).add(cb); startLive(); load(c).then(() => cb(snapD(c, id)), e => err && err(e)); return () => dl[p].delete(cb); },
      async set(d) { await rpc('fe_put', { tok, p_coll: c, p_id: id, p_data: d, p_merge: false }); (cache[c] ||= new Map()).set(id, JSON.parse(JSON.stringify(d))); notify(c, id); },
      async update(d) { await rpc('fe_put', { tok, p_coll: c, p_id: id, p_data: d, p_merge: true }); const m = (cache[c] ||= new Map()); m.set(id, { ...(m.get(id) || {}), ...JSON.parse(JSON.stringify(d)) }); notify(c, id); },
      async delete() { await rpc('fe_del', { tok, p_coll: c, p_id: id }); cache[c]?.delete(id); notify(c, id); }
    };
  }
};
const user = { async canEdit() { return me?.role === 'admin'; }, async id() { return me?.id; }, async can() { return !!me; } };

/* ---------- header, install, accounts tab ---------- */
let installEv = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; const b = document.getElementById('fe-inst'); if (b) b.hidden = false; });
window.FE_hdr = () => `<button id="fe-inst" ${installEv ? '' : 'hidden'} title="${x('install')}">⤓<span class="lbl"> ${x('install')}</span></button><button id="fe-out" title="${esc(me?.login || '')}">${x('out')}</button>`;
document.addEventListener('click', async e => {
  if (e.target.closest('#fe-out')) { try { await rpc('fe_logout', { tok }); } catch (_) {} localStorage.removeItem(TK); localStorage.removeItem('fe-me'); location.hash = ''; location.reload(); }
  if (e.target.closest('#fe-inst') && installEv) { installEv.prompt(); installEv = null; e.target.closest('#fe-inst').hidden = true; }
});
window.FE_accLabel = () => x('acc');
window.FE_adAcc = async () => {
  const ap = document.getElementById('ap'); ap.innerHTML = `<p class="note">…</p>`;
  let list = []; try { list = await rpc('fe_accounts', { tok }); } catch (e) { ap.innerHTML = `<p class="empty">${errText(e)}</p>`; return; }
  ap.innerHTML = `<div class="box"><h3>${x('accNew')}</h3><p class="note">${x('accH')}</p><form id="fa"><div class="row"><label class="f">${x('name')}<input id="fan"></label><label class="f">${x('login')}<small>${x('loginH')}</small><input id="fal" autocapitalize="none" spellcheck="false"></label><label class="f">${x('pass')}<small>${x('passH')}</small><input id="fap"></label><label class="f">${x('role')}<select id="far"><option value="admin">${x('admin')}</option><option value="student">${x('student')}</option></select></label></div><div class="msg" id="fam"></div><button class="pri">${x('add')}</button></form></div>
  <div class="scroll"><table><thead><tr><th>${x('name')}</th><th>${x('login')}</th><th>${x('role')}</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td>${esc(a.name)}</td><td>${esc(a.login)}</td><td>${a.role === 'admin' ? '<b>' + x('admin') + '</b>' : x('student')}</td><td style="white-space:normal"><span style="display:inline-flex;gap:6px;flex-wrap:wrap;align-items:center"><input data-np="${a.id}" placeholder="${x('newPass')}" style="width:160px;margin:0"><button data-sp="${a.id}">${x('setPass')}</button>${a.id === me.id ? '' : `<button data-sr="${a.id}" data-r="${a.role === 'admin' ? 'student' : 'admin'}">${a.role === 'admin' ? x('makeStudent') : x('makeAdmin')}</button><button data-dx="${a.id}">${x('del')}</button>`}<span class="note" data-m="${a.id}"></span></span></td></tr>`).join('')}</tbody></table></div>
  <div class="box" style="margin-top:18px"><h3>${x('myPass')}</h3><form id="fmp" class="row" style="align-items:end"><label class="f">${x('oldPass')}<input id="fo" type="password"></label><label class="f">${x('newPass')}<input id="fn" type="password"></label><p><button class="pri">${x('setPass')}</button></p></form><div class="msg" id="fmm"></div></div>`;
  const $ = s => ap.querySelector(s);
  $('#fa').onsubmit = async e => { e.preventDefault(); const m = $('#fam'); m.className = 'msg ok'; m.textContent = x('wait'); try { await rpc('fe_add_account', { tok, p_login: $('#fal').value, p_pass: $('#fap').value, p_name: $('#fan').value, p_role: $('#far').value }); window.FE_adAcc(); } catch (er) { m.className = 'msg'; m.textContent = errText(er); } };
  ap.querySelectorAll('[data-sp]').forEach(b => b.onclick = async () => { const id = b.dataset.sp, m = ap.querySelector(`[data-m="${id}"]`); try { await rpc('fe_set_account', { tok, p_id: id, p_role: null, p_pass: ap.querySelector(`[data-np="${id}"]`).value }); m.textContent = '✓ ' + x('done'); } catch (er) { m.textContent = errText(er); } });
  ap.querySelectorAll('[data-sr]').forEach(b => b.onclick = async () => { try { await rpc('fe_set_account', { tok, p_id: b.dataset.sr, p_role: b.dataset.r, p_pass: null }); window.FE_adAcc(); } catch (er) { ap.querySelector(`[data-m="${b.dataset.sr}"]`).textContent = errText(er); } });
  ap.querySelectorAll('[data-dx]').forEach(b => b.onclick = async () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = x('sure'); return; } try { await rpc('fe_del_account', { tok, p_id: b.dataset.dx }); window.FE_adAcc(); } catch (er) { ap.querySelector(`[data-m="${b.dataset.dx}"]`).textContent = errText(er); } });
  $('#fmp').onsubmit = async e => { e.preventDefault(); const m = $('#fmm'); try { await rpc('fe_change_pass', { tok, p_old: $('#fo').value, p_new: $('#fn').value }); m.className = 'msg ok'; m.textContent = '✓ ' + x('done'); } catch (er) { m.className = 'msg'; m.textContent = errText(er); } };
};

/* ---------- login screen ---------- */
const CONTACT = { wa: '77476050323', waShow: '+7 747 605 03 23', insta: 'formula_edu.kz', tiktok: 'formula_edu.kz', youtube: 'FORMULAEDUCATION2027' };
const waIco = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>';

/* landing: course, tariffs, reviews (prices to be filled by the teacher) */
const LPX = {
  kk: {
    wT: 'Неге оқушылар біздің курсты таңдайды', wL: [['📱', 'Бәрі бір қосымшада', 'Бейнесабақ, конспект, тест, тапсырма мен ойын бір жерде. Телефоннан да, компьютерден де ыңғайлы.'], ['🗂️', 'Нақты құрылым', 'Тақырыптар ретімен өтеді: не оқу керек, қандай тапсырма орындау керек екенін әрқашан білесің.'], ['🎯', 'ҰБТ форматындағы сынақтар', 'Сынақ тесттерін нақты ҰБТ форматында тапсырып, балыңды бірден көресің.'], ['🏆', 'Рейтинг пен мотивация', 'Әр тест пен тапсырма ұпай береді. Рейтингте басқалармен жарысып, алға шығасың.'], ['🔁', 'Қатемен жұмыс', 'Әр қате талданады, сондықтан бір қатені қайталамайсың.'], ['👩‍🏫', 'Куратор қасыңда', 'Куратор үлгеріміңді қадағалайды, координатор сұрақтарыңа жауап береді.']],
    cT: 'Негізгі курс', cS: 'Химиядан ҰБТ-ға нөлден бастап толық дайындық',
    c1: 'Курсқа не кіреді', c1L: ['Химияның барлық тақырыбы ретімен: бейнесабақ пен конспект', 'Әр сабақтан кейін тест пен тапсырма', 'ҰБТ форматындағы сынақ тесттері және рейтинг', 'Оқулықтар мен қосымша материалдар'],
    c2: 'Ай сайын не аласың', c2L: ['Жаңа сабақтар мен тапсырмалар', 'Қатемен жұмыс: әр қатені талдау', 'Куратордың үлгерімді қадағалауы', 'Қайталауға арналған ойындар'],
    tT: 'Тарифтер', tS: 'Өзіңе ыңғайлы пакетті таңда',
    tN: ['Стандарт', 'Про', 'Премиум'], tHit: 'Ең көп таңдалады', tPrice: 'Бағасы жақында', tAsk: 'Бағасын WhatsApp-тан сұрау', tMsg: 'Сәлеметсіз бе! «{t}» пакеті туралы білгім келеді.',
    tL: [['Видеосабақтар мен конспектілер', 'Тесттер мен тапсырмалар', 'Оқулықтар'], ['Стандарттағының бәрі', 'ҰБТ сұрақтары және сынақ тесттері', 'Қатемен жұмыс', 'Қайталауға арналған ойындар'], ['Продағының бәрі', 'Жеке қадағалаушы куратор', 'Координатор сұрақтарыңа жауап береді']],
    rT: 'Оқушыларымыздың пікірлері', rS: 'Бізбен дайындалған оқушылар не дейді', rPh: 'Пікір осында болады'
  },
  ru: {
    wT: 'Почему ученики выбирают наш курс', wL: [['📱', 'Всё в одном приложении', 'Видеоурок, конспект, тест, задание и игра в одном месте. Удобно и с телефона, и с компьютера.'], ['🗂️', 'Чёткая структура', 'Темы идут по порядку: ты всегда знаешь, что учить и какое задание делать.'], ['🎯', 'Пробники в формате ЕНТ', 'Сдаёшь пробные тесты в реальном формате ЕНТ и сразу видишь свой балл.'], ['🏆', 'Рейтинг и мотивация', 'Каждый тест и задание дают очки. Соревнуйся с другими в рейтинге.'], ['🔁', 'Работа над ошибками', 'Каждая ошибка разбирается, поэтому ты не повторяешь её снова.'], ['👩‍🏫', 'Куратор рядом', 'Куратор следит за успеваемостью, координатор отвечает на вопросы.']],
    cT: 'Основной курс', cS: 'Полная подготовка к ЕНТ по химии с нуля',
    c1: 'Что входит в курс', c1L: ['Все темы химии по порядку: видеоурок и конспект', 'Тест и задание после каждого урока', 'Пробные тесты в формате ЕНТ и рейтинг', 'Учебники и дополнительные материалы'],
    c2: 'Что ты получаешь каждый месяц', c2L: ['Новые уроки и задания', 'Работа над ошибками: разбор каждой ошибки', 'Куратор следит за успеваемостью', 'Игры для повторения'],
    tT: 'Тарифы', tS: 'Выбери удобный пакет',
    tN: ['Стандарт', 'Про', 'Премиум'], tHit: 'Выбирают чаще всего', tPrice: 'Цена скоро', tAsk: 'Узнать цену в WhatsApp', tMsg: 'Здравствуйте! Хочу узнать о пакете «{t}».',
    tL: [['Видеоуроки и конспекты', 'Тесты и задания', 'Учебники'], ['Всё из Стандарта', 'Вопросы ЕНТ и пробные тесты', 'Работа над ошибками', 'Игры для повторения'], ['Всё из Про', 'Личный куратор', 'Координатор отвечает на вопросы']],
    rT: 'Отзывы наших учеников', rS: 'Что говорят ученики, которые готовились с нами', rPh: 'Здесь будет отзыв'
  }
};
function authScreen(mode, jump) {
  const lg = L();
  document.documentElement.lang = lg;
  const top = document.getElementById('top'); top.innerHTML = ''; top.hidden = true;
  const reg = mode === 'reg';
  const ic = ['🎬', '📝', '✍️', '🎯', '📚', '🔁', '👩\u200d🏫', '🧭', '🎮'];
  const feats = X[lg].pF.map((f, i) => `<li><span class="ai" aria-hidden="true">${ic[i]}</span><b>${esc(f)}</b><small>${esc(X[lg].pFs[i])}</small></li>`).join('');
  const soc = [CONTACT.insta && `<a href="https://instagram.com/${CONTACT.insta}" target="_blank" rel="noopener">Instagram</a>`, CONTACT.tiktok && `<a href="https://www.tiktok.com/@${CONTACT.tiktok}" target="_blank" rel="noopener">TikTok</a>`, CONTACT.youtube && `<a href="https://www.youtube.com/@${CONTACT.youtube}" target="_blank" rel="noopener">YouTube</a>`, `<a href="https://wa.me/${CONTACT.wa}" target="_blank" rel="noopener">WhatsApp</a>`].filter(Boolean).join('');
  const P = LPX[lg];
  const ck = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#e0566d"/><path d="M5.5 10.3l3 3 6-6.3" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const li = a => a.map(v => `<li>${ck}<span>${esc(v)}</span></li>`).join('');
  const extra = `<section class="lp-sec"><div class="lp-in">
  <h2 class="lp-h2 dark">${P.wT}</h2>
  <div class="lp-why">${P.wL.map(([e, h, d], i) => `<div class="lp-w w${i % 3}"><span class="lp-we" aria-hidden="true">${e}</span><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>
<section class="lp-sec lp-alt"><div class="lp-in">
  <h2 class="lp-h2 dark">${P.cT}</h2><p class="lp-sub">${P.cS}</p>
  <div class="lp-course"><div class="lp-cc"><div class="lp-num"><b>01</b><span>${P.c1}</span></div><ul class="lp-ck">${li(P.c1L)}</ul></div><div class="lp-cc"><div class="lp-num"><b>02</b><span>${P.c2}</span></div><ul class="lp-ck">${li(P.c2L)}</ul></div></div>
</div></section>
<section class="lp-sec" id="lp-tariffs"><div class="lp-in">
  <h2 class="lp-h2 dark">${P.tT}</h2><p class="lp-sub">${P.tS}</p>
  <div class="lp-tar">${P.tN.map((n, i) => `<div class="lp-t${i === 1 ? ' hit' : ''}">${i === 1 ? `<span class="lp-hit">${P.tHit}</span>` : ''}<h3>${n}</h3><p class="lp-price">${P.tPrice}</p><ul class="lp-ck">${li(P.tL[i])}</ul><a class="lp-tbtn" href="https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(P.tMsg.replace('{t}', n))}" target="_blank" rel="noopener">${P.tAsk}</a></div>`).join('')}</div>
</div></section>
<section class="lp-sec lp-alt"><div class="lp-in">
  <h2 class="lp-h2 dark">${P.rT}</h2><p class="lp-sub">${P.rS}</p>
  <div class="lp-rev">${[1, 2, 3, 4, 5, 6].map(i => `<div class="lp-rph" data-review="${i}"><span aria-hidden="true">💬</span><small>${P.rPh}</small></div>`).join('')}</div>
</div></section>`;
  document.getElementById('main').innerHTML = `<div class="lp">
<section class="lp-hero"><div class="lp-in">
  <nav class="lp-nav"><span class="lp-logo" aria-label="Formula Education"><b>Formula</b><small>EDUCATION</small></span><span class="lp-nr"><button id="fe-lg" class="lp-lang">${lg === 'kk' ? 'ҚАЗ' : 'РУС'} ↔ ${lg === 'kk' ? 'РУС' : 'ҚАЗ'}</button><button class="lp-btn" data-m="in" data-j="1">${x('in')}</button></span></nav>
  <h1 class="lp-h1">${x('hT1')}<em>${x('hT2')}</em></h1>
  <div class="lp-imp"><span class="lp-vt">${x('hImp')}</span><div><b>${x('hSoon')}</b><span>${x('hSoonS')}</span></div></div>
  <button class="lp-cta" data-m="reg" data-j="1"><small>formula_edu.kz</small>${x('hGo')}</button>
  <h2 class="lp-h2">${x('hSchool')}</h2>
  <ul class="lp-feats">${feats}</ul>
</div></section>
${extra}
<section class="lp-form" id="lp-form"><div class="lp-in">
  <h2 class="lp-h2 dark">${x('hForm')}</h2><p class="lp-sub">${x('hFormS')}</p>
  <div class="lp-card"><div class="subtabs a-tabs" role="tablist"><button data-m="reg" role="tab" aria-selected="${reg}" class="${reg ? 'on' : ''}">${x('reg')}</button><button data-m="in" role="tab" aria-selected="${!reg}" class="${reg ? '' : 'on'}">${x('in')}</button></div><p class="note a-hint">${reg ? x('pNew') : x('pHave')}</p><form id="fe-f">${reg ? `<label class="f">${x('name')}<input id="fe-n" autocomplete="name"></label>` : ''}<label class="f">${x('login')}${reg ? `<small>${x('loginH')}</small>` : ''}<input id="fe-l" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">${x('pass')}${reg ? `<small>${x('passH')}</small>` : ''}<input id="fe-p" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}"></label><div class="msg" id="fe-m" aria-live="polite"></div><button class="pri a-go">${reg ? x('pCta') : x('go')}</button></form><p class="note a-small">${x('pForgot')}</p><a class="a-wa" href="https://wa.me/${CONTACT.wa}" target="_blank" rel="noopener">${waIco}<span><b>${x('pAsk')}</b><small>${CONTACT.waShow}</small></span></a></div>
</div></section>
<footer class="lp-foot"><div class="lp-in"><span class="lp-logo light"><b>Formula</b><small>EDUCATION</small></span><div class="lp-soc">${soc}</div><p>© ${new Date().getFullYear()} Formula Education. ${x('pRights')}</p></div></footer>
</div>`;
  document.getElementById('fe-lg').onclick = () => { localStorage.setItem('fe-lang', JSON.stringify(lg === 'kk' ? 'ru' : 'kk')); authScreen(mode); };
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => authScreen(b.dataset.m, true));
  if (jump) { document.getElementById('lp-form').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); setTimeout(() => document.querySelector('#fe-f input')?.focus({ preventScroll: true }), 400); }
  document.getElementById('fe-f').onsubmit = async e => {
    e.preventDefault(); const m = document.getElementById('fe-m'); m.className = 'msg ok'; m.textContent = x('wait');
    const l = document.getElementById('fe-l').value, p = document.getElementById('fe-p').value;
    try {
      const r = reg ? await rpc('fe_register', { p_login: l, p_pass: p, p_name: document.getElementById('fe-n').value }) : await rpc('fe_login', { p_login: l, p_pass: p });
      localStorage.setItem(TK, r.token); localStorage.removeItem('fe-me');
      if (reg) localStorage.setItem('fe-name', JSON.stringify(r.name));
      location.reload();
    } catch (er) { m.className = 'msg'; m.textContent = errText(er); }
  };
}

/* ---------- first run: copy the lessons from the old site ---------- */
async function seedOnce() {
  try {
    const { count } = await sb.from('docs').select('id', { count: 'exact', head: true }).eq('coll', 'lessons');
    if (count) return;
    const r = await fetch('seed.jsonl', { cache: 'no-store' }); if (!r.ok) return;
    const rows = (await r.text()).split('\n').filter(Boolean).map(l => JSON.parse(l));
    document.getElementById('main').innerHTML = `<div class="band"><p class="empty">${x('wait')} (${rows.length})</p></div>`;
    for (const d of rows) await rpc('fe_put', { tok, p_coll: d.coll, p_id: d.id, p_data: d.data, p_merge: false });
  } catch (e) { console.error(e); }
}

/* ---------- start ---------- */
function startApp() {
  window.claude = { use: n => Promise.resolve({ db, user, assets }[n] || null) };
  const s = document.createElement('script'); s.textContent = document.getElementById('app').textContent; document.body.append(s);
}
(async () => {
  if (tok) {
    try { me = await rpc('fe_me', { tok }); }
    catch (e) { me = JSON.parse(localStorage.getItem('fe-acct') || 'null'); } // offline: keep last account
    if (me?.role === 'admin') await seedOnce();
    if (me) { localStorage.setItem('fe-acct', JSON.stringify(me)); if (me.role !== 'admin' && !localStorage.getItem('fe-name')) localStorage.setItem('fe-name', JSON.stringify(me.name)); startApp(); return; }
    localStorage.removeItem(TK);
  }
  authScreen(localStorage.getItem('fe-acct') || localStorage.getItem('fe-name') ? 'in' : 'reg');
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
