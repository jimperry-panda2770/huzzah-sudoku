'use strict';
/* Vote on ideas: thumbs up or down on what might come next, what's planned, and what's already here.
   The same file is in every app that uses it. It needs version.js, working.js and kit.js, and its looks are in vote.css.
   The list comes from the App Feedback script, so it can change every week without an update to the app.
   A vote is kept on the phone until it has been received. Only the newest one is ever sent. */
{
const UP = 'M3 11h4v9.500H3zM7 11.500 10.800 3.200c1.800-.2 3.200 1.200 3 3L13.300 9.500h5.500a2.100 2.100 0 0 1 2.100 2.500l-1.300 6.800a2.100 2.100 0 0 1-2.100 1.700H7';
const LISTS = { now: 'Vote now', planned: 'Planned', live: 'Now live' };
const EMPTY = { now: 'There’s nothing to vote on this week. New ideas come out on Sundays.', planned: 'Nothing is planned yet. Ideas move here once they’re chosen.', live: 'Ideas move here once they’re in the app.' };
const thumb = down => `<svg class="ico${down ? ' down' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${UP}"/></svg>`;
const words = s => typeof s === 'string' ? s : '';
// Takes only what it recognizes, so a bad answer can't break the screen
const tidy = a => { const list = x => (Array.isArray(x) ? x : []).filter(i => i && words(i.id) && words(i.idea)).map(i => ({ id: i.id, idea: i.idea, group: words(i.group), more: words(i.more), note: words(i.note), version: words(i.version) })); return { now: list(a?.now), planned: list(a?.planned), live: list(a?.live), limit: Math.max(1, Math.min(9, +a?.limit || 1)) }; };
async function ask(m) { // null means no answer
  try { const r = await fetch(APP.inbox, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: APP.id, ...m }), signal: AbortSignal.timeout(20000) }); return await r.json(); } catch { return null; }
}

let L = null, picks = {}, tab = 'now', old = false; // L: the lists. picks: idea to 'up' or 'down'. old: no signal, so this is the last copy
const sent = () => store.get('votes') || {}, open_ = () => L.now.map(i => i.id);
const only = v => Object.fromEntries(Object.entries(v || {}).filter(([k, x]) => open_().includes(k) && (x === 'up' || x === 'down')));
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
const ups = () => Object.values(picks).filter(v => v === 'up').length, left = () => L.limit - ups();
const card = i => `<li class="idea" data-id="${esc(i.id)}"><div><h4>${esc(i.idea)}</h4>${i.more ? `<p>${esc(i.more)}</p>` : ''}${i.note ? `<p class="soft">${esc(i.note)}</p>` : ''}${tab !== 'now' && i.version ? `<p class="soft">${tab === 'live' ? 'Added in version' : 'Planned for version'} ${esc(i.version)}</p>` : ''}</div>${tab === 'now' ? `<span class="thumbs" role="group" aria-label="${esc(i.idea)}"><button type="button" data-v="up" aria-label="Thumbs up">${thumb()}</button><button type="button" data-v="down" aria-label="Thumbs down">${thumb(true)}</button></span>` : ''}</li>`;

