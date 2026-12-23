/* SoldByMrSmith.com — instant chat widget (Amos)
   Self-contained vanilla JS: injects its own CSS, no dependencies.
   Leads are delivered via Web3Forms, same access key as the site forms. */
(function () {
  'use strict';
  if (window.__sbsChatLoaded) return;
  window.__sbsChatLoaded = true;

  var WEB3FORMS_KEY = 'c9913135-526a-4833-acf4-6c8d058d4566';
  var BOOKING_URL = 'https://calendar.app.google/gz8iG7vU9tThsx8g6';
  var DANNY_URL = 'https://2436142.myagentloans.com/1696148/register?time=1710447907166';
  var AVATAR_URL = '/daniel-avatar.jpg';

  var DOWN_PAYMENT_ANSWER = 'Quick note on down payments, since it comes up a lot: the minimums are 3% down on a conventional loan and 3.5% on an FHA loan, and down payment assistance can cover 100% of that minimum. Closing costs are separate from the down payment.';
  var COMMISSION_DEFERRAL = 'That\u2019s one Daniel covers personally on the call \u2014 he walks through every cost and option himself so there are no surprises.';

  /* ---------- Meta pixel events (guarded: no-op when the pixel is absent) ---------- */
  var leadTracked = false;
  function trackFbq(eventName) {
    try { if (typeof fbq === 'function') fbq('track', eventName); } catch (e) { /* pixel optional */ }
  }

  /* ---------- CSS ---------- */
  var css = [
    '#sbsChatBubble{position:fixed;right:18px;bottom:18px;z-index:99990;width:62px;height:62px;border-radius:50%;border:2.5px solid #c79a3b;background:#0b1d30;padding:0;cursor:pointer;box-shadow:0 8px 26px rgba(5,15,28,.45);overflow:hidden;display:flex;align-items:center;justify-content:center}',
    '#sbsChatBubble img{width:100%;height:100%;object-fit:cover;display:block}',
    '#sbsChatBubble:focus-visible{outline:3px solid #c79a3b;outline-offset:2px}',
    '#sbsChatBubble .sbsChatDot{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#3fbf5a;border:2px solid #0b1d30}',
    '#sbsChatPanel{position:fixed;right:18px;bottom:92px;z-index:99991;width:min(378px,calc(100vw - 24px));height:min(580px,calc(100dvh - 120px));background:#faf7f1;border-radius:18px;box-shadow:0 22px 60px rgba(5,15,28,.5);display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#12263a}',
    '#sbsChatPanel.open{display:flex}',
    '#sbsChatPanel:focus{outline:none}',
    '.sbsChatHead{background:#0b1d30;color:#faf7f1;padding:13px 15px;display:flex;align-items:center;gap:11px;flex:0 0 auto}',
    '.sbsChatHead img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #c79a3b;flex:0 0 auto}',
    '.sbsChatHead .sbsChatWho{flex:1;min-width:0}',
    '.sbsChatHead .sbsChatName{font-size:16.5px;font-weight:700;line-height:1.2}',
    '.sbsChatHead .sbsChatSub{font-size:12.5px;color:#c9d4e0;line-height:1.3}',
    '.sbsChatHead .sbsChatSub .on{color:#7ddb8f}',
    '#sbsChatClose{background:transparent;border:none;color:#faf7f1;font-size:24px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:8px}',
    '#sbsChatClose:hover{background:rgba(255,255,255,.12)}',
    '#sbsChatMsgs{flex:1;overflow-y:auto;padding:14px 12px 8px;display:flex;flex-direction:column;gap:8px;background:#f3efe6}',
    '.sbsMsg{max-width:86%;padding:10px 13px;border-radius:15px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}',
    '.sbsMsg.bot{background:#ffffff;border:1px solid #e0d9c8;border-bottom-left-radius:5px;align-self:flex-start;color:#12263a;box-shadow:0 1px 3px rgba(10,25,45,.06)}',
    '.sbsMsg.user{background:#10283f;color:#faf7f1;border-bottom-right-radius:5px;align-self:flex-end}',
    '.sbsMsg a{color:#8a6d1f;font-weight:600}',
    '.sbsActions{align-self:flex-start;display:flex;flex-direction:column;gap:6px;max-width:86%}',
    '.sbsAction{display:block;background:#c79a3b;color:#0b1d30;text-decoration:none;font-weight:700;font-size:14px;padding:10px 14px;border-radius:11px;text-align:center}',
    '.sbsAction:hover{background:#d9ad4e}',
    '.sbsAction.alt{background:#10283f;color:#faf7f1}',
    '.sbsTyping{align-self:flex-start;background:#ffffff;border:1px solid #e0d9c8;border-radius:15px;border-bottom-left-radius:5px;padding:11px 14px;display:none;gap:4px}',
    '.sbsTyping span{width:7px;height:7px;border-radius:50%;background:#9aa7b4;display:inline-block;animation:sbsBlink 1.1s infinite}',
    '.sbsTyping span:nth-child(2){animation-delay:.18s}.sbsTyping span:nth-child(3){animation-delay:.36s}',
    '@keyframes sbsBlink{0%,80%,100%{opacity:.3}40%{opacity:1}}',
    '#sbsChatChips{display:none;flex-wrap:wrap;gap:7px;padding:9px 12px 2px;background:#f3efe6}',
    '.sbsChipBtn{background:#ffffff;border:1.5px solid #c79a3b;color:#7c5f14;border-radius:999px;padding:8px 14px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit}',
    '.sbsChipBtn:hover{background:#fdf3da}',
    '#sbsChatForm{display:flex;gap:8px;padding:10px 12px 12px;background:#faf7f1;border-top:1px solid #e6dfcd;flex:0 0 auto}',
    '#sbsChatInput{flex:1;min-width:0;border:1.5px solid #c9cfd8;border-radius:11px;padding:11px 12px;font-size:15px;font-family:inherit;color:#12263a;background:#fff}',
    '#sbsChatInput:focus{outline:none;border-color:#c79a3b}',
    '#sbsChatSend{background:#0b1d30;color:#faf7f1;border:none;border-radius:11px;padding:0 17px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit}',
    '#sbsChatSend:hover{background:#14365e}',
    '.sbsChatFoot{font-size:11px;color:#8b95a1;text-align:center;padding:0 12px 9px;background:#faf7f1}',
    '@media (max-width:480px){#sbsChatPanel{right:12px;bottom:88px}#sbsChatBubble{right:14px;bottom:14px}}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'sbsChatStyle';
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- DOM ---------- */
  var bubble = document.createElement('button');
  bubble.id = 'sbsChatBubble';
  bubble.type = 'button';
  bubble.setAttribute('aria-label', 'Chat with Amos, Daniel Smith\u2019s team');
  bubble.setAttribute('aria-haspopup', 'dialog');
  bubble.innerHTML = '<img src="' + AVATAR_URL + '" alt="" aria-hidden="true"><span class="sbsChatDot" aria-hidden="true"></span>';

  var panel = document.createElement('div');
  panel.id = 'sbsChatPanel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'Chat with Amos from Daniel Smith\u2019s team');
  panel.tabIndex = -1;
  panel.innerHTML =
    '<div class="sbsChatHead">' +
      '<img src="' + AVATAR_URL + '" alt="Daniel Smith">' +
      '<div class="sbsChatWho"><div class="sbsChatName">Amos</div>' +
      '<div class="sbsChatSub">Daniel Smith\u2019s team \u00b7 First Team Real Estate<br><span class="on">\u25cf</span> Typically replies right away</div></div>' +
      '<button id="sbsChatClose" type="button" aria-label="Close chat">\u00d7</button>' +
    '</div>' +
    '<div id="sbsChatMsgs" aria-live="polite" aria-label="Conversation"></div>' +
    '<div class="sbsTyping" id="sbsChatTyping" aria-hidden="true"><span></span><span></span><span></span></div>' +
    '<div id="sbsChatChips" role="group" aria-label="Quick replies"></div>' +
    '<form id="sbsChatForm"><input id="sbsChatInput" type="text" autocomplete="off" placeholder="Type your message\u2026" aria-label="Type your message"><button id="sbsChatSend" type="submit">Send</button></form>' +
    '<div class="sbsChatFoot">Daniel Smith \u00b7 First Team Real Estate \u00b7 DRE #02046381</div>';

  function mount() {
    document.body.appendChild(bubble);
    document.body.appendChild(panel);
    wire();
  }
  if (document.body) { mount(); }
  else { document.addEventListener('DOMContentLoaded', mount); }

  /* ---------- State ---------- */
  var lead = {
    intent: '', area: '', timeline: '', preapproval: '',
    propertyCity: '', question: '', name: '', contact: ''
  };
  var transcript = [];
  var step = 'start';
  var started = false;
  var submitted = false;
  var userMsgCount = 0;
  var partialSentAtCount = 0;

  var msgsEl, chipsEl, inputEl, typingEl;

  function wire() {
    msgsEl = document.getElementById('sbsChatMsgs');
    chipsEl = document.getElementById('sbsChatChips');
    inputEl = document.getElementById('sbsChatInput');
    typingEl = document.getElementById('sbsChatTyping');
    bubble.addEventListener('click', togglePanel);
    document.getElementById('sbsChatClose').addEventListener('click', closePanel);
    document.getElementById('sbsChatForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inputEl.value.trim();
      if (!v) return;
      inputEl.value = '';
      handleUser(v);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });
  }

  function togglePanel() {
    if (panel.classList.contains('open')) { closePanel(); return; }
    panel.classList.add('open');
    bubble.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; startConversation(); }
    setTimeout(function () { inputEl.focus(); }, 60);
  }
  function closePanel() {
    panel.classList.remove('open');
    bubble.setAttribute('aria-expanded', 'false');
    maybeSendPartial();
    bubble.focus();
  }

  function scrollDown() { msgsEl.scrollTop = msgsEl.scrollHeight; }

  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'sbsMsg ' + who;
    d.textContent = text;
    msgsEl.appendChild(d);
    transcript.push((who === 'bot' ? 'Amos' : 'Visitor') + ': ' + text);
    scrollDown();
  }

  function addActions(actions) {
    var wrap = document.createElement('div');
    wrap.className = 'sbsActions';
    actions.forEach(function (a, i) {
      var link = document.createElement('a');
      link.className = 'sbsAction' + (i > 0 ? ' alt' : '');
      link.href = a.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = a.label;
      if (a.href === BOOKING_URL) link.addEventListener('click', function () { trackFbq('Schedule'); });
      if (a.href === DANNY_URL) link.addEventListener('click', function () { trackFbq('SubmitApplication'); });
      wrap.appendChild(link);
    });
    msgsEl.appendChild(wrap);
    scrollDown();
  }

  function showChips(chips) {
    chipsEl.innerHTML = '';
    if (!chips || !chips.length) { chipsEl.style.display = 'none'; return; }
    chips.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sbsChipBtn';
      b.textContent = c.label;
      b.addEventListener('click', function () { handleUser(c.value); });
      chipsEl.appendChild(b);
    });
    chipsEl.style.display = 'flex';
    scrollDown();
  }

  function botSay(text, chips, actions, delay) {
    typingEl.style.display = 'flex';
    msgsEl.appendChild(typingEl);
    scrollDown();
    setTimeout(function () {
      typingEl.style.display = 'none';
      if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
      msgsEl.insertAdjacentElement('beforeend', typingEl);
      addMsg(text, 'bot');
      if (actions) addActions(actions);
      showChips(chips || null);
    }, delay || 650);
  }

  /* ---------- Lead delivery ---------- */
  function buildPayload(subject) {
    return {
      access_key: WEB3FORMS_KEY,
      subject: subject,
      from_name: 'SoldByMrSmith.com chat',
      name: lead.name || '',
      phone_or_email: lead.contact || '',
      intent: lead.intent || '',
      area: lead.area || '',
      timeline: lead.timeline || '',
      preapproval_status: lead.preapproval || '',
      property_city: lead.propertyCity || '',
      question: lead.question || '',
      source_page: window.location.href,
      transcript: transcript.join('\n')
    };
  }

  function postToWeb3Forms(payload) {
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { /* fail silently in the UI */ });
  }

  function submitLead() {
    try {
      var path = window.location.pathname || '/';
      postToWeb3Forms(buildPayload('Website chat lead \u2014 ' + (lead.name || 'Unknown') + ' (' + path + ')'));
      submitted = true;
      if (!leadTracked) { leadTracked = true; trackFbq('Lead'); }
    } catch (e) { /* fail silently in the UI */ }
  }

  /* Partial conversation: visitor chatted but never gave contact info.
     Send the transcript when the panel closes so the conversation is visible. */
  function maybeSendPartial() {
    try {
      if (userMsgCount < 1) return;
      if (userMsgCount <= partialSentAtCount) return;
      if (submitted && lead.contact) return; /* full lead already delivered */
      postToWeb3Forms(buildPayload('Website chat \u2014 no contact info'));
      partialSentAtCount = userMsgCount;
    } catch (e) { /* fail silently in the UI */ }
  }

  /* ---------- Conversation ---------- */
  var TIMELINE_CHIPS = [
    { label: 'As soon as possible', value: 'As soon as possible' },
    { label: '1\u20133 months', value: '1-3 months' },
    { label: '3\u20136 months', value: '3-6 months' },
    { label: 'Just exploring', value: 'Just exploring' }
  ];

  function startConversation() {
    botSay('Hi, this is Amos with Daniel Smith\u2019s team at First Team Real Estate.', null, null, 400);
    setTimeout(function () {
      botSay('What brings you here today?', [
        { label: 'I\u2019m looking to buy', value: 'buy' },
        { label: 'I\u2019m thinking of selling', value: 'sell' },
        { label: 'What\u2019s my home worth?', value: 'value' },
        { label: 'I have a question', value: 'question' }
      ]);
      step = 'intent';
    }, 1300);
  }

  function askName(next) {
    step = next;
    botSay('What\u2019s your first name?');
  }

  function askContact() {
    step = 'contact';
    botSay('Thanks, ' + lead.name + ' \u2014 what\u2019s the best phone number or email to reach you at?');
  }

  function finish(extraActions) {
    step = 'done';
    submitLead();
    var actions = [{ label: 'Book a free planning call with Daniel', href: BOOKING_URL }];
    if (extraActions) actions = extraActions.concat(actions);
    botSay('You\u2019re all set, ' + lead.name + ' \u2014 I\u2019ve passed everything to Daniel and he\u2019ll follow up personally. If you\u2019d like to grab a time right now, his calendar is right here:', null, actions, 800);
  }

  function looksLikeContact(v) {
    if (/@/.test(v) && /\./.test(v)) return true;
    var digits = v.replace(/\D/g, '');
    return digits.length >= 7;
  }

  function topicCheck(v) {
    var t = v.toLowerCase();
    if (/down ?payment|how much down|money down/.test(t)) return DOWN_PAYMENT_ANSWER;
    if (/commission|your fee|what do you charge|listing fee/.test(t)) return COMMISSION_DEFERRAL;
    return null;
  }

  function handleUser(raw) {
    var v = String(raw).trim();
    if (!v) return;
    showChips(null);

    /* chip values for the intent step are internal tokens; show friendly text */
    var display = v;
    if (step === 'intent') {
      var map = { buy: 'I\u2019m looking to buy', sell: 'I\u2019m thinking of selling', value: 'What\u2019s my home worth?', question: 'I have a question' };
      if (map[v]) display = map[v];
    }
    addMsg(display, 'user');
    userMsgCount++;

    switch (step) {
      case 'intent': {
        if (v === 'buy') {
          lead.intent = 'Buy';
          step = 'buy_area';
          botSay('Love it \u2014 which area or city are you looking in?');
        } else if (v === 'sell') {
          lead.intent = 'Sell';
          step = 'sell_city';
          botSay('Happy to help with that \u2014 which city is the home in? A neighborhood or street area helps too, if you\u2019d like to share it.');
        } else if (v === 'value') {
          lead.intent = 'Home value';
          step = 'value_name';
          botSay('For the full picture, run your home through Daniel\u2019s valuation tool \u2014 it breaks down what your home could sell for and what you\u2019d net:', null,
            [{ label: 'Get my home\u2019s value', href: '/valuation' }]);
          setTimeout(function () { askName('value_name'); }, 1500);
        } else if (v === 'question') {
          lead.intent = 'Question';
          step = 'question_text';
          botSay('Go ahead and type it out \u2014 I\u2019ll make sure Daniel and the team see it.');
        } else {
          lead.intent = 'General';
          step = 'question_text';
          botSay('Got it \u2014 tell me a little more about what you\u2019re looking for, and I\u2019ll point you the right way.');
        }
        break;
      }

      case 'buy_area':
        lead.area = v;
        step = 'buy_timeline';
        botSay('Great area to be looking. What\u2019s your timeline for getting into the new place?', TIMELINE_CHIPS);
        break;

      case 'buy_timeline':
        lead.timeline = v;
        step = 'buy_preapproval';
        botSay('Where are you at with pre-approval so far?', [
          { label: 'Already pre-approved', value: 'Already pre-approved' },
          { label: 'Not yet', value: 'Not yet' },
          { label: 'Not sure', value: 'Not sure' }
        ]);
        break;

      case 'buy_preapproval': {
        lead.preapproval = v;
        if (v === 'Already pre-approved') {
          botSay('Perfect \u2014 that puts you ahead of most buyers out there.');
          setTimeout(function () { askName('name'); }, 1200);
        } else {
          botSay(DOWN_PAYMENT_ANSWER + ' The fastest next step is a short application with Daniel\u2019s loan partner, Danny \u2014 it shows exactly what you qualify for:', null,
            [{ label: 'Start Danny\u2019s application', href: DANNY_URL }]);
          setTimeout(function () { askName('name'); }, 1600);
        }
        break;
      }

      case 'sell_city':
        lead.propertyCity = v;
        lead.area = v;
        step = 'sell_timeline';
        botSay('What timeline are you working with for the sale?', TIMELINE_CHIPS);
        break;

      case 'sell_timeline':
        lead.timeline = v;
        askName('name');
        break;

      case 'value_name':
        lead.name = v.split(/\s+/)[0];
        step = 'value_contact';
        botSay('Thanks, ' + lead.name + ' \u2014 what\u2019s the best phone number or email to reach you at?');
        break;

      case 'value_contact':
        if (!looksLikeContact(v)) {
          botSay('That doesn\u2019t look like a full phone number or email \u2014 what\u2019s the best one to reach you at?');
          break;
        }
        lead.contact = v;
        step = 'value_city';
        botSay('Last one \u2014 which city is the home in?');
        break;

      case 'value_city':
        lead.propertyCity = v;
        finish();
        break;

      case 'question_text': {
        lead.question = v;
        var topic = topicCheck(v);
        if (topic) botSay(topic);
        setTimeout(function () { askName('name'); }, topic ? 1500 : 500);
        break;
      }

      case 'name':
        lead.name = v.split(/\s+/)[0];
        askContact();
        break;

      case 'contact':
        if (!looksLikeContact(v)) {
          botSay('That doesn\u2019t look like a full phone number or email \u2014 what\u2019s the best one to reach you at?');
          break;
        }
        lead.contact = v;
        finish();
        break;

      case 'done': {
        var t = topicCheck(v);
        botSay(t || 'Thanks \u2014 I\u2019ve added that to your note for Daniel.');
        if (submitted) submitLead();
        break;
      }

      default:
        botSay('Thanks \u2014 tell me a little more and I\u2019ll make sure Daniel sees it.');
        step = 'question_text';
        if (!lead.intent) lead.intent = 'General';
        break;
    }
  }
})();
