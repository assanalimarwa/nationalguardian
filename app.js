// ── Navigation ──────────────────────────────────────────────────────────────
const navItems   = document.querySelectorAll('.nav-item[data-page]');
const pages      = document.querySelectorAll('.page');
const breadcrumb = document.getElementById('breadcrumb');
const sidebar    = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');

const pageNames = {
  dashboard: 'Главная',
  agent1:    'Детекция аномального поведения',
  agent2:    'Распознавание ГРНЗ',
  agent3:    'Корпоративный ИИ-агент',
  agent4:    'Анализ НПА',
  agent5:    'Аналитика и доклады',
  monitor:   'Мониторинг',
  settings:  'Настройки',
};

function navigateTo(id) {
  navItems.forEach(n => n.classList.toggle('active', n.dataset.page === id));
  pages.forEach(p => p.classList.toggle('active', p.id === 'page-' + id));
  breadcrumb.textContent = pageNames[id] || id;
  sidebar.classList.remove('open');
  window.scrollTo(0, 0);
}
navItems.forEach(item => item.addEventListener('click', e => { e.preventDefault(); navigateTo(item.dataset.page); }));
document.querySelectorAll('.agent-card[data-page]').forEach(c => c.addEventListener('click', () => navigateTo(c.dataset.page)));
menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
document.addEventListener('click', e => { if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) sidebar.classList.remove('open'); });

// ── Clock ────────────────────────────────────────────────────────────────────
function tick() {
  const now = new Date(), p = n => String(n).padStart(2,'0');
  const t = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
  const el = document.getElementById('clock'), ct = document.getElementById('cam-time'), pt = document.getElementById('plate-time');
  if (el) el.textContent = t; if (ct) ct.textContent = t; if (pt) pt.textContent = t;
}
tick(); setInterval(tick, 1000);

