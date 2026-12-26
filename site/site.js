// The owner changes these from the Google Sheet «لوحة موقع NEXORA PRO» (page «الموقع»), which holds only what this page shows.
// The values written in index.html stay when the sheet cannot be reached or a cell makes no sense.
const PANEL = '1oyQJJgitHgrAShbSPSOznwyXcDYqBGtBQD9CPzTviR0';

const all = (query) => document.querySelectorAll(query);
const group = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const days = (n) =>
  n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : n < 100 ? `${n} يوماً` : `${n} يوم`;
/** A whole number typed with Arabic or Latin digits, with or without separators; otherwise 0. */
const number = (text) => {
  const plain = text
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
    .replace(/[\s,،٬.]/g, '');
  return /^\d{1,7}$/.test(plain) ? Number(plain) : 0;
};

let phone = '22277102077';
let file = '';

function links() {
  for (const a of all('a[data-wa]')) {
    const text = a.dataset.wa || 'السلام عليكم، أريد أن أسأل عن برنامج NEXORA PRO';
    a.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  }
  if (file) document.getElementById('get').href = file;
}

function plan(price, term) {
  const box = document.createElement('div');
  box.className = 'plan';
  const line = (name, ...inside) => {
    const p = document.createElement('p');
    p.className = name;
    p.append(...inside);
    box.append(p);
  };
  const sum = document.createElement('b');
  sum.textContent = group(price);
  line('sum', sum, ' أوقية جديدة');
  line('', `${group(price * 10)} أوقية قديمة`);
  if (term) line('term', term);
  return box;
}

function show(rows) {
  const value = (name) => (rows.find((row) => row[0] === name) || ['', ''])[1];
  const price = number(value('السعر'));
  const term = value('مدة السعر');
  const plans = [
    [price, term],
    [number(value('خطة شهرية')), 'كل شهر'],
    [number(value('خطة سنوية')), 'كل سنة'],
  ].filter(([amount]) => amount > 0);
  if (plans.length)
    document.getElementById('plans').replaceChildren(...plans.map(([amount, t]) => plan(amount, t)));

  const free = number(value('أيام التجربة المجانية'));
  if (free > 0 && free <= 366) for (const el of all('[data-days]')) el.textContent = days(free);

  const digits = value('رقم الواتساب').replace(/\D/g, '');
  if (/^\d{11,15}$/.test(digits)) {
    phone = digits;
    const shown = digits.replace(/^222(\d\d)(\d\d)(\d\d)(\d\d)$/, '222 $1 $2 $3 $4');
    for (const el of all('[data-phone]')) el.textContent = `+${shown}`;
  }

  // The owner's own installer holds the vendor's panel: it is never offered here, even if pasted by mistake.
  const link = value('رابط التحميل');
  if (/^https:\/\/\S+$/.test(link) && !/owner|trial/i.test(link)) file = link;
  links();
}

window.nexoraPanel = (answer) => {
  if (!answer || answer.status !== 'ok') return;
  show(
    answer.table.rows.map((row) =>
      [0, 1].map((i) => String((row.c[i] && (row.c[i].f || row.c[i].v)) ?? '').trim()),
    ),
  );
};

links();
const ask = document.createElement('script');
ask.async = true;
ask.src =
  `https://docs.google.com/spreadsheets/d/${PANEL}/gviz/tq?headers=0&range=A1:B30` +
  `&sheet=${encodeURIComponent('الموقع')}&tqx=responseHandler:nexoraPanel`;
document.head.append(ask);

// The shortcuts: each one shows its own picture.
for (const tile of all('[data-show]'))
  tile.addEventListener('click', () => {
    for (const other of all('[data-show]')) {
      other.setAttribute('aria-pressed', String(other === tile));
      document.getElementById(`show-${other.dataset.show}`).hidden = other !== tile;
    }
  });

// A link or a download that needs steps opens them.
function open(id) {
  const steps = document.getElementById(id);
  if (!steps || steps.tagName !== 'DETAILS') return;
  steps.open = true;
  steps.scrollIntoView();
}
addEventListener('hashchange', () => open(location.hash.slice(1)));
open(location.hash.slice(1));
document.getElementById('get').addEventListener('click', () => setTimeout(open, 600, 'install'));

// On a phone the button opens the app itself; on a computer it leads to the steps.
const onPhone = document.getElementById('get-phone');
if (/iPhone|iPad|Android/i.test(navigator.userAgent)) onPhone.href = 'https://nexora-phone.nexorapro-mr.workers.dev/';
else onPhone.addEventListener('click', () => open('phone'));

// Most visitors arrive on a phone, and the program is for a computer.
document.getElementById('send').addEventListener('click', async () => {
  const url = location.href.split('#')[0] + '#download';
  const said = document.getElementById('sent');
  try {
    if (navigator.share) await navigator.share({ title: 'NEXORA PRO للكمبيوتر', url });
    else {
      await navigator.clipboard.writeText(url);
      said.textContent = 'نُسخ الرابط. افتحه من كمبيوتر المحل.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') said.textContent = url;
  }
});
