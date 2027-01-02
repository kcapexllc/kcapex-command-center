// DEMO MODE (remove this block, and set real prices and accounts below, before selling):
// placeholder payment accounts, nothing is sent or charged.
const realFetch = window.fetch;
window.fetch = (u, o) => (o && o.method === 'POST') ? Promise.resolve({ ok: true }) : realFetch(u, o);
document.addEventListener('click', (e) => {
  const a = e.target.closest('#paynow');
  if (!a) return;
  e.preventDefault();
  let m = document.getElementById('demopay');
  if (!m) { m = document.createElement('p'); m.id = 'demopay'; m.className = 'msg'; m.setAttribute('role', 'status'); a.after(m); }
  m.textContent = a.href.includes('cash.app') ? 'Demo: on the live site this button opens Cash App at ' + a.href + ' with the total already filled in. YOUR-NAME is where your $cashtag goes.' : 'Demo: on the live site this button opens your Square or Stripe card payment page, where the buyer pays by card, Apple Pay or Google Pay.';
});
addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('p');
  b.textContent = 'Checkout preview: online payment is not connected yet.';
  b.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;background:#0b0b0b;color:#fff;font:600 13px/1.3 Inter,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:92vw;text-align:center';
  document.body.appendChild(b);
});
// Luv Bond shop: cart, checkout and payment links.
// Nothing is for sale until a product below has a price, and no payment
// button works until its account is filled in here.
const CONFIG = {
  cardLink: 'https://example.com/your-card-link',      // Stripe or Square payment link (cards, Apple Pay, Google Pay)
  cashapp: 'YOUR-NAME',       // Cash App $cashtag, without the $
  shipFlat: null,    // flat shipping in dollars, e.g. 6. null = "confirmed by email"
  shipFreeOver: null // free shipping at this subtotal, e.g. 50. null = never
};
// One listing per color. More glue and thread colors are coming soon.
const PRODUCTS = [
  { id: 'glue-blue', name: 'Blue Hair Bonding Glue', price: 6.99 },
  { id: 'glue-red', name: 'Red Hair Bonding Glue', price: 6.99 },
  { id: 'glue-yellow', name: 'Yellow Hair Bonding Glue', price: 6.99 },
  { id: 'thread-blue', name: 'Blue Hair Sewing Thread', price: 3.99 },
  { id: 'thread-red', name: 'Red Hair Sewing Thread', price: 3.99 },
  { id: 'thread-yellow', name: 'Yellow Hair Sewing Thread', price: 3.99 },
  { id: 'bond-remover', name: 'Bonding Oil Remover', price: 10.49 },
  { id: 'color-remover', name: 'Bonding Foam Remover', price: 13.99 },
  { id: 'conditioner', name: 'Leave-In Conditioner', price: 8.49 }
];
const ORDER_EMAIL = 'info@chibeautypros.com';
const METHODS = [
  ['card', 'Card, Apple Pay or Google Pay', CONFIG.cardLink],
  ['cashapp', 'Cash App', CONFIG.cashapp]
];

const $ = (s, r = document) => r.querySelector(s);
const money = (n) => '$' + n.toFixed(2);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const KEY = 'lbCart1';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
cart = cart.filter((l) => byId(l.id) && byId(l.id).price != null);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ } };

function totals() {
  const sub = cart.reduce((s, l) => s + byId(l.id).price * l.qty, 0);
  const known = CONFIG.shipFlat != null;
  const free = CONFIG.shipFreeOver != null && sub >= CONFIG.shipFreeOver;
  const ship = !known || free || sub === 0 ? 0 : CONFIG.shipFlat;
  return { sub, ship, shipKnown: known, tot: sub + ship };
}
const lineName = (l) => byId(l.id).name + (l.opt ? ' (' + l.opt + ')' : '');
const count = () => cart.reduce((s, l) => s + l.qty, 0);

// Product cards: price and Add to cart
const shopOpen = PRODUCTS.some((p) => p.price != null);
document.querySelectorAll('.line li[data-id]').forEach((li) => {
  const p = byId(li.dataset.id);
  const box = document.createElement('div');
  box.className = 'buy';
  if (p.price == null) {
    box.innerHTML = '<span class="price soon">Price coming soon</span>';
  } else {
    const sel = p.options
      ? '<label class="opt">Color<select>' + p.options.map((o) => '<option>' + o + '</option>').join('') + '</select></label>'
      : '';
    box.innerHTML = '<span class="price">' + money(p.price) + '</span>' + sel + '<button class="btn solid small" type="button">Add to cart</button>';
    $('button', box).addEventListener('click', () => {
      const opt = p.options ? $('select', box).value : '';
      const hit = cart.find((l) => l.id === p.id && l.opt === opt);
      if (hit) hit.qty = Math.min(20, hit.qty + 1); else cart.push({ id: p.id, opt, qty: 1 });
      save(); badge(); show('cart');
    });
  }
  li.appendChild(box);
});

