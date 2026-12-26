/* ===== Настройки сайта ===== */
const DEFAULTS = {
  status: 'Айгерим в сети • 2 акционных места на этой неделе',
  title: 'Хватит терять клиентов в переписках! Запущу для вас готовый сайт за 48 часов, который сам приводит заявки',
  sub: 'Пока конкуренты часами отвечают в директ, ваши клиенты сразу видят понятный прайс, влюбляются в подачу и записываются в WhatsApp в 1 клик. Полный запуск в интернет, настройка SEO и удобное управление уже включены.',
  promoText: 'Скидка <b>30%</b> + базовая SEO-настройка в подарок',
  places: 2,
  avatar: '',
  prices: { card: 2000, cardOld: 3000, landing: 4500, landingOld: 6500, mini: 6500, miniOld: 9000, sub: 700 },
  contacts: { wa: 'https://wa.me', tg: 'https://t.me', ig: 'https://instagram.com' },
  reviews: [
    { name: 'Гульнара', role: 'салон красоты, Бишкек', text: 'Айгерим сделала сайт за 2 дня! Теперь клиенты записываются сами через сайт, а не только в директ. Уже окупился за первую неделю.', stars: 5 },
    { name: 'Марат', role: 'фитнес-тренер', text: 'Боялся, что не разберусь в админке. Оказалось — меняю цены с телефона за 10 секунд. Плюс заявки из Google уже пошли.', stars: 5 },
    { name: 'Айпери', role: 'кофейня', text: 'Заказала меню-каталог для кофейни. Красиво, быстро, клиенты сканируют QR и сразу видят цены. Спасибо за заботу в деталях!', stars: 5 }
  ]
};

function loadSettings() {
  let s = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    const embedded = JSON.parse(document.getElementById('site-data').textContent || '{}');
    s = mergeDeep(s, embedded);
  } catch (e) {}
  try {
    const local = JSON.parse(localStorage.getItem('aygerim_site') || '{}');
    s = mergeDeep(s, local);
  } catch (e) {}
  return s;
}

function mergeDeep(target, src) {
  for (const k in src) {
    if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && target[k]) {
      mergeDeep(target[k], src[k]);
    } else {
      target[k] = src[k];
    }
  }
  return target;
}

let settings = loadSettings();

