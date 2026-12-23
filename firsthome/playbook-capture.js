/* SoldByMrSmith.com — First-Time Buyer's Playbook email capture (/firsthome)
   Self-contained vanilla JS: injects its own CSS, no dependencies.
   Wires the inline capture form in the page and a once-per-session popup.
   Leads are delivered via Web3Forms, same access key as the site forms.
   The Playbook itself is delivered through Daniel's Google Form flow —
   the success state links there (that is the delivery route that exists). */
(function () {
  'use strict';
  if (window.__sbsPlaybookLoaded) return;
  window.__sbsPlaybookLoaded = true;

  var WEB3FORMS_KEY = 'c9913135-526a-4833-acf4-6c8d058d4566';
  var PLAYBOOK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScL9EZqzSq88JHPcdys9jEMiA5jTwauoda15zUBTZX04zcUbg/viewform';
  var DONE_KEY = 'sbsPbDone';
  var SHOWN_KEY = 'sbsPbShown';

  /* ---------- CSS ---------- */
  var css = [
    '.pbForm{display:flex;flex-direction:column;gap:9px;max-width:430px}',
    '.pbRow{display:flex;gap:9px;flex-wrap:wrap}',
    '.pbRow input{flex:1;min-width:150px}',
    '.pbForm input{width:100%;box-sizing:border-box;border:1.5px solid #c9cfd8;border-radius:10px;padding:12px 13px;font-size:15.5px;font-family:inherit;color:#12263a;background:#fff}',
    '.pbForm input:focus{outline:none;border-color:#c79a3b}',
    '.pbForm .pbSubmit{border:none;cursor:pointer;font-family:inherit;width:100%}',
    '.pbErr{display:none;color:#a11d1d;font-size:13.5px;margin:2px 0 0}',
    '.pbSuccess{max-width:430px;background:#0b1d30;border-radius:14px;padding:20px 20px 16px;color:#faf7f1}',
    '.pbSuccess p{margin:0 0 12px;font-size:16px;line-height:1.45}',
    '.pbSuccess .pbOpen{display:inline-block;background:#c79a3b;color:#0b1d30;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:11px;font-size:15.5px}',
    '.pbSuccess .pbOpen:hover{background:#d9ad4e}',
    '.pbSuccess .micro{color:#c9d4e0;font-size:12.5px;margin:10px 0 0}',
    /* popup */
    '#pbOverlay{position:fixed;inset:0;background:rgba(5,15,28,.62);z-index:99980;display:none;align-items:center;justify-content:center;padding:16px}',
    '#pbOverlay.open{display:flex}',
    '#pbModal{background:#faf7f1;border-radius:18px;max-width:420px;width:100%;max-height:calc(100dvh - 40px);overflow-y:auto;box-shadow:0 22px 60px rgba(5,15,28,.5);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#12263a}',
    '#pbModal .pbHead{background:#0b1d30;color:#faf7f1;padding:18px 20px 14px;border-radius:18px 18px 0 0;position:relative}',
    '#pbModal .pbHead h3{margin:0 28px 4px 0;font-size:20px;line-height:1.25}',
    '#pbModal .pbHead p{margin:0;color:#c9d4e0;font-size:13.5px;line-height:1.4}',
    '#pbClose{position:absolute;top:10px;right:12px;background:transparent;border:none;color:#faf7f1;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:8px}',
    '#pbClose:hover{background:rgba(255,255,255,.12)}',
    '#pbModal .pbBody{padding:18px 20px 20px}',
    '#pbModal .pbBody p{margin:0 0 14px;font-size:14.5px;line-height:1.5}',
    '#pbModal .pbForm{max-width:none}',
    '#pbModal .pbSubmit{background:#0b1d30;color:#faf7f1;border-radius:11px;padding:13px;font-size:15.5px;font-weight:700}',
    '#pbModal .pbSubmit:hover{background:#14365e}',
    '#pbModal .pbFine{font-size:12px;color:#8b95a1;margin:10px 0 0;text-align:center}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'sbsPbStyle';
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- helpers ---------- */
  function sessionGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionSet(k) { try { sessionStorage.setItem(k, '1'); } catch (e) { /* private mode */ } }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function trackFbq(eventName) {
    try { if (typeof fbq === 'function') fbq('track', eventName); } catch (e) { /* pixel optional */ }
  }

  function postLead(fields, subject) {
    var payload = {
      access_key: WEB3FORMS_KEY,
      subject: subject,
      from_name: 'SoldByMrSmith.com firsthome',
      name: fields.name,
      email: fields.email,
      phone: fields.phone || '',
      source_page: window.location.href
    };
    return fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .then(function (j) { return !!(j && j.success); })
      .catch(function () { return false; });
  }

  function successHTML(name) {
    return '<p>Thanks, ' + name + ' — your free Playbook is ready. Tap below to open it; the download is instant on the next screen.</p>' +
      '<a class="pbOpen" href="' + PLAYBOOK_URL + '" target="_blank" rel="noopener">Open the free Playbook</a>' +
      '<p class="micro">Daniel Smith · First Team Real Estate · DRE #02046381</p>';
  }

  /* Wires one capture form. formEl contains inputs named pbName/pbEmail/pbPhone,
     a .pbErr element, and onSuccess(name) swaps in the success state. */
  function wireForm(formEl, subject, onSuccess) {
    if (!formEl) return;
    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = formEl.querySelector('[name="pbName"]');
      var emailEl = formEl.querySelector('[name="pbEmail"]');
      var phoneEl = formEl.querySelector('[name="pbPhone"]');
      var errEl = formEl.querySelector('.pbErr');
      var btn = formEl.querySelector('.pbSubmit');
      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      function fail(msg) {
        if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
        if (btn) { btn.disabled = false; btn.textContent = btn.getAttribute('data-label') || 'Send me the free Playbook'; }
      }
      if (!name) { fail('Please add your first name so we know who the Playbook is for.'); return; }
      if (!validEmail(email)) { fail('That email doesn’t look complete — mind checking it?'); return; }
      if (errEl) errEl.style.display = 'none';
      if (btn) { btn.setAttribute('data-label', btn.textContent); btn.disabled = true; btn.textContent = 'Sending…'; }
      postLead({ name: name, email: email, phone: phone }, subject).then(function (ok) {
        if (ok) {
          trackFbq('Lead');
          sessionSet(DONE_KEY);
          onSuccess(name);
        } else {
          fail('Something went wrong sending that — please try once more, or use the chat bubble below and Amos will get it to you.');
          if (btn) { btn.disabled = false; btn.textContent = btn.getAttribute('data-label'); }
        }
      });
    });
  }

  /* ---------- inline form ---------- */
  function initInline() {
    var form = document.getElementById('pbInlineForm');
    if (!form) return;
    wireForm(form, 'Playbook lead — firsthome', function (name) {
      var wrap = document.getElementById('pbInlineWrap');
      if (wrap) {
        wrap.innerHTML = '<div class="pbSuccess">' + successHTML(name) + '</div>';
      }
    });
  }

  /* ---------- popup ---------- */
  var overlay = null;
  function buildPopup() {
    overlay = document.createElement('div');
    overlay.id = 'pbOverlay';
    overlay.innerHTML =
      '<div id="pbModal" role="dialog" aria-modal="true" aria-label="Get the free First-Time Buyer\u2019s Playbook">' +
        '<div class="pbHead">' +
          '<button id="pbClose" type="button" aria-label="Close">&times;</button>' +
          '<h3>Before you go — grab the free Playbook</h3>' +
          '<p>The First-Time Buyer\u2019s Playbook · 15 pages · free</p>' +
        '</div>' +
        '<div class="pbBody" id="pbModalBody">' +
          '<p>It walks through the whole purchase in plain English — the real down-payment minimums, how assistance can cover them, credit, pre-approval, offers, and the escrow days nobody explains.</p>' +
          '<form class="pbForm" id="pbPopupForm" novalidate>' +
            '<div class="pbRow">' +
              '<input type="text" name="pbName" autocomplete="given-name" placeholder="First name" aria-label="First name">' +
              '<input type="email" name="pbEmail" autocomplete="email" placeholder="Email address" aria-label="Email address">' +
            '</div>' +
            '<input type="tel" name="pbPhone" autocomplete="tel" placeholder="Phone (optional)" aria-label="Phone (optional)">' +
            '<p class="pbErr"></p>' +
            '<button type="submit" class="pbSubmit">Send me the free Playbook</button>' +
          '</form>' +
          '<p class="pbFine">Free — no cost, no obligation. Your details go to Daniel\u2019s team only.</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closePopup(); });
    document.getElementById('pbClose').addEventListener('click', closePopup);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closePopup();
    });
    wireForm(document.getElementById('pbPopupForm'), 'Playbook lead — firsthome (popup)', function (name) {
      var body = document.getElementById('pbModalBody');
      if (body) body.innerHTML = '<div class="pbSuccess">' + successHTML(name) + '</div>';
    });
  }
  function openPopup() {
    if (overlay) overlay.classList.add('open');
  }
  function closePopup() {
    if (overlay) overlay.classList.remove('open');
  }

  function initPopup() {
    if (sessionGet(DONE_KEY) || sessionGet(SHOWN_KEY)) return;
    buildPopup();
    var shown = false;
    var armedAt = Date.now() + 4000; /* gentle: never in the first 4 seconds */
    function tryShow() {
      if (shown) return;
      if (Date.now() < armedAt) return;
      if (sessionGet(DONE_KEY) || sessionGet(SHOWN_KEY)) return;
      shown = true;
      sessionSet(SHOWN_KEY);
      openPopup();
      cleanup();
    }
    function onScroll() {
      var doc = document.documentElement;
      var total = Math.max(doc.scrollHeight - window.innerHeight, 1);
      var depth = (window.scrollY || doc.scrollTop || 0) / total;
      if (depth >= 0.55) tryShow();
    }
    function onExit(e) {
      if (!e.relatedTarget && e.clientY <= 8) tryShow();
    }
    function cleanup() {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onExit);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onExit);
  }

  function init() { initInline(); initPopup(); }
  if (document.body) { init(); }
  else { document.addEventListener('DOMContentLoaded', init); }
})();