const dlg = $('#cart');
const body = $('#cartbody');
const cartBtn = $('#cartbtn');
function badge() { $('#cartn').textContent = count(); }
if (shopOpen) { cartBtn.hidden = false; badge(); }
cartBtn.addEventListener('click', () => show('cart'));
$('#cartclose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

function summary() {
  const t = totals();
  return '<dl class="sum"><div><dt>Subtotal</dt><dd>' + money(t.sub) + '</dd></div>' +
    '<div><dt>Shipping</dt><dd>' + (t.shipKnown ? (t.ship ? money(t.ship) : 'Free') : 'Confirmed by email') + '</dd></div>' +
    '<div class="tot"><dt>Total</dt><dd>' + money(t.tot) + '</dd></div></dl>';
}

function show(view) {
  if (view === 'cart') renderCart(); else if (view === 'checkout') renderCheckout();
  if (!dlg.open) dlg.showModal();
}

function renderCart() {
  $('#carttitle').textContent = 'Your cart';
  if (!cart.length) { body.innerHTML = '<p class="empty">Your cart is empty.</p>'; return; }
  body.innerHTML = '<ul class="lines">' + cart.map((l, i) =>
    '<li><div><b>' + lineName(l) + '</b><span>' + money(byId(l.id).price) + ' each</span></div>' +
    '<div class="qty"><button type="button" data-i="' + i + '" data-d="-1" aria-label="One fewer">&minus;</button><span>' + l.qty +
    '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="One more">+</button></div></li>').join('') +
    '</ul>' + summary() + '<button class="btn solid" type="button" id="tocheckout">Checkout</button>';
  body.querySelectorAll('.qty button').forEach((b) => b.addEventListener('click', () => {
    const l = cart[+b.dataset.i];
    l.qty = Math.min(20, l.qty + +b.dataset.d);
    if (l.qty < 1) cart.splice(+b.dataset.i, 1);
    save(); badge(); renderCart();
  }));
  $('#tocheckout').addEventListener('click', () => show('checkout'));
}

function renderCheckout() {
  $('#carttitle').textContent = 'Checkout';
  const anyPay = METHODS.some((m) => m[2]);
  const f = (id, label, type, auto, extra) => '<label for="c-' + id + '">' + label + '<input id="c-' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + auto + '" ' + (extra || 'required') + '></label>';
  body.innerHTML = '<form id="checkout" novalidate>' +
    f('name', 'Full name', 'text', 'name') + f('email', 'Email', 'email', 'email') + f('phone', 'Phone (optional)', 'tel', 'tel', ' ') +
    f('address', 'Street address', 'text', 'street-address') +
    '<div class="row">' + f('city', 'City', 'text', 'address-level2') + f('state', 'State', 'text', 'address-level1') + f('zip', 'ZIP', 'text', 'postal-code') + '</div>' +
    '<fieldset><legend>How would you like to pay?</legend>' + METHODS.map((m) =>
      '<label class="pay' + (m[2] ? '' : ' off') + '"><input type="radio" name="payment" value="' + m[0] + '"' + (m[2] ? ' required' : ' disabled') + '>' + m[1] + (m[2] ? '' : ' <em>Coming soon</em>') + '</label>').join('') +
    '</fieldset>' + summary() +
    (anyPay ? '' : '<p class="msg">Online payment is being set up. Email ' + ORDER_EMAIL + ' to place an order.</p>') +
    '<p class="msg" id="cerr" role="alert" hidden></p>' +
    '<button class="btn solid" type="submit"' + (anyPay ? '' : ' disabled') + '>Place order and pay</button>' +
    '<button class="link" type="button" id="backcart">Back to cart</button></form>';
  $('#backcart').addEventListener('click', () => show('cart'));
  $('#checkout').addEventListener('submit', placeOrder);
}

function payUrl(pay, total, order, email) {
  const t = total.toFixed(2);
  if (pay === 'card') return CONFIG.cardLink + (CONFIG.cardLink.includes('?') ? '&' : '?') + 'client_reference_id=' + order + '&prefilled_email=' + encodeURIComponent(email);
  return 'https://cash.app/$' + CONFIG.cashapp + '/' + t;
}

async function placeOrder(e) {
  e.preventDefault();
  const form = e.target;
  const err = $('#cerr');
  if (!form.checkValidity()) {
    err.textContent = 'Please fill in your name, email, shipping address and a way to pay.';
    err.hidden = false;
    const bad = form.querySelector(':invalid');
    if (bad) bad.focus();
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const t = totals();
  const order = 'LB-' + Date.now().toString(36).toUpperCase().slice(-6);
  const items = cart.map((l) => l.qty + ' x ' + lineName(l) + ' @ ' + money(byId(l.id).price)).join('\n');
  const payName = METHODS.find((m) => m[0] === d.payment)[1];
  const data = { 'form-name': 'orders', order, name: d.name, email: d.email, phone: d.phone, address: d.address, city: d.city, state: d.state, zip: d.zip, payment: payName, items, total: money(t.tot) + (t.shipKnown ? '' : ' plus shipping') };
  $('button[type=submit]', form).disabled = true;
  let sent = false;
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
    sent = r.ok;
  } catch (x) { sent = false; }
  const text = 'Luv Bond order ' + order + '\n' + items + '\nTotal: ' + data.total + '\nPay with: ' + payName + '\n\n' + d.name + '\n' + d.email + (d.phone ? '\n' + d.phone : '') + '\n' + d.address + '\n' + d.city + ', ' + d.state + ' ' + d.zip;
  $('#carttitle').textContent = 'Almost done';
  body.innerHTML = '<p class="ordno">Order <b>' + order + '</b></p>' +
    '<p>' + (sent ? 'We have your order. Finish by paying ' + money(t.tot) + ' below.' : 'Your order could not be sent to us automatically. Pay below, then copy your order details and email them to ' + ORDER_EMAIL + '.') + '</p>' +
    '<a class="btn solid" id="paynow" target="_blank" rel="noopener">Pay ' + money(t.tot) + ' with ' + payName + '</a>' +
    '<label for="ordtext">Your order details<textarea id="ordtext" readonly rows="9"></textarea></label>' +
    '<button class="btn" type="button" id="copyord">Copy my order details</button>';
  $('#paynow').href = payUrl(d.payment, t.tot, order, d.email);
  $('#ordtext').value = text;
  $('#copyord').addEventListener('click', async (ev) => {
    try { await navigator.clipboard.writeText(text); ev.target.textContent = 'Copied'; }
    catch (x) { $('#ordtext').select(); }
  });
  cart = []; save(); badge();
}