// ── KPI counters ─────────────────────────────────────────────────────────────
document.querySelectorAll('.kpi-val[data-count]').forEach(el => {
  const target = parseFloat(el.dataset.count), isF = target % 1 !== 0;
  let start = 0;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / 1200, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = isF ? (target * e).toFixed(1) : Math.round(target * e).toLocaleString('ru');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// ── Video tabs — Agent 1 ─────────────────────────────────────────────────────
document.querySelectorAll('.vtab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vtab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.vtab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById(btn.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

// ── Video controls — Agent 1 main video ──────────────────────────────────────
function initVideoControls(videoId, playId, iconId, muteId, seekId, fsId) {
  const video = document.getElementById(videoId);
  const vcPlay = document.getElementById(playId);
  const vcIcon = document.getElementById(iconId);
  const vcMute = document.getElementById(muteId);
  const vcSeek = document.getElementById(seekId);
  const vcFs   = document.getElementById(fsId);
  if (!video) return;

  const pauseIcon = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  const playIcon  = '<polygon points="5 3 19 12 5 21 5 3"/>';

  if (vcPlay) vcPlay.addEventListener('click', () => {
    video.paused ? video.play() : video.pause();
    if (vcIcon) vcIcon.innerHTML = video.paused ? playIcon : pauseIcon;
  });
  if (vcMute) vcMute.addEventListener('click', () => { video.muted = !video.muted; vcMute.style.opacity = video.muted ? '.4' : '1'; });
  if (vcSeek) {
    video.addEventListener('timeupdate', () => { if (video.duration) vcSeek.value = (video.currentTime / video.duration) * 100; });
    vcSeek.addEventListener('input', () => { video.currentTime = (vcSeek.value / 100) * video.duration; });
  }
  if (vcFs) vcFs.addEventListener('click', () => {
    const wrap = video.closest('.cam-wrap');
    document.fullscreenElement ? document.exitFullscreen() : wrap.requestFullscreen();
  });
  video.addEventListener('error', () => showVideoPlaceholder(video, video.src.split('/').pop()));
}

initVideoControls('aggressionVideo','vcPlay','vcIcon','vcMute','vcSeek','vcFullscreen');
initVideoControls('platesVideo','vcPlay2','vcIcon2','vcMute2','vcSeek2','vcFullscreen2');

// ── Video placeholder fallback ────────────────────────────────────────────────
window.showVideoPlaceholder = function(videoEl, filename) {
  const wrap = videoEl.closest('.cam-wrap');
  if (!wrap) return;
  const ph = document.createElement('div');
  ph.className = 'vid-placeholder';
  ph.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg><span>${filename}</span>`;
  videoEl.replaceWith(ph);
};

// ── Chat — Agent 3 ────────────────────────────────────────────────────────────
const chatMessages = document.getElementById('chatMessages');
const chatInput    = document.getElementById('chatInput');
const chatSend     = document.getElementById('chatSend');
const newChatBtn   = document.getElementById('newChatBtn');

const replies = [
  'Понял ваш запрос. Формирую документ...\n\nЗапрос зафиксирован в системном журнале. Данные обработаны строго в защищённом контуре.',
  'На основании действующих регламентов Национальной гвардии РК:\n\nДанный вопрос регулируется соответствующим приказом. Рекомендую также ознакомиться со смежными нормативными документами.',
  'Готово. Документ сформирован:\n\nСоответствующая процедура подробно описана в разделе 4 действующего регламента. При необходимости уточните конкретный раздел или статью.',
  'Запрос обработан. На основе ведомственной базы данных:\n\nИнформация найдена. Запрос зафиксирован в аудит-логе системы.',
];
let rIdx = 0;

function sendMsg(text) {
  if (!text.trim()) return;
  const now = new Date(), t = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.innerHTML = `<div class="msg-wrap right"><div class="msg-bubble user-bubble">${esc(text)}</div><div class="msg-time">${t}</div></div><div class="msg-av user-av">ОП</div>`;
  chatMessages.appendChild(userDiv);
  chatInput.value = ''; chatInput.style.height = 'auto';
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // hide prompts after first message
  const prompts = document.getElementById('chatPrompts');
  if (prompts) prompts.style.display = 'none';

  const typing = document.createElement('div');
  typing.className = 'chat-msg sys';
  typing.innerHTML = `<div class="msg-av sys-av">НГ</div><div class="msg-wrap"><div class="msg-bubble sys-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div></div>`;
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  setTimeout(() => {
    typing.remove();
    const reply = replies[rIdx++ % replies.length];
    const sysDiv = document.createElement('div');
    sysDiv.className = 'chat-msg sys';
    sysDiv.innerHTML = `<div class="msg-av sys-av">НГ</div><div class="msg-wrap"><div class="msg-name">ИИ-агент НГ РК</div><div class="msg-bubble sys-bubble">${esc(reply).replace(/\n/g,'<br>')}</div><div class="msg-time">${t}</div></div>`;
    chatMessages.appendChild(sysDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }, 1400 + Math.random() * 600);
}

chatSend.addEventListener('click', () => sendMsg(chatInput.value));
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(chatInput.value); } });
chatInput.addEventListener('input', () => { chatInput.style.height = 'auto'; chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px'; });

document.querySelectorAll('.prompt-chip[data-prompt]').forEach(btn => {
  btn.addEventListener('click', () => sendMsg(btn.dataset.prompt));
});

if (newChatBtn) newChatBtn.addEventListener('click', () => {
  chatMessages.innerHTML = `<div class="chat-msg sys"><div class="msg-av sys-av">НГ</div><div class="msg-wrap"><div class="msg-name">ИИ-агент НГ РК</div><div class="msg-bubble sys-bubble">Новый сеанс начат. Готов к работе. Все запросы обрабатываются строго внутри защищённого контура.</div></div></div>`;
  const prompts = document.getElementById('chatPrompts');
  if (prompts) prompts.style.display = 'flex';
});

document.querySelectorAll('.doc-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.textContent === 'Скопировать') { navigator.clipboard?.writeText(btn.closest('.msg-bubble').innerText.replace('Скопировать\nСохранить','').trim()); btn.textContent = 'Скопировано ✓'; setTimeout(() => btn.textContent = 'Скопировать', 2000); }
  });
});

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ── NPA Search ───────────────────────────────────────────────────────────────
const npaData = [
  { type:'Закон РК', title:'«О Национальной гвардии Республики Казахстан»', date:'23.04.2014 · ред. 2024', text:'Статья 18. Применение физической силы, специальных средств и оружия. Военнослужащие НГ имеют право применять физическую силу, специальные средства и огнестрельное оружие в случаях и порядке, предусмотренных настоящим Законом…', tags:['Статья 18','Спецсредства'], rel:97 },
  { type:'Приказ МВД', title:'«Об утверждении Инструкции по применению спецсредств»', date:'15.07.2019 · актуален', text:'Пункт 4.1. Специальные средства применяются в строгом соответствии с установленными требованиями после предупреждения правонарушителя…', tags:['п.4.1','Инструкция'], rel:94 },
  { type:'Кодекс РК', title:'Уголовно-процессуальный кодекс — глава «Задержание»', date:'04.07.2014 · ред. 2025', text:'Статья 128. Задержание подозреваемого. Орган уголовного преследования вправе задержать лицо, подозреваемое в совершении уголовного правонарушения…', tags:['УПК','Статья 128'], rel:88 },
  { type:'Постановление', title:'О мерах по обеспечению охраны стратегических объектов', date:'2022 · актуален', text:'Охрана стратегических объектов осуществляется в соответствии с утверждёнными схемами охраны и планами защиты…', tags:['Охрана','Объекты'], rel:82 },
  { type:'Закон РК', title:'«О персональных данных и их защите»', date:'21.05.2013 · ред. 2023', text:'Статья 7. Сбор и обработка биометрических данных допускается исключительно с согласия субъекта либо в случаях, установленных законом…', tags:['Биометрия','Данные'], rel:79 },
];

