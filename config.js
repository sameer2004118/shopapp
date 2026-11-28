var APP_NAME = 'ShopApp';
var SUPABASE_URL = 'https://eykanpsexegdmsudzpid.supabase.co';
var SUPABASE_KEY = 'sb_publishable_BfSyCsOWGzcAq9C1iO0d5g_ax1WEq9N';

var BUSINESS_TYPES = {
  restaurant: { label: 'Restaurant', icon: '🍽️', mode: 'order', food: true, tables: true, tableLabel: 'Table', itemWord: 'Dish', menuWord: 'Menu', defaultCategories: ['Starters', 'Main Course', 'Drinks'] },
  cafe: { label: 'Cafe', icon: '☕', mode: 'order', food: true, tables: true, tableLabel: 'Table', itemWord: 'Item', menuWord: 'Menu', defaultCategories: ['Coffee', 'Snacks', 'Desserts'] },
  hotel: { label: 'Hotel', icon: '🏨', mode: 'order', food: true, tables: true, tableLabel: 'Room', itemWord: 'Item', menuWord: 'Menu', defaultCategories: ['Breakfast', 'Meals', 'Drinks', 'Services'] },
  salon: { label: 'Salon / Spa', icon: '💇', mode: 'booking', food: false, tables: false, tableLabel: '', itemWord: 'Service', menuWord: 'Services', defaultCategories: ['Hair', 'Skin', 'Spa'] },
  barber: { label: 'Barber Shop', icon: '💈', mode: 'booking', food: false, tables: false, tableLabel: '', itemWord: 'Service', menuWord: 'Services', defaultCategories: ['Haircut', 'Beard', 'Packages'] },
  shop: { label: 'Shop / Store', icon: '🛍️', mode: 'order', food: false, tables: false, tableLabel: '', itemWord: 'Product', menuWord: 'Products', defaultCategories: ['General'] },
  other: { label: 'Other Business', icon: '🏪', mode: 'order', food: false, tables: false, tableLabel: '', itemWord: 'Item', menuWord: 'Items', defaultCategories: ['General'] }
};

var ORDER_STATUS_LABEL = { 'new': 'New', accepted: 'Accepted', preparing: 'Preparing', ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled' };
var BOOKING_STATUS_LABEL = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No-show' };

var FALLBACK_IMG = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">' +
  '<rect width="300" height="300" fill="#efe9e1"/>' +
  '<circle cx="150" cy="130" r="62" fill="none" stroke="#c8bcae" stroke-width="10"/>' +
  '<circle cx="150" cy="130" r="34" fill="none" stroke="#c8bcae" stroke-width="6"/>' +
  '<text x="150" y="245" font-family="Arial,sans-serif" font-size="26" fill="#a3978a" text-anchor="middle">No Image</text>' +
  '</svg>'
);

function typeInfo(t) { return BUSINESS_TYPES[t] || BUSINESS_TYPES.other; }

function $(id) { return document.getElementById(id); }

function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function money(n, cur) {
  var num = Number(n);
  if (!isFinite(num)) { num = 0; }
  return (cur || '') + ' ' + num.toFixed(2);
}

function shortId(id) { return String(id || '').slice(0, 4).toUpperCase(); }

function digitsOnly(s) { return String(s || '').replace(/\D/g, ''); }

function newUuid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') { return window.crypto.randomUUID(); }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function todayStr() {
  var d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

var _toastTimer = null;
function toast(msg) {
  var el = $('toast');
  if (!el) { return; }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
}

function friendlyError(err) {
  var m = (err && (err.message || err.error_description)) || String(err || 'Something went wrong');
  if (/Invalid login/i.test(m)) { return 'Email ya password galat hai.'; }
  if (/Email not confirmed/i.test(m)) { return 'Pehle apna email confirm karein (inbox aur spam folder check karein).'; }
  if (/already registered|already been registered/i.test(m)) { return 'Yeh email pehle se registered hai. Login karein.'; }
  if (/Password should be/i.test(m)) { return 'Password kam se kam 6 characters ka hona chahiye.'; }
  if (/rate limit|too many/i.test(m)) { return 'Bahut zyada koshish ho gayi. Thodi der baad try karein.'; }
  if (/Failed to fetch|NetworkError|network/i.test(m)) { return 'Internet connection check karein aur dobara try karein.'; }
  return m;
}

function copyText(text) {
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) { toast('Copied!'); } else { window.prompt('Copy this:', text); }
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(function () { toast('Copied!'); }, fallback);
  } else {
    fallback();
  }
}

function attachImgFallback(container) {
  Array.prototype.forEach.call(container.querySelectorAll('img[data-fb]'), function (img) {
    img.addEventListener('error', function () {
      if (this.getAttribute('data-failed') !== '1') {
        this.setAttribute('data-failed', '1');
        this.src = FALLBACK_IMG;
      }
    });
  });
}

function openModal(id) {
  $(id).classList.add('open');
  document.body.classList.add('noscroll');
}

function closeModal(id) {
  $(id).classList.remove('open');
  if (!document.querySelector('.overlay.open')) { document.body.classList.remove('noscroll'); }
}

function wireModals() {
  Array.prototype.forEach.call(document.querySelectorAll('.overlay'), function (ov) {
    ov.addEventListener('click', function (e) { if (e.target === ov) { closeModal(ov.id); } });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (btn) {
    btn.addEventListener('click', function () { closeModal(btn.getAttribute('data-close')); });
  });
}

function registerSW() {
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
}