const waBase = () => settings.contacts.wa || 'https://wa.me';
const waLink = (text) => waBase() + (waBase().includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(text);

function pluralPlaces(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'место';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'места';
  return 'мест';
}

/* ===== Применение настроек к странице ===== */
function applySettings() {
  document.getElementById('heroStatus').textContent = settings.status;
  document.getElementById('mainTitle').textContent = settings.title;
  document.getElementById('heroSub').textContent = settings.sub;
  document.getElementById('promoText').innerHTML = settings.promoText;
  const placesText = 'Осталось ' + settings.places + ' ' + pluralPlaces(settings.places);
  document.getElementById('placesLeft').textContent = placesText;
  document.querySelectorAll('.places-inline').forEach(el => el.textContent = settings.places);
  document.querySelectorAll('.sub-price-inline').forEach(el => el.textContent = settings.prices.sub + ' сом');
  document.getElementById('subPriceText').textContent = 'Абонентское сопровождение — ' + settings.prices.sub + ' сом/мес';

  // Аватар
  const img = document.getElementById('avatarImg');
  const svg = document.getElementById('avatarSvg');
  if (settings.avatar) {
    img.src = settings.avatar;
    img.hidden = false;
    svg.style.display = 'none';
  } else {
    img.hidden = true;
    img.removeAttribute('src');
    svg.style.display = '';
  }

  // Контакты
  document.getElementById('dockWa').href = settings.contacts.wa;
  document.getElementById('dockTg').href = settings.contacts.tg;
  document.getElementById('dockIg').href = settings.contacts.ig;
  document.getElementById('stepsCta').href = waLink('Здравствуйте! Хочу заказать сайт — расскажите про первый шаг.');

  // Кнопки "Хочу похожий"
  document.querySelectorAll('.work-cta').forEach(a => {
    a.href = waLink(a.dataset.wa);
  });

  renderCalc();
  renderReviews();
}

/* ===== Калькулятор ===== */
const FORMATS = [
  { key: 'card',    name: 'Сайт-визитка для Instagram', days: 2 },
  { key: 'landing', name: 'Продающий лендинг',         days: 3 },
  { key: 'mini',    name: 'Мини-приложение в Telegram', days: 3 }
];

let selectedFormat = 'card';

function renderCalc() {
  const wrap = document.getElementById('formatOptions');
  wrap.innerHTML = '';
  FORMATS.forEach(f => {
    const p = settings.prices;
    const btn = document.createElement('button');
    btn.className = 'option' + (f.key === selectedFormat ? ' selected' : '');
    btn.dataset.key = f.key;
    btn.innerHTML =
      '<span class="opt-name">' + f.name + '</span>' +
      '<span class="opt-price"><s>' + p[f.key + 'Old'].toLocaleString('ru-RU') + '</s>' +
      p[f.key].toLocaleString('ru-RU') + ' сом</span>';
    btn.addEventListener('click', () => {
      selectedFormat = f.key;
      wrap.querySelectorAll('.option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      recalc();
    });
    wrap.appendChild(btn);
  });

  const extras = document.getElementById('extraOptions');
  extras.innerHTML = '';
  const items = [
    { key: 'panel', label: 'Админ-панель для самостоятельных правок', price: 0, unit: '', note: 'бесплатно!' },
    { key: 'sub',   label: 'Абонентское сопровождение и обновление контента', price: settings.prices.sub, unit: 'сом/мес', note: '+' + settings.prices.sub + ' сом/мес' },
    { key: 'seo',   label: 'Усиленная SEO-оптимизация', price: 0, unit: '', note: 'в подарок по акции!', checked: true, disabled: true }
  ];
  items.forEach(it => {
    const label = document.createElement('label');
    label.className = 'check-row';
    label.innerHTML =
      '<input type="checkbox" class="extra" data-key="' + it.key + '" data-price="' + it.price + '"' +
      (it.checked ? ' checked' : '') + (it.disabled ? ' disabled' : '') + '>' +
      '<span class="check-box"></span>' +
      '<span>' + it.label + '</span><em class="' + (it.price === 0 ? 'free' : '') + '">' + it.note + '</em>';
    extras.appendChild(label);
    const cb = label.querySelector('.extra');
    cb.addEventListener('change', recalc);
  });
  recalc();
}

function recalc() {
  const p = settings.prices;
  let price = p[selectedFormat];
  let old = p[selectedFormat + 'Old'];
  document.querySelectorAll('.extra:not(:disabled)').forEach(cb => {
    if (cb.checked) {
      const key = cb.dataset.key;
      const val = key === 'sub' ? p.sub : 0;
      price += val;
      old += val;
    }
  });
  document.getElementById('totalPrice').textContent = price.toLocaleString('ru-RU') + ' сом';
  const saved = old - price;
  document.getElementById('totalRec').textContent = saved > 0 ? 'вы экономите ' + saved.toLocaleString('ru-RU') + ' сом' : '';
}

function getExtrasText() {
  const names = [];
  document.querySelectorAll('.check-row').forEach(row => {
    const cb = row.querySelector('.extra');
    if (cb && cb.checked && !cb.disabled) {
      names.push(row.querySelector('span:not(.check-box)').textContent.trim());
    }
  });
  return names.length ? names.join(', ') : 'без дополнений';
}

document.getElementById('sendCalc').addEventListener('click', () => {
  const fmt = FORMATS.find(f => f.key === selectedFormat);
  const msg =
    'Здравствуйте, Айгерим! Хочу зафиксировать акцию 🔥\n\n' +
    'Сайт: ' + fmt.name + '\n' +
    'Дополнительно: ' + getExtrasText() + '\n' +
    'Итого по акции: ' + document.getElementById('totalPrice').textContent + '\n' +
    'Мой Instagram: ';
  window.open(waLink(msg), '_blank');
});

/* ===== Отзывы ===== */
function renderReviews() {
  const list = document.getElementById('reviewsList');
  list.innerHTML = '';
  settings.reviews.forEach(r => {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.innerHTML =
      '<div class="review-stars">' + '★'.repeat(r.stars || 5) + '</div>' +
      '<p class="review-text">«' + r.text + '»</p>' +
      '<div class="review-name">' + r.name + ' <span>— ' + r.role + '</span></div>';
    list.appendChild(card);
  });
}

/* ===== Модальные окна ===== */
document.querySelectorAll('[data-modal]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.modal));
});
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});
document.querySelectorAll('.modal-overlay').forEach(ov => {
  ov.addEventListener('click', e => { if (e.target === ov) ov.hidden = true; });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay').forEach(o => o.hidden = true);
});
function openModal(id) { document.getElementById(id).hidden = false; }
function closeModal(id) { document.getElementById(id).hidden = true; }

