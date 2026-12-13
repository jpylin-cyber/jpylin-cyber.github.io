/* ==========================================================================
   제주 JK 냉난방 — 공통 스크립트
   · 사진 크게 보기(라이트박스)
   · 수량 스테퍼 / 선택 칩 / '알지 못함' 체크
   · 상담 신청 팝업(선택 내역 요약 → 메일 접수 + 문자 전송)
   ========================================================================== */

(function () {
  'use strict';

  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/jpylin@naver.com';
  var PHONE = '010-5234-0525';
  var PHONE_RAW = '01052340525';
  var DISCLAIMER = '※ 선택하지 않으신 항목이나 현장 여건에 따라 현장에서 추가 비용이 발생할 수 있습니다.';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };

  /* ------------------------------------------------------------ toast */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ------------------------------------------------------------ footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ------------------------------------------------------------ lightbox */
  var dlg = $('#lightbox');
  if (dlg && typeof dlg.showModal === 'function') {
    var lbImg = $('#lightboxImg');
    var lbCap = $('#lightboxCaption');
    $$('.shot__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var img = btn.querySelector('img');
        if (lbImg) { lbImg.src = btn.getAttribute('data-src'); lbImg.alt = img ? img.alt : ''; }
        if (lbCap) lbCap.textContent = btn.getAttribute('data-caption') || '';
        dlg.showModal();
      });
    });
    var lbClose = $('#lightboxClose');
    if (lbClose) lbClose.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* ------------------------------------------------------------ steppers */
  function rowOf(el) { return el.closest('.qrow, .devrow, [data-row]'); }

  function syncRow(row) {
    if (!row) return;
    var input = row.querySelector('[data-qty]');
    if (!input) return;
    var v = parseInt(input.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    input.value = String(v);
    row.classList.toggle('is-on', v > 0);
    var detail = row.querySelector('.js-detail');
    if (detail) detail.hidden = v === 0;
    clock();
  }

  function fireChange(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  document.addEventListener('click', function (e) {
    var step = e.target.closest('[data-step]');
    if (step) {
      var row = rowOf(step);
      var input = row && row.querySelector('[data-qty]');
      if (!input) return;
      var min = parseInt(input.getAttribute('min') || '0', 10);
      var max = parseInt(input.getAttribute('max') || '99', 10);
      var cur = parseInt(input.value, 10) || 0;
      var next = cur + (step.getAttribute('data-step') === 'up' ? 1 : -1);
      next = Math.max(min, Math.min(max, next));
      input.value = String(next);
      syncRow(row);
      fireChange(input);
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var input = e.target.closest('[data-qty]');
    if (!input) return;
    syncRow(rowOf(input));
  });

  /* ------------------------------------------------------------ '알지 못함' 체크 */
  document.addEventListener('change', function (e) {
    var box = e.target.closest('input[data-unknown]');
    if (!box) return;
    var scope = box.closest('.devrow__detail, [data-row]') || document;
    var targetSel = box.getAttribute('data-unknown');
    var target = scope.querySelector(targetSel);
    if (!target) return;
    if (box.checked) {
      target.dataset.prev = target.value || '';
      target.value = '';
      target.disabled = true;
    } else {
      target.disabled = false;
      if (target.dataset.prev) target.value = target.dataset.prev;
    }
    clock();
  });

  /* ------------------------------------------------------------ 선택 칩 */
  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip[data-val]');
    if (!chip) return;
    var group = chip.closest('[data-group]');
    if (!group) return;
    var multi = group.hasAttribute('data-multi');
    var required = group.hasAttribute('data-required');
    var val = chip.getAttribute('data-val');
    if (multi) {
      var on = chip.getAttribute('aria-pressed') === 'true';
      chip.setAttribute('aria-pressed', on ? 'false' : 'true');
    } else {
      var wasOn = chip.getAttribute('aria-pressed') === 'true';
      if (wasOn && required) return;
      $$('.chip[data-val]', group).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', wasOn ? 'false' : 'true');
    }
    applyConditionals();
    clock();
  });

  function applyConditionals() {
    $$('[data-show-when]').forEach(function (el) {
      var spec = el.getAttribute('data-show-when').split(':');
      var group = document.querySelector('[data-group="' + spec[0] + '"]');
      if (!group) return;
      var on = !!group.querySelector('.chip[aria-pressed="true"][data-val="' + spec[1] + '"]');
      el.hidden = !on;
      if (!on) {
        $$('.chip[data-val]', el).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      }
    });
    applyOtherInputs();
  }

  /* 주거 형태 '기타'를 골랐을 때만 직접 입력칸을 보여 줍니다. */
  function applyOtherInputs() {
    $$('[data-other-for]').forEach(function (wrap) {
      var group = document.querySelector('[data-group="' + wrap.getAttribute('data-other-for') + '"]');
      if (!group) return;
      var on = !!group.querySelector('.chip[aria-pressed="true"][data-val="기타"]');
      wrap.hidden = !on;
      var input = wrap.querySelector('[data-other-input]');
      if (input) input.disabled = !on;
    });
  }

  /* 페이지별 후처리(총액 계산 등)를 붙일 수 있게 */
  var clockers = [];
  function clock() { clockers.forEach(function (fn) { try { fn(); } catch (err) {} }); }

  /* ------------------------------------------------------------ 예상 배관 길이 최소 5m */
  var PIPE_MIN = 5;
  document.addEventListener('blur', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('input[data-pipe]') || el.disabled) return;
    var raw = String(el.value).trim();
    var v = parseInt(raw, 10);
    if (raw === '' || isNaN(v) || v < PIPE_MIN) { el.value = String(PIPE_MIN); fireChange(el); }
  }, true);

  /* ------------------------------------------------------------ '전화번호' 자동 정리 */
  document.addEventListener('blur', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('input[type="tel"]')) return;
    var d = String(el.value).replace(/[^0-9]/g, '');
    if (d.length === 11) el.value = d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    else if (d.length === 10) el.value = d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
  }, true);

  /* ------------------------------------------------------------ 상담 신청 팝업 */
  var modalHtml = ''
    + '<div class="modal__bd" data-inq-close></div>'
    + '<div class="modal__panel" role="dialog" aria-modal="true" aria-labelledby="inqTitle">'
    + '  <div class="modal__hd">'
    + '    <h2 id="inqTitle">상담 신청 및 견적 전송</h2>'
    + '    <button type="button" class="modal__x" data-inq-close aria-label="닫기">✕</button>'
    + '  </div>'
    + '  <div class="modal__body">'
    + '    <section class="sum">'
    + '      <h3>선택 내역</h3>'
    + '      <dl id="inqRows"></dl>'
    + '      <p class="sum__total" id="inqTotal" hidden><span>예상 금액</span><strong>0원</strong></p>'
    + '    </section>'
    + '    <p class="note note--warn" style="margin-top:12px">' + DISCLAIMER + '</p>'
    + '    <form class="form" id="inqForm" novalidate>'
    + '      <label>성함 <input id="inqName" type="text" autocomplete="name" placeholder="예: 김제주"></label>'
    + '      <label>연락처(010-) <input id="inqPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000"></label>'
    + '      <label>방문 지역 / 주소 <input id="inqAddr" type="text" autocomplete="street-address" placeholder="제주 전 지역 (예: 서귀포시 표선면 …)"></label>'
    + '      <div class="form__field">'
    + '        <span class="form__lbl">희망 방문일 <small class="form__opt">(선택)</small></span>'
    + '        <div class="datesel">'
    + '          <select id="inqYear" aria-label="방문 연도"><option value="">년도</option></select>'
    + '          <select id="inqMonth" aria-label="방문 월"><option value="">월</option></select>'
    + '          <select id="inqDay" aria-label="방문 일"><option value="">일</option></select>'
    + '        </div>'
    + '      </div>'
    + '      <label>메모 <textarea id="inqMemo" rows="2" placeholder="층고 높음, 앵글 재사용 여부 등"></textarea></label>'
    + '      <p class="form__err" id="inqErr" hidden></p>'
    + '      <button type="submit" class="btn btn--red btn--block btn--lg">접수 및 문자(010-5234-0525) 보내기</button>'
    + '      <p class="form__hint">버튼을 누르면 선택·입력하신 내용이 접수되고, 고객님 휴대폰 문자 앱에 010-5234-0525로 보낼 내용이 채워집니다. 전송 버튼만 눌러 주세요.</p>'
    + '    </form>'
    + '    <section class="done" id="inqDone" hidden>'
    + '      <h3>접수 내용이 준비되었습니다</h3>'
    + '      <p>문자 앱이 열리면 그대로 전송해 주세요. 문자 앱이 열리지 않으면 아래 내용을 복사해 <strong>010-5234-0525</strong>로 보내주시면 됩니다.</p>'
    + '      <textarea id="inqText" readonly aria-label="문자로 보낼 내용"></textarea>'
    + '      <button type="button" class="btn btn--navy btn--block" id="inqCopy">내용 복사</button>'
    + '      <button type="button" class="btn btn--line btn--block" data-inq-close>닫기</button>'
    + '    </section>'
    + '  </div>'
    + '</div>';

  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'inquiryModal';
  modal.hidden = true;
  modal.innerHTML = modalHtml;
  document.body.appendChild(modal);

  var form = $('#inqForm', modal);
  var done = $('#inqDone', modal);
  var errEl = $('#inqErr', modal);
  var rowsEl = $('#inqRows', modal);
  var totalEl = $('#inqTotal', modal);
  var lastFocus = null;

  /* 희망 방문일 — 년 · 월 · 일을 따로 골라 어떤 브라우저 로케일에서도 년-월-일 순서로 보입니다. */
  var dateY = $('#inqYear', modal);
  var dateM = $('#inqMonth', modal);
  var dateD = $('#inqDay', modal);

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function addOption(sel, value, text) {
    var o = document.createElement('option');
    o.value = value;
    o.textContent = text;
    sel.appendChild(o);
  }

  function daysInMonth(y, m) { return new Date(y, m, 0).getDate(); }

  function rebuildDays() {
    var y = parseInt(dateY.value, 10);
    var m = parseInt(dateM.value, 10);
    var max = (y && m) ? daysInMonth(y, m) : 31;
    var keep = dateD.value;
    dateD.innerHTML = '<option value="">일</option>';
    for (var d = 1; d <= max; d++) addOption(dateD, pad2(d), pad2(d) + '일');
    dateD.value = (keep && parseInt(keep, 10) <= max) ? keep : '';
  }

  if (dateY && dateM && dateD) {
    var thisYear = new Date().getFullYear();
    for (var yy = thisYear; yy <= thisYear + 2; yy++) addOption(dateY, String(yy), yy + '년');
    for (var mm = 1; mm <= 12; mm++) addOption(dateM, pad2(mm), pad2(mm) + '월');
    rebuildDays();
    dateY.addEventListener('change', rebuildDays);
    dateM.addEventListener('change', rebuildDays);
  }

  function inquiryDate() {
    if (!dateY || !dateM || !dateD) return '';
    var y = dateY.value, m = dateM.value, d = dateD.value;
    if (!y && !m && !d) return '';
    if (!y || !m || !d) return 'partial';
    return y + '-' + m + '-' + d;
  }

  function getSummary() {
    var s = (typeof window.JK_SUMMARY === 'function') ? window.JK_SUMMARY() : { page: '상담', rows: [] };
    if (s && s.error) return s;
    var calc = (typeof window.JK_CALC_SUMMARY === 'function') ? window.JK_CALC_SUMMARY() : null;
    if (calc && calc.rows && calc.rows.length) {
      s.rows = (s.rows || []).concat(calc.rows.map(function (r) {
        return { k: '계산기 · ' + r.k, v: r.v };
      }));
      if (!s.total && calc.total) s.total = calc.total;
    }
    return s;
  }

  /* 페이지에 첨부된 사진 모으기 */
  function collectPhotos() {
    var out = [];
    $$('input[data-photo]').forEach(function (input) {
      var label = input.getAttribute('data-photo-label') || '사진';
      Array.prototype.slice.call(input.files || []).forEach(function (file) {
        if (/^image\//.test(file.type)) out.push({ file: file, label: label });
      });
    });
    return out;
  }

  function renderSummary() {
    var s = getSummary();
    rowsEl.innerHTML = '';
    (s.rows || []).forEach(function (r) {
      var div = document.createElement('div');
      div.className = 'row';
      var dt = document.createElement('dt');
      dt.textContent = r.k;
      var dd = document.createElement('dd');
      dd.textContent = r.v;
      div.appendChild(dt); div.appendChild(dd);
      rowsEl.appendChild(div);
    });
    if (!(s.rows || []).length) {
      rowsEl.innerHTML = '<p class="sum__empty">선택한 내역 없이 바로 상담을 신청하실 수 있습니다. 원하시는 서비스(판매·이전 설치·세척)를 메모에 적어 주세요.</p>';
    }
    if (s.total) {
      totalEl.hidden = false;
      totalEl.innerHTML = '<span>예상 금액</span><strong></strong>';
      totalEl.querySelector('strong').textContent = s.total;
    } else {
      totalEl.hidden = true;
    }
    return s;
  }

  function openInquiry() {
    lastFocus = document.activeElement;
    var s = renderSummary();
    if (s && s.error) {
      /* 아직 고른 기기가 없어도 팝업은 열어 주고, 안내 문구만 보여 줍니다. */
      rowsEl.innerHTML = '';
      var hint = document.createElement('p');
      hint.className = 'sum__empty sum__empty--warn';
      hint.textContent = s.error;
      rowsEl.appendChild(hint);
      toast(s.error);
    }
    form.hidden = false;
    done.hidden = true;
    errEl.hidden = true;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    var body = $('.modal__body', modal);
    if (body) body.scrollTop = 0;
    setTimeout(function () {
      var f = $('#inqName', modal);
      if (f) f.focus();
    }, 60);
  }

  function closeInquiry() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-inquiry]')) {
      e.preventDefault();
      openInquiry();
      return;
    }
    if (!modal.hidden && e.target === modal) {
      closeInquiry();
      return;
    }
    if (!modal.hidden && e.target.closest('[data-inq-close]')) {
      e.preventDefault();
      closeInquiry();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeInquiry(); }
  });

  function digits(v) { return String(v || '').replace(/[^0-9]/g, ''); }

  function buildMessage(s, info) {
    var t = '[제주 JK 냉난방] ' + s.page + ' 상담 신청\n\n';
    (s.rows || []).forEach(function (r) {
      t += '· ' + r.k + ': ' + r.v + '\n';
    });
    if (s.total) t += '\n· 예상 금액: ' + s.total + '\n';
    t += '\n· 성함: ' + info.name + '\n';
    t += '· 연락처: ' + info.phone + '\n';
    t += '· 방문 지역/주소: ' + info.addr + '\n';
    if (info.date) t += '· 희망 방문일: ' + info.date + '\n';
    if (info.memo) t += '· 메모: ' + info.memo + '\n';
    var photos = collectPhotos();
    if (photos.length) {
      t += '· 사진: ' + photos.length + '장 (홈페이지 신청서로 함께 접수)\n';
    }
    t += '\n' + DISCLAIMER;
    return t;
  }

  var SUBJECT = {
    '1. 온라인 몰': '[제주 JK 냉난방] 온라인 몰 상담 신청',
    '2. 이전 설치': '[제주 JK 냉난방] 이전 설치 상담 신청',
    '3. 세척': '[제주 JK 냉난방] 세척 상담 신청'
  };

  function fieldsOf(s, info, message) {
    return {
      _subject: SUBJECT[s.page] || '[제주 JK 냉난방] 홈페이지 상담 신청',
      _template: 'table',
      _captcha: 'false',
      '상담 구분': s.page,
      '성함': info.name,
      '연락처': info.phone,
      '방문 지역/주소': info.addr,
      '희망 방문일': info.date || '-',
      '메모': info.memo || '-',
      '선택 내역': (s.rows || []).map(function (r) { return r.k + ': ' + r.v; }).join('\n'),
      '예상 금액': s.total || '-',
      '전체 내용': message,
      'email': 'jpylin@naver.com'
    };
  }

  function postToMail(s, info, message) {
    var photos = collectPhotos();
    try {
      if (photos.length) {
        /* 사진이 있으면 FormData(멀티파트)로 함께 접수 */
        var fd = new FormData();
        var data = fieldsOf(s, info, message);
        Object.keys(data).forEach(function (k) { fd.append(k, data[k]); });
        fd.append('사진 첨부 수', String(photos.length));
        fd.append('사진 설명', photos.map(function (p, i) { return (i + 1) + '. ' + p.label + ' · ' + p.file.name; }).join('\n'));
        photos.forEach(function (p, i) {
          fd.append('첨부사진' + (i + 1), p.file, p.file.name);
        });
        fetch(FORM_ENDPOINT, { method: 'POST', body: fd, mode: 'cors' })
          .then(function (r) { return r.json().catch(function () { return null; }); })
          .then(function (res) { if (res && res.success === 'false') console.warn('[문의 접수]', res); })
          .catch(function () { /* 문자 전송은 그대로 진행 */ });
        return;
      }

      var payload = new URLSearchParams();
      var fields = fieldsOf(s, info, message);
      Object.keys(fields).forEach(function (k) { payload.set(k, fields[k]); });
      fetch(FORM_ENDPOINT, { method: 'POST', body: payload, mode: 'cors' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (res) { if (res && res.success === 'false') console.warn('[문의 접수]', res); })
        .catch(function () { /* 문자 전송은 그대로 진행 */ });
    } catch (err) { /* noop */ }
  }

  function openSms(text) {
    var url = 'sms:' + PHONE_RAW + '?body=' + encodeURIComponent(text);
    try {
      var a = document.createElement('a');
      a.href = url;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { a.remove(); }, 1000);
    } catch (err) {}
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = getSummary();
      var dv = inquiryDate();
      var info = {
        name: ($('#inqName', modal).value || '').trim(),
        phone: ($('#inqPhone', modal).value || '').trim(),
        addr: ($('#inqAddr', modal).value || '').trim(),
        date: dv === 'partial' ? '' : dv,
        memo: ($('#inqMemo', modal).value || '').trim()
      };
      var d = digits(info.phone);
      var msg = '';
      if (!info.name) msg = '성함을 적어 주세요.';
      else if (d.length < 9 || d.length > 11) msg = '연락처를 정확히 적어 주세요. (예: 010-1234-5678)';
      else if (info.addr.length < 2) msg = '방문 지역이나 주소를 적어 주세요.';
      else if (dv === 'partial') msg = '희망 방문일은 년·월·일을 모두 골라 주세요.';
      if (msg) {
        errEl.textContent = msg;
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;

      var text = buildMessage(s, info);
      $('#inqText', modal).value = text;
      var photoCount = collectPhotos().length;
      var doneP = $('.done p', modal);
      if (doneP && photoCount) {
        doneP.innerHTML = '사진 ' + photoCount + '장은 신청서와 함께 접수됩니다. 문자 앱이 열리면 그대로 전송해 주세요. 열리지 않으면 아래 내용을 복사해 <strong>010-5234-0525</strong>로 보내주시면 됩니다.';
      }
      form.hidden = true;
      done.hidden = false;
      postToMail(s, info, text);
      openSms(text);
    });
  }

  var copyBtn = $('#inqCopy', modal);
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var ta = $('#inqText', modal);
      ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      if (ok) { toast('복사했습니다. 문자에 붙여넣어 주세요.'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () {
          toast('복사했습니다. 문자에 붙여넣어 주세요.');
        }).catch(function () { toast('복사가 되지 않았습니다. 내용을 길게 눌러 복사해 주세요.'); });
      } else {
        toast('복사가 되지 않았습니다. 내용을 길게 눌러 복사해 주세요.');
      }
    });
  }

  /* ------------------------------------------------------------ 공개 API */
  window.JK = {
    toast: toast,
    won: won,
    onUpdate: function (fn) { clockers.push(fn); fn(); },
    openInquiry: openInquiry
  };

  applyConditionals();
  clock();
})();