function renderNPA(data) {
  document.getElementById('npaResults').innerHTML = data.map(d => `
    <div class="npa-item">
      <div class="npa-hdr"><span class="npa-type">${d.type}</span><span class="npa-title">${d.title}</span><span class="npa-date">${d.date}</span></div>
      <p class="npa-text">${d.text}</p>
      <div class="npa-footer">${d.tags.map(t=>`<span class="chip">${t}</span>`).join('')}<span class="npa-rel">${d.rel}% совпадение</span></div>
    </div>`).join('');
}

document.getElementById('npaSearchBtn')?.addEventListener('click', () => {
  const q = document.getElementById('npaSearch').value.trim().toLowerCase();
  renderNPA(q ? npaData.filter(d => d.title.toLowerCase().includes(q) || d.text.toLowerCase().includes(q) || d.tags.some(t=>t.toLowerCase().includes(q))) : npaData);
});
document.getElementById('npaSearch')?.addEventListener('keydown', e => { if (e.key==='Enter') document.getElementById('npaSearchBtn').click(); });

// ── Report Generator ─────────────────────────────────────────────────────────
const templates = {
  'Еженедельный доклад руководству': { title:'ЕЖЕНЕДЕЛЬНЫЙ ДОКЛАД', secs:[{h:'1. Обстановка на объектах',t:'За отчётный период зафиксировано 1 247 проходов через КПП. Нештатных ситуаций — 3. Транспортных инцидентов — 2.'},{h:'2. Кадровая ситуация',t:'Личный состав: 98.2% по штату. Больничных: 4. Взысканий: 0.'},{h:'3. Выводы',t:'Обстановка стабильная. Рекомендуется усилить контроль на КПП-01 в ночное время.'}] },
  'Аналитическая справка': { title:'АНАЛИТИЧЕСКАЯ СПРАВКА', secs:[{h:'1. Предмет',t:'Анализ эффективности ИИ-агентов за текущий месяц.'},{h:'2. Показатели',t:'Агент 1: 99.1%, 12 470 лиц. Агент 2: 99.5%, 3 420 ТС. Агент 3: 2 470 запросов, 1.4с среднее.'},{h:'3. Выводы',t:'Системы функционируют в штатном режиме. Нарушений снизилось на 12%.'}] },
  'Статистический отчёт': { title:'СТАТИСТИЧЕСКИЙ ОТЧЁТ', secs:[{h:'1. Идентификация',t:'Всего: 12 470. Авторизованных: 12 433 (99.7%). Тревог: 37.'},{h:'2. Транспортный контроль',t:'Въездов/выездов: 3 420. Запрещено: 4. Нераспознано: 17.'},{h:'3. Корп. ИИ',t:'Запросов: 2 470. Документов: 438. Консультаций: 312.'}] },
  'Сравнительный анализ': { title:'СРАВНИТЕЛЬНЫЙ АНАЛИЗ', secs:[{h:'1. Период',t:'Сравнение I кв. 2024 (до) и I кв. 2025 (после внедрения).'},{h:'2. Динамика',t:'Время реагирования: −75% (с 8.4 до 2.1 мин). Нарушения периметра: −63%. Документооборот: −68%.'},{h:'3. Рекомендации',t:'Расширить биометрическую базу. Интегрировать с МВД.'}] },
  'Оперативная сводка': { title:'ОПЕРАТИВНАЯ СВОДКА', secs:[{h:'1. Смена 08:00–20:00',t:'Происшествий — 1 (задержан неустановленный гражданин на КПП-01). Тревог — 3.'},{h:'2. Транспорт',t:'Въездов: 87. Выездов: 84. Задержано ТС: 1.'},{h:'3. Итог',t:'Смена прошла в штатном режиме. Система НГ РК функционировала без сбоев.'}] },
};

