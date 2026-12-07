/* --- modules/app/11-voice.js --- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const vEl = $('#voice'),
  vcard = $('#vcard'),
  vtxt = $('#vtxt'),
  vhint = $('#vhint'),
  holdBtn = $('#holdBtn');
let rec = null,
  heard = '';
let voiceDest = input;
function openVoice(target = input) {
  voiceDest = target instanceof HTMLInputElement ? target : input;
  vtxt.textContent = '';
  vhint.textContent = SR ? T[lang].holdHint : T[lang].noVoice;
  vcard.classList.remove('live');
  vEl.classList.add('on');
  vEl.setAttribute('aria-hidden', 'false');
  if (voiceDest === input) setSM(true);
}
function closeVoice() {
  stopRec(true);
  vEl.classList.remove('on');
  vEl.setAttribute('aria-hidden', 'true');
  vcard.classList.remove('live');
}
function startRec() {
  if (!SR || rec) return;
  heard = '';
  vtxt.textContent = '';
  vhint.textContent = T[lang].listening;
  try {
    rec = new SR();
    rec.lang =
      {
        ar: 'ar-EG',
        en: 'en-US',
        zh: 'zh-CN',
        fr: 'fr-FR',
        de: 'de-DE',
        es: 'es-ES',
        ja: 'ja-JP',
        it: 'it-IT',
        pt: 'pt-BR',
        tr: 'tr-TR',
      }[lang] || lang;
    rec.interimResults = true;
    rec.continuous = true;
    rec.onstart = () => vcard.classList.add('live');
    rec.onresult = (ev) => {
      let t = '';
      for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
      heard = t;
      vtxt.textContent = t;
      voiceDest.value = t;
      if (voiceDest !== input) voiceDest.dispatchEvent(new Event('input', { bubbles: true }));
    };
    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')
        vhint.textContent = T[lang].micDenied;
      vcard.classList.remove('live');
      rec = null;
    };
    rec.onend = () => {
      vcard.classList.remove('live');
      rec = null;
      if (vhint.textContent === T[lang].listening) vhint.textContent = T[lang].holdHint;
    };
    rec.start();
  } catch (e) {
    rec = null;
    vhint.textContent = T[lang].noVoice;
  }
}
function stopRec(abort) {
  if (!rec) return;
  const r = rec;
  try {
    abort ? r.abort() : r.stop();
  } catch (e) {}
}
$('#micBtn').addEventListener('pointerdown', (e) => e.preventDefault());
$('#micBtn').onclick = openVoice;
holdBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try {
    holdBtn.setPointerCapture(e.pointerId);
  } catch (_) {}
  startRec();
});
['pointerup', 'pointercancel'].forEach((ev) => holdBtn.addEventListener(ev, () => stopRec(false)));
holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
/* tap outside the window = close, text stays in the search bar */
vEl.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#vcard')) {
    closeVoice();
    voiceDest.focus();
  }
});

/* ===== launcher ===== */