function paint() {
  const l = L[tab], groups = [...new Set(l.map(i => i.group))];
  $('#vl').innerHTML = (l.length ? (tab === 'now' ? `<p class="left"><b id="vleft"></b> Thumbs down isn’t limited, and you can skip any idea.</p>` : '') + groups.map(g => `${g ? `<h3>${esc(g)}</h3>` : ''}<ul>${l.filter(i => i.group === g).map(card).join('')}</ul>`).join('') : `<p>${EMPTY[tab]}</p>`)
    + (old ? '<p class="soft">There’s no signal, so this is the last list this phone saw.</p>' : '')
    + (tab === 'now' && l.length ? '<p class="err" role="alert"></p><button class="btn main" type="button" id="vsend">Send my votes</button><p class="soft small">Sends your thumbs and a random number for this phone, so each phone counts once. No name or email. You can change your votes any time.</p>' : '');
  if (tab === 'now' && l.length) { marks(); $('#vsend').onclick = send; }
  $('#sheet .body').scrollTop = 0;
}
function marks() {
  const n = left(); $('#vleft').textContent = `${n} of ${L.limit} thumbs up left.`;
  for (const li of document.querySelectorAll('#vl .idea')) for (const b of li.querySelectorAll('button')) b.setAttribute('aria-pressed', picks[li.dataset.id] === b.dataset.v);
}
function press(b) {
  const id = b.closest('.idea').dataset.id, v = b.dataset.v, err = $('#vl .err'); err.textContent = '';
  if (picks[id] === v) delete picks[id];
  else if (v === 'up' && left() < 1) { err.textContent = L.limit === 1 ? 'You have one thumbs up. Tap the one you gave to take it back, then give it here.' : `You’ve used all ${L.limit}. Tap one you gave to take it back, then give it here.`; err.scrollIntoView({ block: 'nearest' }); return; }
  else picks[id] = v;
  store.set('votes.draft', picks); marks(); say(`${left()} thumbs up left`);
}
// Sends the newest votes. 'sent', 'later' if there's no signal, or what the script said was wrong
let sending = null;
const deliver = () => sending ||= (async () => {
  const w = store.get('votes.wait'); if (!w || !APP.inbox) return 'sent';
  const r = await ask({ act: 'vote', id: newId(), phone: phoneId(), votes: w });
  if (!r) return 'later';
  if (same(store.get('votes.wait') || {}, w)) store.set('votes.wait', null);
  if (r.ok) return 'sent';
  return words(r.error) || 'That couldn’t be saved.';
})().finally(() => { sending = null; });
async function send() {
  const err = $('#vl .err'), was = only(sent());
  if (same(picks, was)) { err.textContent = Object.keys(was).length ? 'These are the votes you already sent.' : 'Tap a thumb first.'; return; }
  const mine = { ...picks }, before = store.get('votes');
  if (!store.set('votes.wait', mine)) { err.textContent = 'This phone wouldn’t save it. Check that private browsing is off.'; return; }
  Working.show('Sending your votes…'); if (sending) await sending; const how = await deliver();
  if (how !== 'sent' && how !== 'later') { store.set('votes', before); Working.fail(how); return; }
  store.set('votes', mine); store.set('votes.draft', null); close();
  Working.done(how === 'later' ? 'Saved. Your votes will be sent later, by themselves.' : 'Your votes are in. Thank you!');
}

ACTIONS.vote = async () => {
  Working.show('Getting the ideas…'); const r = await ask({ act: 'ideas' }), kept = store.get('ideas');
  if (r?.ok && r.ideas) { L = tidy(r.ideas); old = false; store.set('ideas', L); } else if (kept) { L = tidy(kept); old = true; } else { Working.fail('Couldn’t get the ideas. Try again with a signal.'); return; }
  Working.off(); picks = only(store.get('votes.draft') || sent()); while (left() < 0) delete picks[Object.keys(picks).filter(k => picks[k] === 'up').pop()]; // the list, and so the limit, may have changed
  tab = 'now';
  open('Vote on ideas', `<fieldset class="seg vtabs" aria-label="Which list">${Object.entries(LISTS).map(([k, t]) => `<label><input type="radio" name="vtab" value="${k}" ${k === tab ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><div id="vl"></div>`);
  $('.vtabs').onchange = e => { tab = e.target.value; paint(); };
  $('#vl').onclick = e => { const b = e.target.closest('[data-v]'); if (b) press(b); };
  onClose = () => { if (L.now.length && store.get('votes.draft') && !same(picks, only(sent()))) toast('Your new votes are kept here, but not sent yet.'); };
  paint();
};
addEventListener('online', () => deliver()); deliver();
}
