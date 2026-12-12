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
    acc: 'Аккаунттар', accH: 'Мұнда әкімші (мұғалім) қосасыз, оқушының ұмытқан құпиясөзін жаңартасыз. Әкімші сайттағы бәрін өңдей алады, сондықтан бұл рұқсатты тек сенімді адамдарға беріңіз.', accNew: 'Жаңа аккаунт', role: 'Рөлі', admin: 'Әкімші', student: 'Оқушы', add: 'Қосу', newPass: 'Жаңа құпиясөз', setPass: 'Құпиясөзді ауыстыру', makeAdmin: 'Әкімші ету', makeStudent: 'Оқушы ету', del: 'Жою', sure: 'Сенімдісіз бе?', done: 'Сақталды', myPass: 'Менің құпиясөзім', oldPass: 'Қазіргі құпиясөз', self_demote: 'Өзіңізді әкімшіліктен шығара алмайсыз.', denied: 'Рұқсат жоқ.', locked: 'Тым көп қате әрекет. 15 минуттан кейін қайталаңыз.', bad_code: 'Код қате.', busy: 'Қазір тіркелушілер көп. Бірнеше минуттан кейін қайталаңыз.', created: 'Тіркелген' },
  ru: { in: 'Вход', reg: 'Регистрация', login: 'Логин', loginH: 'латинские буквы и цифры, от 3 символов', pass: 'Пароль', passH: 'от 6 символов', name: 'Имя и фамилия', go: 'Войти', goReg: 'Зарегистрироваться', wait: 'Подождите…', out: 'Выйти', install: 'Установить приложение',
    bad_login: 'Неверный логин или пароль.', bad_login_format: 'Логин — только латинские буквы и цифры (от 3 символов).', short_pass: 'Пароль должен быть не короче 6 символов.', need_name: 'Впиши имя и фамилию.', login_taken: 'Этот логин занят, выбери другой.', net: 'Нет связи. Проверьте интернет и попробуйте ещё раз.',
    hello: 'Вход на уроки', helloS: 'Если ты здесь впервые, на вкладке «Регистрация» придумай логин и пароль. Если забыл пароль, скажи учителю.',
    acc: 'Аккаунты', accH: 'Здесь вы добавляете администраторов (учителей) и меняете забытый пароль ученика. Администратор может менять на сайте всё, давайте этот доступ только тем, кому доверяете.', accNew: 'Новый аккаунт', role: 'Роль', admin: 'Администратор', student: 'Ученик', add: 'Добавить', newPass: 'Новый пароль', setPass: 'Сменить пароль', makeAdmin: 'Сделать администратором', makeStudent: 'Сделать учеником', del: 'Удалить', sure: 'Уверены?', done: 'Сохранено', myPass: 'Мой пароль', oldPass: 'Текущий пароль', self_demote: 'Нельзя снять права администратора с себя.', denied: 'Нет доступа.', locked: 'Слишком много неверных попыток. Попробуйте через 15 минут.', bad_code: 'Неверный код.', busy: 'Сейчас много регистраций. Попробуйте через несколько минут.', created: 'Создан' }
};
const x = k => X[L()][k] ?? X.kk[k] ?? k;
const errText = e => { const m = String(e?.message || e || ''); for (const k of ['bad_login_format', 'bad_login', 'short_pass', 'need_name', 'login_taken', 'self_demote', 'denied', 'locked', 'bad_code', 'busy']) if (m.includes(k)) return x(k); return x('net'); };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function rpc(fn, args) { const { data, error } = await sb.rpc(fn, args); if (error) throw new Error(error.message); if (data && data.error) throw new Error(data.error); return data; }

/* ---------- files ---------- */
window.FE_blob = id => String(id || '').startsWith('u/') ? `${CFG.url}/storage/v1/object/public/files/${id}` : '_blob/' + encodeURIComponent(id);
const assets = {
  async upload(file) {
    const r = await fetch(`${CFG.url}/functions/v1/upload-url`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }, body: JSON.stringify({ token: tok, name: file.name }) });
    const j = await r.json();
    if (!r.ok || !j.path) throw new Error(j.error || 'upload');
    const { error } = await sb.storage.from('files').uploadToSignedUrl(j.path, j.token, file, { contentType: file.type || 'application/octet-stream' });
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
  const src = new URL(FE_blob(id), location.href).href;
  const f = document.createElement('iframe');
  f.src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(src);
  f.title = 'PowerPoint';
  f.loading = 'lazy';
  f.allowFullscreen = true;
  f.setAttribute('referrerpolicy', 'no-referrer');
  f.style.cssText = 'width:100%;aspect-ratio:16/10;min-height:320px;border:0;background:#fff;display:block';
  box.replaceChildren(f);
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
  d.innerHTML = fs.map((f, i) => `<div class="pdfv" id="pv${pre}${i}"><div class="pvh"><b class="pvn">${esc(f.name || 'PDF')}</b><span class="note" id="pvc${pre}${i}"></span><button data-fs="${pre}${i}">${sx('full')}</button><a class="btn" href="${esc(FE_blob(f.id))}" target="_blank" rel="noopener">${sx('open')}</a></div><div class="pvp" id="pvp${pre}${i}"><p class="note" style="padding:20px">${sx('load')}</p></div></div>`).join('');
  pn.prepend(d);
  d.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { const el = document.getElementById('pv' + b.dataset.fs); try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) {} });
  fs.forEach((f, i) => render(pre + i, f.id));
};

/* ---------- data ---------- */
const PRIV = new Set(['codeText', 'gameKey']);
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
function authScreen(mode) {
  const lg = L();
  document.documentElement.lang = lg;
  document.getElementById('top').innerHTML = `<a class="logo" href="#" aria-label="Formula Education"><b>Formula</b><small>EDUCATION</small></a><nav class="nav"><button id="fe-lg">${lg === 'kk' ? 'ҚАЗ · <span class="note">РУС</span>' : '<span class="note">ҚАЗ</span> · РУС'}</button></nav>`;
  document.getElementById('fe-lg').onclick = () => { localStorage.setItem('fe-lang', JSON.stringify(lg === 'kk' ? 'ru' : 'kk')); authScreen(mode); };
  const reg = mode === 'reg';
  document.getElementById('main').innerHTML = `<div class="band"><div class="gate"><img src="_blob/a0b853b4984e9a32ce30b0038944fcf6" alt="Formula Education"><h2>${x('hello')}</h2><p class="note">${x('helloS')}</p><div class="subtabs" style="justify-content:center"><button data-m="in" class="${reg ? '' : 'on'}">${x('in')}</button><button data-m="reg" class="${reg ? 'on' : ''}">${x('reg')}</button></div><form id="fe-f">${reg ? `<label class="f">${x('name')}<input id="fe-n" autocomplete="name"></label>` : ''}<label class="f">${x('login')}${reg ? `<small>${x('loginH')}</small>` : ''}<input id="fe-l" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">${x('pass')}${reg ? `<small>${x('passH')}</small>` : ''}<input id="fe-p" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}"></label><div class="msg" id="fe-m" aria-live="polite"></div><button class="pri" style="width:100%">${reg ? x('goReg') : x('go')}</button></form></div></div>`;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => authScreen(b.dataset.m));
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
  authScreen('in');
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
