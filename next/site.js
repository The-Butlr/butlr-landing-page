(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const moves = document.documentElement.classList.contains('moves');

/* ---- Call back: change 'arranged' to 'instant' once the concierge can ring by itself ---- */
const CALL_BACK = 'arranged';
const PREVIEW = true; // true: the form sends nothing anywhere
const HOW = {
  arranged: 'Leave your number and a good time. We’ll ring you, explain what The Butlr does and book you a demo if you’d like one.',
  instant: 'Leave your number and our concierge rings you straight away. It explains what The Butlr does and can book you a demo on the call.'
};
$('#call-how').textContent = HOW[CALL_BACK];
if (CALL_BACK === 'instant') { $('[name=when]').placeholder = 'Now, or a better time'; $('#call-fine').textContent = 'The call is recorded.'; }

/* ---- The night ---- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const night = $('#night'), top = $('#top'), clock = $('#clock'), told = $('.told');
const pn = $('.photo-night'), pm = $('.photo-morning');
const spans = $$('#night [data-from]').map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to, kids: $$('[data-at]', el).map(k => ({ k, at: +k.dataset.at })) }));
const phG = $('.ph-guest'), phH = $('.ph-host'), tryEl = $('#try');
// p along the night -> minutes past 23:47
const mins = p => p < .43 ? p / .43 * 3 : p < .62 ? 3 + (p - .43) / .19 * 482 : 485 + clamp((p - .62) / .3) * 3;
function frame() {
  const vh = innerHeight, r = night.getBoundingClientRect();
  if (moves) {
    const p = clamp(-r.top / (r.height - vh));
    const m = Math.floor(23 * 60 + 47 + mins(p)) % 1440;
    clock.textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const dawn = clamp((p - .47) / .13);
    // morning opens like a curtain from the right; on a phone it rises from the bottom, so the words stay readable
    const small = innerWidth < 800, flip = small ? .66 : .76;
    const edge = 104 - dawn * 126;
    pm.style.opacity = dawn ? 1 : 0;
    pm.style.webkitMaskImage = pm.style.maskImage = dawn < 1 ? `linear-gradient(${small ? 180 : 98}deg, transparent ${edge}%, #000 ${edge + 20}%)` : 'none';
    pn.style.transform = `scale(${1 + p * .16})`;
    pm.style.transform = `scale(${1.12 - p * .1})`;
    told.style.setProperty('--c', dawn > flip ? 'var(--green)' : 'var(--cream)');
    top.classList.toggle('dark', dawn > .8);
    top.classList.toggle('dark-r', dawn > (small ? .8 : .14));
    night.classList.toggle('agreed', p > .905);
    for (const { el, a, b, kids } of spans) {
      const o = Math.min(a <= 0 ? 1 : clamp((p - a) / .025), clamp((b - p) / .025));
      el.style.opacity = o;
      el.style.visibility = o ? 'visible' : 'hidden';
      for (const { k, at } of kids) { const q = clamp((p - at) / .035); k.style.opacity = q; k.style.transform = `translateY(${(1 - q) * 26}px)`; }
    }
    if (innerWidth > 799) { // the two phones settle level as they reach the middle
      const t = tryEl.getBoundingClientRect(), q = clamp((t.top + t.height / 2 - vh / 2) / vh, -1, 1);
      phG.style.transform = `translateY(${q * 70}px)`; phH.style.transform = `translateY(${q * 190}px)`;
    }
  }
  top.classList.toggle('away', r.bottom < 60);
}
let queued = false;
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame();

/* ---- Be the guest. Labels match the live app. ---- */
const chat = $('#chat'), host = $('#host');
const NONE = '<h3>Requests</h3><p class="none">Nothing waiting</p>';
const card = (unit, who, what, words, btns, extra = '', cls = '') => `<h3>Requests</h3><div class="card ${cls}"><p class="unit">${unit}</p><small>${who}</small><p class="what"><span>${what}</span><span>${extra}</span></p><p class="words">${words}</p><div class="app-btns">${btns}</div></div>`;
const B = (id, t, go) => `<button type="button" data-do="${id}"${go ? ' class="go"' : ''}>${t}</button>`;
const S = {
  late: {
    say: [['u', 'Can I check out later?'], ['c', 'You can stay until 1pm for £15. Shall I ask the team?'], ['u', 'Yes please'], ['c', 'I’ve asked the team for a late checkout. I’ll tell you here when they reply.']],
    host: card('The Loft', 'Priya, night 2 of 3', 'Late checkout', 'Can I check out later?', B('no', 'Decline') + B('yes', 'Approve', 1), '£15'),
    do: {
      yes: ['Approved', 'Your late checkout is approved. You’ve got the place until 1pm.<span class="pay">Pay £15</span>'],
      no: ['Declined', 'Sorry, a late checkout isn’t possible this time. Checkout is still 11am.']
    }
  },
  leak: {
    say: [['u', 'Water’s coming through the ceiling!'], ['c', 'Please keep away from any sockets and switches near the water, turn the water off at the stopcock if it’s safe to do so, and move your belongings away from it. I’ve alerted the team.']],
    host: card('Flat 5', 'Tom, night 1 of 2', 'Urgent: water leak', 'Water’s coming through the ceiling!', B('ack', 'Acknowledge', 1), '', 'red'),
    do: { ack: ['In progress', 'The team has seen this and is on it.'] }
  },
  remote: {
    say: [['u', 'The TV remote’s dead.'], ['c', 'Sorry about that. I’ve asked the team to look at the remote. I’ll tell you here when they reply.']],
    host: card('Garden Flat', 'Ella, night 1 of 4', 'TV remote not working', 'The TV remote’s dead.', B('ack', 'Acknowledge', 1)),
    do: { ack: ['In progress', 'The team has picked up your request about the remote.'] }
  },
  park: {
    say: [['u', '<span lang="es">¿Dónde puedo aparcar?</span>'], ['c', '<span lang="es">En la plaza 2, justo detrás del edificio. Está incluida en tu estancia.</span>']],
    host: NONE
  }
};
let run = 0, now;
const wait = ms => new Promise(r => setTimeout(r, moves ? ms : 0));
const add = (k, h) => { const d = document.createElement('div'); d.className = 'm ' + k; d.innerHTML = h; chat.append(d); return d; };
const type = async (id, k, h) => {
  if (k === 'c' && moves) { const d = add('c dots', '<i></i><i></i><i></i>'); await wait(850); d.remove(); if (id !== run) return; }
  add(k, h);
};
async function play(name) {
  const id = ++run; now = S[name];
  $$('.picks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === name));
  chat.innerHTML = ''; host.innerHTML = NONE;
  for (const [k, h] of now.say) { await type(id, k, h); if (id !== run) return; await wait(k === 'u' ? 450 : 900); if (id !== run) return; }
  if (now.host !== NONE) host.innerHTML = now.host;
}
$('.picks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  play(b.dataset.s);
  if (innerWidth < 800) $('.picks').scrollIntoView({ behavior: moves ? 'smooth' : 'auto' });
});
host.addEventListener('click', async e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const [state, reply] = now.do[b.dataset.do], id = run;
  b.parentNode.outerHTML = `<p class="done">${state}</p>`;
  if (innerWidth < 800) phG.scrollIntoView({ behavior: moves ? 'smooth' : 'auto' });
  await wait(500); if (id === run) type(id, 'c', reply);
});
if (moves && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); if (!run) play('late'); } }, { threshold: .35 });
  io.observe($('.phones'));
} else play('late');

/* ---- Form ---- */
const form = $('#call-form'), err = $('#err');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form.elements, bad = [];
  for (const i of [f.name, f.business, f.phone, f.when].filter(Boolean)) {
    const no = i.required && !i.value.trim() || i.name === 'phone' && i.value.replace(/\D/g, '').length < 10;
    i.setAttribute('aria-invalid', !!no); if (no) bad.push(i);
  }
  err.textContent = bad.length ? 'Please fill in the marked boxes, with a full phone number.' : f.consent.checked ? '' : 'Please tick the box so we’re allowed to ring you.';
  if (err.textContent) { (bad[0] || f.consent).focus(); return; }
  if (PREVIEW) form.innerHTML = '<p class="sent" tabindex="-1">This is a preview, so nothing was sent.</p>';
  $('.sent').focus();
});
})();