/* ===== Аккордеон болей ===== */
document.querySelectorAll('.pain-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer = document.getElementById(btn.dataset.a);
    const isOpen = !answer.hidden;
    document.querySelectorAll('.pain-answer').forEach(a => a.hidden = true);
    document.querySelectorAll('.pain-item').forEach(b => b.classList.remove('open'));
    if (!isOpen) { answer.hidden = false; btn.classList.add('open'); }
  });
});

/* ===== Чат ===== */
const typing = document.getElementById('typing');
let typingTimer = null, activeQ = null;
document.querySelectorAll('.q-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const qid = btn.dataset.q;
    const msg = document.getElementById('a-' + qid);
    document.querySelectorAll('.q-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.a-msg').forEach(m => m.hidden = true);
    clearTimeout(typingTimer);
    typing.hidden = true;
    if (activeQ === qid) { activeQ = null; return; }
    activeQ = qid;
    typing.hidden = false;
    typingTimer = setTimeout(() => {
      typing.hidden = true;
      msg.hidden = false;
      const waBtn = msg.querySelector('.a-btn');
      waBtn.href = waLink(waBtn.dataset.wa);
    }, 900 + Math.random() * 700);
  });
});

/* ===== Таймер акции ===== */
function getPromoEnd() {
  const now = new Date();
  const end = new Date(now);
  end.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
  end.setHours(23, 59, 59, 999);
  return end;
}
const promoEnd = getPromoEnd();
function updateTimer() {
  const diff = Math.max(0, promoEnd - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  const set = (id, v) => document.getElementById(id).textContent = String(v).padStart(2, '0');
  set('td', d); set('th', h); set('tm', m); set('ts', s);
}
updateTimer();
setInterval(updateTimer, 1000);

/* ===== Свечение плиток за курсором ===== */
document.querySelectorAll('.tile').forEach(tile => {
  tile.addEventListener('mousemove', e => {
    const r = tile.getBoundingClientRect();
    tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ===== Копирование ссылки ===== */
let toastTimer;
function showToast(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
document.getElementById('copyLink').addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href)
    .then(() => showToast('Ссылка на портфолио скопирована!'))
    .catch(() => showToast('Не удалось скопировать — скопируйте адрес вручную'));
});

/* ===== Админ-панель ===== */
const adminOverlay = document.getElementById('adminOverlay');
const adminLogin = document.getElementById('adminLogin');
const adminPanel = document.getElementById('adminPanel');
const ADMIN_PASS = '2026';
let adminUnlocked = false;

function openAdmin() {
  adminOverlay.hidden = false;
  if (adminUnlocked) { adminLogin.hidden = true; adminPanel.hidden = false; }
  else { adminLogin.hidden = false; adminPanel.hidden = true; document.getElementById('adminPass').focus(); }
}

// замочек в футере
document.getElementById('lockBtn').addEventListener('click', openAdmin);
// тройной клик по аватару
let avatarClicks = 0, avatarTimer = null;
document.getElementById('avatarWrap').addEventListener('click', () => {
  avatarClicks++;
  clearTimeout(avatarTimer);
  avatarTimer = setTimeout(() => avatarClicks = 0, 800);
  if (avatarClicks >= 3) { avatarClicks = 0; openAdmin(); }
});

document.getElementById('adminClose').addEventListener('click', () => adminOverlay.hidden = true);
adminOverlay.addEventListener('click', e => { if (e.target === adminOverlay) adminOverlay.hidden = true; });

document.getElementById('adminEnter').addEventListener('click', tryLogin);
document.getElementById('adminPass').addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });
function tryLogin() {
  if (document.getElementById('adminPass').value === ADMIN_PASS) {
    adminUnlocked = true;
    adminLogin.hidden = true;
    adminPanel.hidden = false;
    fillAdminForm();
  } else {
    showToast('Неверный пароль');
  }
}

function fillAdminForm() {
  document.getElementById('admStatus').value = settings.status;
  document.getElementById('admTitle').value = settings.title;
  document.getElementById('admSub').value = settings.sub;
  document.getElementById('admPromo').value = settings.promoText;
  document.getElementById('admPlaces').value = settings.places;
  const p = settings.prices;
  document.getElementById('admP_card').value = p.card;
  document.getElementById('admP_cardOld').value = p.cardOld;
  document.getElementById('admP_landing').value = p.landing;
  document.getElementById('admP_landingOld').value = p.landingOld;
  document.getElementById('admP_mini').value = p.mini;
  document.getElementById('admP_miniOld').value = p.miniOld;
  document.getElementById('admP_sub').value = p.sub;
  document.getElementById('admC_wa').value = settings.contacts.wa;
  document.getElementById('admC_tg').value = settings.contacts.tg;
  document.getElementById('admC_ig').value = settings.contacts.ig;

  // превью аватара
  const prev = document.getElementById('adminAvatarPreview');
  if (settings.avatar) {
    prev.innerHTML = '<img src="' + settings.avatar + '" style="width:100%;height:100%;object-fit:cover;border-radius:18px">';
  } else {
    prev.textContent = '😊';
  }

  // отзывы
  const wrap = document.getElementById('admReviews');
  wrap.innerHTML = '';
  settings.reviews.forEach((r, i) => {
    const div = document.createElement('div');
    div.className = 'admin-rev';
    div.innerHTML =
      '<b>Отзыв ' + (i + 1) + '</b>' +
      '<input type="text" class="admin-input" data-f="name" placeholder="Имя" value="' + escAttr(r.name) + '">' +
      '<input type="text" class="admin-input" data-f="role" placeholder="Роль / город" value="' + escAttr(r.role) + '">' +
      '<textarea class="admin-input admin-area" data-f="text" rows="2" placeholder="Текст отзыва">' + escHtml(r.text) + '</textarea>';
    wrap.appendChild(div);
  });
}

function escAttr(s) { return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

// загрузка фото
document.getElementById('avatarFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('Фото слишком большое — выберите до 2 МБ'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    settings.avatar = reader.result;
    applySettings();
    document.getElementById('adminAvatarPreview').innerHTML =
      '<img src="' + settings.avatar + '" style="width:100%;height:100%;object-fit:cover;border-radius:18px">';
    showToast('Фото загружено! Не забудьте «Сохранить»');
  };
  reader.readAsDataURL(file);
});

