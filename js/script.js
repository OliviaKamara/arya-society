const menu = document.querySelector('.menu');
const links = document.querySelector('#links');
function closeMenu(){links.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
links.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&links.classList.contains('open')){closeMenu();menu.focus();}});
document.querySelector('#year').textContent=new Date().getFullYear();

/* Show the invitation once per browser session; replay is always available. */
const entry = document.querySelector('#royal-entry');
const openLetter = document.querySelector('#open-letter');
const skipLetter = document.querySelector('#skip-letter');
const replayLetter = document.querySelector('#replay-letter');
let entryTimer, fadeTimer, opening = false, replaying = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function seenInvitation() {
  try { return sessionStorage.getItem('arya-invitation-seen') === 'yes'; }
  catch { return false; }
}
function showInvitation(replay = false) {
  if (!entry.showModal || entry.open) return;
  replaying = replay;
  opening = false;
  entry.classList.remove('is-opening','is-leaving');
  openLetter.disabled = false;
  entry.showModal();
  openLetter.focus();
}
function finishInvitation() {
  clearTimeout(entryTimer);
  clearTimeout(fadeTimer);
  try { sessionStorage.setItem('arya-invitation-seen','yes'); } catch {}
  entry.close();
  entry.classList.remove('is-opening','is-leaving');
  opening = false;
  if (replaying) replayLetter.focus({preventScroll:true});
  else {
    const main = document.querySelector('#main');
    main.setAttribute('tabindex','-1');
    main.focus({preventScroll:true});
  }
}
openLetter.addEventListener('click', () => {
  if (opening) return;
  opening = true;
  openLetter.disabled = true;
  skipLetter.focus();
  if (reducedMotion.matches) { finishInvitation(); return; }
  entry.classList.add('is-opening');
  entryTimer = setTimeout(() => {
    entry.classList.add('is-leaving');
    fadeTimer = setTimeout(finishInvitation,450);
  },1500);
});
skipLetter.addEventListener('click',finishInvitation);
entry.addEventListener('cancel',event=>{event.preventDefault();finishInvitation();});
replayLetter.addEventListener('click',()=>showInvitation(true));
if (!seenInvitation()) showInvitation();

if ('IntersectionObserver' in window && !reducedMotion.matches) { const observer = new IntersectionObserver(entries => entries.forEach(item => { if(item.isIntersecting){item.target.classList.add('reveal-ready');observer.unobserve(item.target);} }), {threshold:.12}); document.querySelectorAll('main .section').forEach(section=>observer.observe(section)); }

const waitlist = document.querySelector('#waitlist');
waitlist.addEventListener('submit', async event => {
  event.preventDefault();
  const status = waitlist.querySelector('.waitlist-status');
  const button = waitlist.querySelector('button');
  const endpoint = waitlist.dataset.endpoint.trim();
  if (!endpoint) { status.textContent = 'The waitlist is not connected yet. No information has been submitted.'; return; }
  button.disabled = true;
  status.textContent = 'Sending your request…';
  try {
    const response = await fetch(endpoint, {method:'POST', body:new FormData(waitlist), headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error('Submission failed');
    waitlist.reset();
    status.textContent = 'You are on the list! We look forward to welcoming you.';
  } catch { status.textContent = 'We could not submit your request. Please try again.'; }
  finally { button.disabled = false; }
});