document.getElementById('generateBtn')?.addEventListener('click', function() {
  const type = document.getElementById('docType').value;
  const tpl  = templates[type] || templates['Еженедельный доклад руководству'];
  const now  = new Date(), fmt = d => `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
  this.disabled = true; this.textContent = 'Формирование…';
  setTimeout(() => {
    document.getElementById('reportPreview').innerHTML = `
      <div class="rp-meta">${tpl.title} · ${fmt(now)} · Сформирован: ИИ-агент НГ РК</div>
      ${tpl.secs.map(s=>`<div class="rp-sec"><div class="rp-stitle">${s.h}</div><p>${s.t}</p></div>`).join('')}`;
    this.disabled = false;
    this.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>Сгенерировать';
  }, 1000);
});

// ── Monitor live bars ────────────────────────────────────────────────────────
const base = [72, 41, 28, 19, 33];
setInterval(() => {
  document.querySelectorAll('.mc-fill').forEach((f, i) => {
    const v = Math.min(95, Math.max(5, base[i] + (Math.random()-.5)*8));
    f.style.width = v.toFixed(0)+'%';
    const meta = f.closest('.monitor-card')?.querySelector('.mc-meta span');
    if (meta) meta.textContent = `CPU: ${v.toFixed(0)}%`;
  });
}, 3000);

// ══════════════════════════════════════════════════════
// AGENT 4 — NPA Analysis (AI-Expert style)
// ══════════════════════════════════════════════════════

// ── Tab switching ────────────────────────────────────
document.querySelectorAll('.npa-tab[data-npatab]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.npa-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.npa-tabpanel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById('npatab-' + tab.dataset.npatab);
    if (panel) panel.classList.add('active');
  });
});

// ── File upload — Group A & B ────────────────────────
function setupDropzone(dropId, inputId, listId) {
  const drop  = document.getElementById(dropId);
  const input = document.getElementById(inputId);
  const list  = document.getElementById(listId);
  if (!drop || !input || !list) return;

  const files = [];

  function renderFiles() {
    list.innerHTML = files.map((f, i) => `
      <div class="npa-file-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span class="nfl-name">${escNPA(f.name)}</span>
        <span class="nfl-size">${(f.size/1024).toFixed(0)} KB</span>
        <button class="nfl-del" data-idx="${i}" title="Удалить">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>`).join('');
    list.querySelectorAll('.nfl-del').forEach(btn => {
      btn.addEventListener('click', () => { files.splice(+btn.dataset.idx, 1); renderFiles(); });
    });
  }

  function addFiles(newFiles) {
    Array.from(newFiles).forEach(f => { if (!files.find(e => e.name===f.name)) files.push(f); });
    renderFiles();
  }

  input.addEventListener('change', () => { addFiles(input.files); input.value=''; });
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('dragover'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('dragover'); addFiles(e.dataTransfer.files); });

  return () => files;
}

const getFilesA = setupDropzone('dropA','fileInputA','fileListA');
const getFilesB = setupDropzone('dropB','fileInputB','fileListB');

function escNPA(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ── Run analysis button ──────────────────────────────
const npaRunBtn = document.getElementById('npaRunBtn');
if (npaRunBtn) {
  npaRunBtn.addEventListener('click', () => {
    // Switch to results tab
    document.querySelectorAll('.npa-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.npa-tabpanel').forEach(p => p.classList.remove('active'));
    document.querySelector('.npa-tab[data-npatab="results"]').classList.add('active');
    document.getElementById('npatab-results').classList.add('active');

    // Show progress, hide others
    document.getElementById('npaEmpty').style.display = 'none';
    document.getElementById('npaResultsLayout').style.display = 'none';
    document.getElementById('npaProgressWrap').style.display = 'flex';

    npaRunBtn.disabled = true;

    // Animate progress
    const fill  = document.getElementById('npbFill');
    const pct   = document.getElementById('npbPct');
    const steps = ['npbs1','npbs2','npbs3','npbs4'];
    const stepThresholds = [0, 30, 60, 85];
    let progress = 0;
    const duration = 6000;
    const start = Date.now();

    const ticker = setInterval(() => {
      const elapsed = Date.now() - start;
      progress = Math.min(100, Math.round((elapsed / duration) * 100));
      fill.style.width = progress + '%';
      pct.textContent  = progress + '%';

      // Activate steps
      stepThresholds.forEach((threshold, i) => {
        const el = document.getElementById(steps[i]);
        if (!el) return;
        const next = stepThresholds[i+1] ?? 101;
        el.classList.remove('active','done');
        if (progress >= threshold && progress < next) el.classList.add('active');
        else if (progress >= next) el.classList.add('done');
      });

      if (progress >= 100) {
        clearInterval(ticker);
        setTimeout(showResults, 400);
      }
    }, 80);
  });
}

function showResults() {
  document.getElementById('npaProgressWrap').style.display = 'none';
  document.getElementById('npaResultsLayout').style.display = 'grid';
  document.getElementById('npaRunBtn').disabled = false;

  // Update badge on tab
  const badge = document.getElementById('npaTabBadge');
  if (badge) { badge.style.display = 'inline'; badge.textContent = '19'; }

  // Update filename from uploaded file if available
  const filesA = getFilesA ? getFilesA() : null;
  const fnEl = document.getElementById('ndpFilename');
  if (fnEl && filesA && filesA.length) fnEl.textContent = filesA[0].name;
}

// ── Results filter ───────────────────────────────────
document.querySelectorAll('.nfp-filter[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nfp-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.nfp-item[data-severity]').forEach(item => {
      item.style.display = (f === 'all' || item.dataset.severity === f) ? '' : 'none';
    });
  });
});

// ── Page tabs for document viewer ───────────────────
document.querySelectorAll('.ndp-page-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ndp-page-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ══════════════════════════════════════════════════════
// AGENT 5 — Analytics & Reports
// ══════════════════════════════════════════════════════

// Set dates on load
(function setA5Dates() {
  const now = new Date();
  const fmt = d => `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
  const fmtFull = d => `${fmt(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  const el1 = document.getElementById('a5DocDate');
  const el2 = document.getElementById('a5FooterDate');
  if (el1) el1.textContent = fmtFull(now);
  if (el2) el2.textContent = fmt(now);
})();

// Document type tabs
document.querySelectorAll('.a5-type-tab[data-doctype]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.a5-type-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

// History items
document.querySelectorAll('.a5-hist-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.a5-hist-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
  });
});

const a5Templates = {
  'Еженедельный доклад руководству': {
    title: 'ЕЖЕНЕДЕЛЬНЫЙ ДОКЛАД',
    sections: [
      { h:'1. Обстановка на объектах', t:'За отчётный период зафиксировано 1 247 проходов через КПП. Нештатных ситуаций — 3 (все отработаны в установленные сроки). Транспортных инцидентов — 2.' },
      { h:'2. Кадровая ситуация', t:'Личный состав укомплектован на 98.2% от штата. Больничных листов: 4. Внеплановых нарядов: 7. Дисциплинарных взысканий: 0.' },
      { h:'3. Результаты видеоаналитики', t:'Система детекции зафиксировала 3 тревожных события. Система ГРНЗ распознала 660 ТС, отказано в проезде — 2 ТС.' },
      { h:'4. Выводы и рекомендации', t:'Обстановка стабильная. <strong>Рекомендуется:</strong> усилить контроль на КПП-01 в ночное время; актуализировать базу разрешённых ТС.' },
    ]
  },
  'Аналитическая справка': {
    title: 'АНАЛИТИЧЕСКАЯ СПРАВКА',
    sections: [
      { h:'1. Предмет анализа', t:'Анализ эффективности применения ИИ-агентов платформы НГ РК за текущий месяц. Источники: видеоаналитика, журналы событий, кадровые данные.' },
      { h:'2. Ключевые показатели', t:'Агент 1: точность 99.1%, обработано 12 470 лиц. Агент 2: точность 99.5%, 3 420 ТС. Агент 3: 2 470 запросов, среднее время 1.4 с.' },
      { h:'3. Выявленные тенденции', t:'Число нарушений снизилось на 12% по сравнению с предыдущим периодом. Время реагирования сократилось с 8.4 до 2.1 мин.' },
      { h:'4. Аналитические выводы', t:'Системы функционируют в штатном режиме. Рекомендуется расширить биометрическую базу и интегрировать агент 4 с базами МВД.' },
    ]
  },
  'Статистический отчёт': {
    title: 'СТАТИСТИЧЕСКИЙ ОТЧЁТ',
    sections: [
      { h:'1. Идентификация личности', t:'Всего идентификаций: 12 470. Авторизованных: 12 433 (99.7%). Тревог: 37 (0.3%). Среднее время: 0.12 сек.' },
      { h:'2. Транспортный контроль', t:'Въездов/выездов: 3 420. Разрешённых: 3 416 (99.9%). Отказано: 4 (0.1%). Нераспознанных номеров: 17 (0.5%).' },
      { h:'3. Корпоративный ИИ-агент', t:'Запросов: 2 470. Документов: 438. Консультаций: 312. Отчётов: 38.' },
      { h:'4. Итоговые показатели', t:'Общий аптайм платформы: 99.7%. Среднее число запросов в сутки: 1 240. Сэкономлено человеко-часов: 126.' },
    ]
  },
  'Сравнительный анализ': {
    title: 'СРАВНИТЕЛЬНЫЙ АНАЛИЗ',
    sections: [
      { h:'1. Период сравнения', t:'Сравниваются показатели безопасности: до внедрения платформы (I кв. 2024) и после (I кв. 2025).' },
      { h:'2. Динамика показателей', t:'Время реагирования: −75% (с 8.4 до 2.1 мин). Нарушения периметра: −63%. Трудозатраты на документооборот: −68%.' },
      { h:'3. Финансовая эффективность', t:'Экономия фонда рабочего времени: 4.2 ч/сут · 365 = 1 533 ч/год на документооборот. ROI внедрения: положительный.' },
      { h:'4. Рекомендации', t:'Расширить базу биометрических шаблонов. Интегрировать с МВД. Обновить агент 1 до v2.5 к III кварталу 2025.' },
    ]
  },
  'Оперативная сводка': {
    title: 'ОПЕРАТИВНАЯ СВОДКА',
    sections: [
      { h:'1. Смена 08:00 — 20:00', t:'Происшествий — 1 (задержан неустановленный гражданин на КПП-01, передан дежурному). Тревожных срабатываний — 3, все проверены.' },
      { h:'2. Транспортный контроль', t:'Въездов: 87. Выездов: 84. Задержано ТС: 1 (запрещённый номер, уведомлена служба МВД).' },
      { h:'3. Кадровый состав смены', t:'Заступило по штату. Нарушений дисциплины не зафиксировано. Внеплановых нарядов: 0.' },
      { h:'4. Итог смены', t:'Смена прошла в штатном режиме. Платформа НГ РК функционировала без сбоев. Все системы в норме.' },
    ]
  },
};

// Generate button
const a5GenBtn = document.getElementById('generateBtn');
if (a5GenBtn) {
  a5GenBtn.addEventListener('click', () => {
    const activeTab = document.querySelector('.a5-type-tab.active');
    const type = activeTab ? activeTab.dataset.doctype : 'Еженедельный доклад руководству';
    const tpl  = a5Templates[type] || a5Templates['Еженедельный доклад руководству'];

    a5GenBtn.disabled = true;
    a5GenBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>Формирование…`;

    setTimeout(() => {
      const now = new Date();
      const fmt = d => `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
      const fmtFull = d => `${fmt(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;

      const titleEl = document.getElementById('a5DocTitle');
      const metaEl  = document.getElementById('a5DocDate');
      const footerEl = document.getElementById('a5FooterDate');
      const sectionsEl = document.getElementById('a5DocSections');

      if (titleEl)   titleEl.textContent  = tpl.title;
      if (metaEl)    metaEl.textContent   = fmtFull(now);
      if (footerEl)  footerEl.textContent = fmt(now);
      if (sectionsEl) sectionsEl.innerHTML = tpl.sections.map(s => `
        <div class="a5-doc-section">
          <div class="a5-doc-section-title">${s.h}</div>
          <p>${s.t}</p>
        </div>`).join('');

      a5GenBtn.disabled = false;
      a5GenBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>Сформировать документ`;
    }, 900);
  });
}

// Copy button
const a5CopyBtn = document.getElementById('a5CopyBtn');
if (a5CopyBtn) {
  a5CopyBtn.addEventListener('click', () => {
    const preview = document.getElementById('reportPreview');
    if (preview && navigator.clipboard) {
      navigator.clipboard.writeText(preview.innerText.trim());
      a5CopyBtn.textContent = 'Скопировано ✓';
      setTimeout(() => { a5CopyBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Скопировать`; }, 2000);
    }
  });
}