document.getElementById('avatarReset').addEventListener('click', () => {
  settings.avatar = '';
  applySettings();
  document.getElementById('adminAvatarPreview').textContent = '😊';
  showToast('Возвращён стандартный аватар');
});

// сохранение
document.getElementById('adminSave').addEventListener('click', () => {
  settings.status = document.getElementById('admStatus').value.trim() || settings.status;
  settings.title = document.getElementById('admTitle').value.trim() || settings.title;
  settings.sub = document.getElementById('admSub').value.trim() || settings.sub;
  settings.promoText = document.getElementById('admPromo').value.trim() || settings.promoText;
  settings.places = Math.max(0, parseInt(document.getElementById('admPlaces').value) || 0);

  const num = id => Math.max(0, parseInt(document.getElementById(id).value) || 0);
  settings.prices = {
    card: num('admP_card'), cardOld: num('admP_cardOld'),
    landing: num('admP_landing'), landingOld: num('admP_landingOld'),
    mini: num('admP_mini'), miniOld: num('admP_miniOld'),
    sub: num('admP_sub')
  };

  settings.contacts = {
    wa: document.getElementById('admC_wa').value.trim() || 'https://wa.me',
    tg: document.getElementById('admC_tg').value.trim() || 'https://t.me',
    ig: document.getElementById('admC_ig').value.trim() || 'https://instagram.com'
  };

  // отзывы
  const revs = [];
  document.querySelectorAll('#admReviews .admin-rev').forEach(div => {
    revs.push({
      name: div.querySelector('[data-f="name"]').value.trim() || 'Клиент',
      role: div.querySelector('[data-f="role"]').value.trim() || '',
      text: div.querySelector('[data-f="text"]').value.trim() || '',
      stars: 5
    });
  });
  if (revs.length) settings.reviews = revs;

  try {
    localStorage.setItem('aygerim_site', JSON.stringify(settings));
  } catch (e) {
    showToast('Не удалось сохранить фото (слишком большое). Уменьшите фото.');
    return;
  }
  applySettings();
  showToast('Изменения сохранены!');
});

// экспорт index.html с зашитыми настройками
document.getElementById('adminExport').addEventListener('click', () => {
  // сначала сохраняем, чтобы экспорт был актуальным
  document.getElementById('adminSave').click();
  try {
    document.getElementById('site-data').textContent = JSON.stringify(settings);
    let html = document.documentElement.outerHTML;
    html = '<!DOCTYPE html>\n' + html;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('index.html скачан! Загрузите его на хостинг.');
  } catch (e) {
    showToast('Ошибка экспорта: ' + e.message);
  }
});

/* ===== Старт ===== */
applySettings();
