/* Core — Privacy choices + Contact pages: confirmation dialogs, backend hook, mail form. */
(function () {
  'use strict';

  /* =====================================================================
     إلى: وكيل الـ Worker / الباك اند في Core  (تعليق للمطوّر، ليس للمستخدم)
     المكان: هذا الملف، داخل وسم السكربت ذي المعرّف core-pages-js، الكائن CoreBackendActions.request(action, payload)
     لماذا: زرّا «حذف سجل البحث» و«حذف حساب Core» في صفحة خيارات الخصوصية يفتحان نافذة تأكيد فقط.
            بعد ضغط «تأكيد الحذف» لا يفعل المتصفح شيئًا (لا طلب شبكة ولا تعديل تخزين)،
            لأن التنفيذ يجب أن يحدث على الخادم.
     المطلوب منك: تنفيذ الإجراء على الخادم ثم إرجاع النتيجة، مثلًا:
       delete-search-history → احذف سجل البحث من قاعدة البيانات، وأبلغ المتصفح بحذف النسخة المحلية.
       delete-account        → احذف حساب Core وبياناته من قاعدة البيانات.
     ملاحظات: عنوان الخادم من window.CORE_ENGINE (الافتراضي https://core-engine.yhy878201.workers.dev)
              والتوكن في localStorage['core.token'].
     ===================================================================== */

  /* To: the Core Worker / backend agent (developer note, not user-facing).
     Where: this file, in the script element with id core-pages-js, object CoreBackendActions.request(action, payload).
     Why: the "delete search history" and "delete account" buttons only open a confirmation dialog;
          after "confirm" the browser does nothing (no network call, no storage change).
     What to do: perform the action on the server and return the result.
       delete-search-history -> delete the search history in the database and tell the client to drop its local copy.
       delete-account        -> delete the Core account and its data from the database.
     Notes: engine base = window.CORE_ENGINE (default https://core-engine.yhy878201.workers.dev),
            token = localStorage['core.token']. */
  var CoreBackendActions = {
    request: function (action, payload) {
      /* intentionally empty: the backend agent implements this (see the note above) */
    },
  };
  window.CoreBackendActions = CoreBackendActions;

  /* ---------- confirmation dialogs ---------- */
  var dialogs = {};
  document.querySelectorAll('dialog.pc-dialog').forEach(function (d) {
    dialogs[d.id] = d;
  });
  var opener = null;
  function openDialog(d) {
    if (!d) return;
    opener = document.activeElement;
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal();
    } else d.setAttribute('open', '');
  }
  function closeDialog(d) {
    if (d && d.open) d.close();
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var trigger = t.closest('[data-core-action]');
    if (trigger) {
      openDialog(dialogs[trigger.getAttribute('data-core-dialog')]);
      return;
    }
    var cancel = t.closest('[data-pc-cancel]');
    if (cancel) {
      closeDialog(cancel.closest('dialog'));
      return;
    }
    var confirm = t.closest('[data-pc-confirm]');
    if (confirm) {
      closeDialog(confirm.closest('dialog'));
      /* the confirmation is complete; the request itself is the backend agent's job */
      CoreBackendActions.request(confirm.getAttribute('data-pc-confirm'), {});
    }
  });
  Object.keys(dialogs).forEach(function (id) {
    var d = dialogs[id];
    d.addEventListener('click', function (e) {
      if (e.target === d) d.close();
    });
    d.addEventListener('close', function () {
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    });
  });

  /* ---------- contact form: prepares an e-mail in the device mail app; Core stores nothing ---------- */
  var TEXT = {
    errors: {
      name: 'يرجى كتابة اسمك.',
      email: 'يرجى إدخال عنوان بريد إلكتروني صحيح.',
      subject: 'يرجى كتابة موضوع الرسالة.',
      message: 'يرجى كتابة تفاصيل الرسالة.',
    },
    done: 'تم تجهيز رسالة البريد الإلكتروني. راجعها ثم أرسلها من تطبيق البريد لديك.',
  };
  var TO = {
    general: 'hello\u0040coree.uu.me',
    help: 'help-desk\u0040coree.uu.me',
    bug: 'help-desk\u0040coree.uu.me',
    idea: 'hello\u0040coree.uu.me',
    business: 'business-team\u0040coree.uu.me',
    other: 'hello\u0040coree.uu.me',
  };
  var form = document.getElementById('ctForm');
  if (form) {
    var kindEl = form.elements.kind;
    var kindLabels = {};
    for (var i = 0; i < kindEl.options.length; i++)
      kindLabels[kindEl.options[i].value] = kindEl.options[i].textContent;
    var errEl = document.getElementById('ctFormErr');
    var okEl = document.getElementById('ctFormOk');
    var say = function (el, text) {
      el.textContent = text;
      el.hidden = false;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      okEl.hidden = true;
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var kind = kindEl.value;
      var subject = form.elements.subject.value.trim();
      var message = form.elements.message.value.trim();
      if (!name) {
        say(errEl, TEXT.errors.name);
        form.elements.name.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        say(errEl, TEXT.errors.email);
        form.elements.email.focus();
        return;
      }
      if (!subject) {
        say(errEl, TEXT.errors.subject);
        form.elements.subject.focus();
        return;
      }
      if (!message) {
        say(errEl, TEXT.errors.message);
        form.elements.message.focus();
        return;
      }
      var label = kindLabels[kind] || '';
      var to = TO[kind] || TO.general;
      var mailSubject = 'Core — ' + label + ' — ' + subject;
      var body =
        'الاسم: ' +
        name +
        '\nالبريد الإلكتروني: ' +
        email +
        '\nنوع الرسالة: ' +
        label +
        '\nالموضوع: ' +
        subject +
        '\n\n' +
        message;
      var href =
        'mailto:' +
        to +
        '?subject=' +
        encodeURIComponent(mailSubject) +
        '&body=' +
        encodeURIComponent(body);
      try {
        var a = document.createElement('a');
        a.href = href;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        /* no mail app: the message is still prepared */
      }
      say(okEl, TEXT.done);
    });
  }
})();
