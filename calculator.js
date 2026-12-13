/* ==========================================================================
   제주 JK 냉난방 — 추가 설치비 계산기 (팝업)
   · sales.html        : 신규(가정용) + 중대형·시스템 항목
   · install-move.html : 이전 설치 '추가' 항목만 (기본설치비는 페이지에서 계산)
   · 고객용 페이지이므로 송금 계좌·설치 사진 첨부·이력 저장 기능은 넣지 않았습니다.
   ========================================================================== */

(function () {
  'use strict';

  var DATA = {
    'new': {
      '추가배관': [
        { name: '알루미늄 (6+9, 1m)', price: 13000, qty: 0, unit: 'm' },
        { name: '알루미늄 (6+12or15, 1m)', price: 15000, qty: 0, unit: 'm' },
        { name: '알루미늄 배관 연장 철물 (이지링크4개+조인트2개 실내기 1대당)', price: 40000, qty: 0, unit: '세트' },
        { name: '동 (6+9, 1m)', price: 19000, qty: 0, unit: 'm' },
        { name: '동 (6+12or15, 1m)', price: 22000, qty: 0, unit: 'm' },
        { name: '동 (9+15, 1m)', price: 30000, qty: 0, unit: 'm' },
        { name: '동 주름관(6+12or15, 1m)', price: 25000, qty: 0, unit: 'm' },
        { name: '동 배관 용접 (실내기 1대당)', price: 15000, qty: 0, unit: '회' },
        { name: '드레인호스 연장 (1m)', price: 4000, qty: 0, unit: 'm' }
      ],
      '전원선': [
        { name: '통신선 1.0sq 4선(1m)', price: 5000, qty: 0, unit: 'm' },
        { name: '전원선 2.5sq이하 3선(1m)', price: 6000, qty: 0, unit: 'm' },
        { name: '조합 벽걸이 전원 실외기 연결 (1대당)', price: 13000, qty: 0, unit: '대' }
      ],
      '실외기 관련 자재': [
        { name: '실외기 앵글 (900)', price: 120000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (1050)', price: 140000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (함마톤)', price: 180000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 미조립)', price: 30000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 조립)', price: 70000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (1단)', price: 60000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (2단)', price: 160000, qty: 0, unit: '개' },
        { name: '에어가이드 설치 (기본)', price: 40000, qty: 0, unit: '개' }
      ],
      '매립배관환경': [
        { name: '매립 배관 세척 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 세척 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '동 배관 용접 (실내기 1대당)', price: 15000, qty: 0, unit: '회' }
      ],
      '가스 추가': [
        { name: 'R32 보충', price: 18000, qty: 0, unit: '식' },
        { name: 'R410 보충', price: 10000, qty: 0, unit: '식' }
      ],
      '외부작업': [
        { name: '2m 이상 외부 난간 위험 작업비', price: 30000, qty: 0, unit: '식' }
      ],
      '철거': [
        { name: '벽걸이 철거', price: 20000, qty: 0, unit: '대' },
        { name: '스탠드 철거', price: 40000, qty: 0, unit: '대' }
      ],
      '스카이': [
        { name: '스카이 18m미만 (60분)', price: 140000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (90분)', price: 200000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (120분)', price: 260000, qty: 0, unit: '대' }
      ],
      '타공': [
        { name: '타공비 (단품2회, 2in1 3회 무상 제외 분)', price: 10000, qty: 0, unit: '회' }
      ],
      '기타 부자재': [
        { name: '', price: 0, qty: 0, isCustom: true, unit: '개' }
      ]
    },
    'large': {
      '추가배관': [
        { name: '동 (9+15, 1m)', price: 30000, qty: 0, unit: 'm' },
        { name: '용접 (실내기1대당)', price: 15000, qty: 0, unit: '회' },
        { name: '드레인호스 (1m)', price: 4000, qty: 0, unit: 'm' }
      ],
      '전원선': [
        { name: '통신선 1.0sq 4선(1m)', price: 5000, qty: 0, unit: 'm' },
        { name: '전원선 2.5sq이하 3선(1m)', price: 6000, qty: 0, unit: 'm' },
        { name: '전원선 2.5sq 5선(1m)', price: 13000, qty: 0, unit: 'm' },
        { name: '전원선 4.0sq 3선(1m)', price: 11000, qty: 0, unit: 'm' },
        { name: '전원선 6.0sq 3선(1m)', price: 12000, qty: 0, unit: 'm' }
      ],
      '실외기 관련 자재': [
        { name: '실외기 앵글 (1050)', price: 140000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (함마톤)', price: 180000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 미조립)', price: 30000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 조립)', price: 70000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (1단)', price: 60000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (2단)', price: 160000, qty: 0, unit: '개' },
        { name: '에어가이드 설치 (기본)', price: 40000, qty: 0, unit: '개' }
      ],
      '매립배관환경': [
        { name: '매립 배관 세척 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 세척 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '동 배관 용접 (실내기 1대당)', price: 15000, qty: 0, unit: '회' }
      ],
      '가스 추가': [
        { name: 'R410 보충', price: 40000, qty: 0, unit: '식' },
        { name: 'R410 완충', price: 100000, qty: 0, unit: '식' }
      ],
      '외부작업': [
        { name: '2m 이상 외부 난간 위험 작업비 (설치)', price: 30000, qty: 0, unit: '식' },
        { name: '2m 이상 외부 난간 위험 작업비 (철거)', price: 10000, qty: 0, unit: '식' }
      ],
      '철거': [
        { name: '대형 상업용 천장형/스탠드 철거비', price: 120000, qty: 0, unit: '대' }
      ],
      '스카이': [
        { name: '스카이 18m미만 (60분)', price: 140000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (90분)', price: 200000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (120분)', price: 260000, qty: 0, unit: '대' }
      ],
      '타공': [
        { name: '타공비 (단품2회, 무상 제외 분)', price: 10000, qty: 0, unit: '회' }
      ],
      '기타 부자재': [
        { name: '', price: 0, qty: 0, isCustom: true, unit: '개' }
      ]
    },
    'move': {
      '추가배관': [
        { name: '알루미늄 (6+9, 1m)', price: 13000, qty: 0, unit: 'm' },
        { name: '알루미늄 (6+12or15, 1m)', price: 15000, qty: 0, unit: 'm' },
        { name: '이지링크 (개당)', price: 6000, qty: 0, unit: '개' },
        { name: '조인트 (개당)', price: 8000, qty: 0, unit: '개' },
        { name: '동 (6+9, 1m)', price: 19000, qty: 0, unit: 'm' },
        { name: '동 (6+12or15, 1m)', price: 22000, qty: 0, unit: 'm' },
        { name: '동 (9+15, 1m)', price: 30000, qty: 0, unit: 'm' },
        { name: '동 주름관(6+12or15, 1m)', price: 25000, qty: 0, unit: 'm' },
        { name: '동 배관 용접 (실내기 1대당)', price: 15000, qty: 0, unit: '회' },
        { name: '후레아너트 (개당)', price: 4000, qty: 0, unit: '개' },
        { name: '드레인호스 (1m)', price: 4000, qty: 0, unit: 'm' },
        { name: '보온재 (일반, 1m)', price: 2000, qty: 0, unit: 'm' },
        { name: '보온재 (특수, 1m)', price: 5000, qty: 0, unit: 'm' }
      ],
      '전원선': [
        { name: '통신선 1.0sq 4선(1m)', price: 5000, qty: 0, unit: 'm' },
        { name: '전원선 2.5sq이하 3선(1m)', price: 6000, qty: 0, unit: 'm' },
        { name: '전원선 (고객 배관 재사용 시)', price: 6000, qty: 0, unit: 'm' },
        { name: '통신선 (고객 배관 재사용 시)', price: 5000, qty: 0, unit: 'm' }
      ],
      '실외기 관련 자재': [
        { name: '실외기 앵글 (900)', price: 120000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (1050)', price: 140000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (함마톤)', price: 180000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 미조립)', price: 30000, qty: 0, unit: '개' },
        { name: '실외기 앵글 (고객보유 조립)', price: 70000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (1단)', price: 60000, qty: 0, unit: '개' },
        { name: '실외기 받침대 (2단)', price: 160000, qty: 0, unit: '개' },
        { name: '에어가이드 설치 (기본)', price: 40000, qty: 0, unit: '개' }
      ],
      '매립배관환경': [
        { name: '매립 배관 세척 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 세척 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기1대)', price: 50000, qty: 0, unit: '식' },
        { name: '매립 배관 누설 테스트 현장 (실내기2대)', price: 90000, qty: 0, unit: '식' },
        { name: '동 배관 용접 (실내기 1대당)', price: 15000, qty: 0, unit: '회' }
      ],
      '가스 추가': [
        { name: 'R32 보충', price: 40000, qty: 0, unit: '식' },
        { name: 'R32 완충(벽걸이)', price: 60000, qty: 0, unit: '식' },
        { name: 'R32 완충(스탠드)', price: 80000, qty: 0, unit: '식' },
        { name: 'R410 보충', price: 25000, qty: 0, unit: '식' },
        { name: 'R410 완충(벽걸이)', price: 40000, qty: 0, unit: '식' },
        { name: 'R410 완충(스탠드)', price: 60000, qty: 0, unit: '식' }
      ],
      '외부작업': [
        { name: '2m 이상 외부 난간 위험 작업비 (설치)', price: 30000, qty: 0, unit: '식' },
        { name: '2m 이상 외부 난간 위험 작업비 (철거)', price: 10000, qty: 0, unit: '식' }
      ],
      '철거': [
        { name: '벽걸이 철거', price: 20000, qty: 0, unit: '대' },
        { name: '스탠드 철거', price: 40000, qty: 0, unit: '대' }
      ],
      '스카이': [
        { name: '사다리차 (1회)', price: 38000, qty: 0, unit: '회' },
        { name: '스카이 18m미만 (60분)', price: 140000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (90분)', price: 200000, qty: 0, unit: '대' },
        { name: '스카이 18m미만 (120분)', price: 260000, qty: 0, unit: '대' }
      ],
      '타공': [
        { name: '타공비 (단품2회, 2in1 3회 무상 제외 분)', price: 10000, qty: 0, unit: '회' }
      ],
      '기타 부자재': [
        { name: '', price: 0, qty: 0, isCustom: true, unit: '개' }
      ]
    }
  };

  var GROUP_NOTES = {
    '추가배관': '기본 배관 길이를 넘는 만큼 1m 단위로 계산합니다.',
    '전원선': '실외기와 실내기를 잇는 전원·통신선 추가분입니다.',
    '실외기 관련 자재': '실외기 앵글·받침대 등 설치 자재입니다.',
    '매립배관환경': '매립 배관을 쓰는 현장의 세척·누설 테스트 비용입니다.',
    '가스 추가': '배관 연장이나 재설치 때 필요한 냉매 보충 비용입니다.',
    '외부작업': '2m 이상 외벽·난간 작업 시 추가되는 비용입니다.',
    '철거': '기존 기기를 떼어내는 비용입니다.',
    '스카이': '고소 작업차(사다리차·스카이) 사용 비용입니다.',
    '타공': '벽 타공이 무상 범위를 넘을 때 발생합니다.',
    '기타 부자재': '목록에 없는 자재·작업은 직접 입력해 더할 수 있습니다.'
  };

  var SECTION_LABEL = { 'new': '가정용 신규', 'large': '중대형·시스템', 'move': '이전 추가' };

  var root = document.querySelector('[data-calc]');
  if (!root) return;

  var MODE = root.getAttribute('data-calc') === 'move' ? 'move' : 'new';
  var SECTIONS = MODE === 'move' ? ['move'] : ['new', 'large'];
  var TITLE = MODE === 'move' ? '이전 추가 설치비 계산기' : '신규 추가 설치비 계산기';
  var LEAD = MODE === 'move'
    ? '기본 이전 설치비(철거·운반·재설치)는 앞 페이지에서 기기와 수량으로 계산됩니다. 이 계산기는 기본 설치 범위를 넘는 <strong>배관·전원선·자재·철거·장비 비용</strong>만 더합니다.'
    : '새로 설치할 때 기본 설치 범위를 넘는 <strong>배관·전원선·자재·철거·장비 비용</strong>을 계산합니다. 제품가와 기본 설치비는 전화로 안내드립니다.';
  var NOTE_HTML = MODE === 'move'
    ? '<strong>예상 금액입니다.</strong> 제품가와 기본 설치비는 포함되지 않았습니다. 현장 구조와 자재 상황을 확인한 뒤 최종 견적을 드립니다.'
    : '<strong>예상 금액입니다.</strong> 기본 설치비와 제품가는 포함되지 않았습니다. 현장 구조와 자재 상황을 확인한 뒤 최종 견적을 드립니다.';
  var NOTE_TEXT = MODE === 'move'
    ? '※ 제품가·기본 설치비는 포함되지 않았습니다. 현장 환경에 따라 금액이 달라질 수 있습니다.'
    : '※ 기본 설치비·제품가는 포함되지 않은 추가 비용입니다. 현장 환경에 따라 금액이 달라질 수 있습니다.';

  var state = { new: JSON.parse(JSON.stringify(DATA['new'])), large: JSON.parse(JSON.stringify(DATA['large'])), move: JSON.parse(JSON.stringify(DATA['move'])) };
  var curSection = SECTIONS[0];
  var curGroup = Object.keys(state[curSection])[0];
  var lastFocus = null;

  function won(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }
  function splitName(full) {
    var i = full.indexOf('(');
    if (i > 0) return { main: full.slice(0, i).trim(), sub: full.slice(i).trim() };
    return { main: full, sub: '' };
  }
  function groupsOf(sec) { return Object.keys(state[sec]); }

  /* ------------------------------------------------ markup */
  var html = ''
    + '<div class="calc__backdrop" data-calc-close></div>'
    + '<div class="calc__sheet" role="document">'
    + '  <header class="calc__head">'
    + '    <div>'
    + '      <span class="calc__kicker">추가 설치비 예상</span>'
    + '      <h2 class="calc__title" id="calcTitle">' + TITLE + '</h2>'
    + '    </div>'
    + '    <button type="button" class="calc__close" data-calc-close aria-label="계산기 닫기">✕ 닫기</button>'
    + '  </header>'
    + '  <div class="calc__scroll" id="calcScroll">'
    + '    <p class="calc__lead">' + LEAD + '</p>'
    + (MODE === 'new'
      ? '    <div class="calc__modes" role="tablist" aria-label="설치 구분" id="calcModes">'
        + '      <button type="button" class="calc-mode active" data-section="new" role="tab" aria-selected="true">가정용 신규</button>'
        + '      <button type="button" class="calc-mode" data-section="large" role="tab" aria-selected="false">중대형·시스템</button>'
        + '    </div>'
      : '')
    + '    <div class="calc__tabs" role="tablist" aria-label="자재 분류" id="calcTabs"></div>'
    + '    <p class="calc-group__note" id="calcGroupNote"></p>'
    + '    <div class="calc-list" id="calcList"></div>'
    + '    <section class="calc-picked" id="calcPicked"></section>'
    + '    <p class="calc__note">' + NOTE_HTML + '</p>'
    + '  </div>'
    + '  <footer class="calc__bar">'
    + '    <div class="calc__sum"><span>예상 합계</span><strong id="calcTotal">0 원</strong></div>'
    + '    <div class="calc__bar-actions">'
    + '      <button type="button" class="btn btn--line" id="calcCopy">복사</button>'
    + '      <button type="button" class="btn btn--primary" id="calcShare">공유</button>'
    + '    </div>'
    + '  </footer>'
    + '</div>';

  root.innerHTML = html;

  var modal = root;
  var listEl = root.querySelector('#calcList');
  var tabsEl = root.querySelector('#calcTabs');
  var modesEl = root.querySelector('#calcModes');
  var noteEl = root.querySelector('#calcGroupNote');
  var pickedEl = root.querySelector('#calcPicked');
  var totalEl = root.querySelector('#calcTotal');
  var scrollEl = root.querySelector('#calcScroll');

  /* ------------------------------------------------ render */
  function renderModes() {
    if (!modesEl) return;
    Array.prototype.forEach.call(modesEl.querySelectorAll('.calc-mode'), function (b) {
      var on = b.getAttribute('data-section') === curSection;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderTabs() {
    tabsEl.innerHTML = groupsOf(curSection).map(function (g) {
      return '<button type="button" class="calc-tab' + (g === curGroup ? ' active' : '') + '"'
        + ' role="tab" aria-selected="' + (g === curGroup) + '" data-group="' + esc(g) + '">' + esc(g) + '</button>';
    }).join('');
  }

  function qtyHtml(i, item) {
    return '<div class="qty">'
      + '<button type="button" class="qty__btn" data-role="minus" aria-label="수량 줄이기">−</button>'
      + '<input class="qty__input" data-role="qty" type="number" inputmode="numeric" min="0" aria-label="수량" value="' + (item.qty || 0) + '">'
      + '<button type="button" class="qty__btn" data-role="plus" aria-label="수량 늘리기">+</button>'
      + '</div>';
  }

  function renderList() {
    var items = state[curSection][curGroup] || [];
    noteEl.textContent = GROUP_NOTES[curGroup] || '';
    listEl.innerHTML = items.map(function (item, i) {
      var on = (item.qty > 0) ? ' is-on' : '';
      if (item.isCustom) {
        return '<div class="calc-item calc-item--custom' + on + '" data-i="' + i + '">'
          + '  <input class="calc-input" data-role="name" aria-label="직접 입력 항목명" placeholder="직접 입력 (예: 배관 커버)" value="' + esc(item.name) + '">'
          + '  <div class="calc-item__fields">'
          + '    <input class="calc-input calc-input--price" data-role="price" aria-label="단가" type="text" inputmode="numeric" placeholder="단가" value="' + (item.price ? won(item.price) : '') + '">'
          + qtyHtml(i, item)
          + '  </div>'
          + '</div>';
      }
      var parts = splitName(item.name);
      var priceHtml = item.isPriceEditable
        ? '<div class="price-edit"><input class="calc-input calc-input--price" data-role="price" aria-label="단가" type="text" inputmode="numeric" placeholder="금액 입력" value="' + (item.price ? won(item.price) : '') + '"><span>원 / ' + esc(item.unit) + '</span></div>'
        : '<span class="calc-item__price">' + won(item.price) + '원 <small>/ ' + esc(item.unit) + '</small></span>';
      return '<div class="calc-item' + on + '" data-i="' + i + '">'
        + '  <div class="calc-item__main">'
        + '    <span class="calc-item__name">' + esc(parts.main) + (parts.sub ? '<span class="calc-item__sub">' + esc(parts.sub) + '</span>' : '') + '</span>'
        + priceHtml
        + '  </div>'
        + qtyHtml(i, item)
        + '</div>';
    }).join('');
  }

  function total() {
    var sum = 0;
    SECTIONS.forEach(function (sec) {
      groupsOf(sec).forEach(function (g) {
        state[sec][g].forEach(function (it) { sum += (it.qty || 0) * (it.price || 0); });
      });
    });
    return sum;
  }

  function pickedRows() {
    var rows = [];
    SECTIONS.forEach(function (sec) {
      groupsOf(sec).forEach(function (g) {
        state[sec][g].forEach(function (it) {
          if (it.qty > 0) {
            var name = it.name && it.name.trim() ? it.name : '기타 부자재';
            rows.push({
              section: sec,
              group: g,
              name: name,
              qty: it.qty,
              unit: it.unit,
              price: it.price,
              sum: it.qty * it.price
            });
          }
        });
      });
    });
    return rows;
  }

  function renderPicked() {
    var rows = pickedRows();
    var html2 = '';
    if (!rows.length) {
      html2 = '<p class="calc-picked__empty">아직 고른 항목이 없습니다. 위에서 수량을 올려 보세요.</p>';
    } else {
      var lastSec = null;
      rows.forEach(function (r) {
        if (r.section !== lastSec) {
          if (lastSec !== null) html2 += '</div>';
          html2 += '<div class="calc-picked__grp"><h4>' + esc(SECTION_LABEL[r.section] || r.section) + '</h4>';
          lastSec = r.section;
        }
        html2 += '<div class="calc-picked__row"><span>' + esc(r.name)
          + '<small>' + r.qty + esc(r.unit) + ' × ' + won(r.price) + '원</small></span>'
          + '<strong>' + won(r.sum) + '원</strong></div>';
      });
      if (lastSec !== null) html2 += '</div>';
      html2 += '<div class="calc-picked__row calc-picked__sum"><span><strong>합계</strong></span><strong>' + won(total()) + '원</strong></div>';
    }
    pickedEl.innerHTML = '<h3>선택한 항목</h3>' + html2;
    totalEl.textContent = won(total()) + ' 원';
  }

  function notify() {
    var t = total();
    window.JK_CALC_TOTAL = t;
    try {
      document.dispatchEvent(new CustomEvent('jk:calcchange', { detail: { total: t } }));
    } catch (err) { /* noop */ }
  }

  function refresh() { renderPicked(); renderList(); renderTabs(); renderModes(); notify(); }

  /* ------------------------------------------------ events */
  if (modesEl) {
    modesEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.calc-mode');
      if (!btn) return;
      curSection = btn.getAttribute('data-section');
      curGroup = groupsOf(curSection)[0];
      renderModes();
      renderTabs();
      renderList();
      scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.calc-tab');
    if (!btn) return;
    curGroup = btn.getAttribute('data-group');
    renderTabs();
    renderList();
    scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
  });

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.qty__btn');
    if (!btn) return;
    var row = btn.closest('.calc-item');
    var i = Number(row.getAttribute('data-i'));
    var item = state[curSection][curGroup][i];
    var step = btn.getAttribute('data-role') === 'plus' ? 1 : -1;
    item.qty = Math.max(0, (Number(item.qty) || 0) + step);
    row.querySelector('[data-role="qty"]').value = item.qty;
    row.classList.toggle('is-on', item.qty > 0);
    renderPicked();
    notify();
  });

  listEl.addEventListener('input', function (e) {
    var el = e.target;
    var row = el.closest('.calc-item');
    if (!row) return;
    var i = Number(row.getAttribute('data-i'));
    var item = state[curSection][curGroup][i];
    var role = el.getAttribute('data-role');
    if (role === 'qty') {
      var v = parseInt(el.value, 10);
      if (isNaN(v) || v < 0) v = 0;
      item.qty = v;
      row.classList.toggle('is-on', v > 0);
      renderPicked();
      notify();
    } else if (role === 'price') {
      var digits = String(el.value).replace(/[^0-9]/g, '');
      var p = digits ? parseInt(digits, 10) : 0;
      item.price = p;
      renderPicked();
      notify();
    } else if (role === 'name') {
      item.name = el.value;
      renderPicked();
    }
  });

  listEl.addEventListener('blur', function (e) {
    var el = e.target;
    if (!el.getAttribute) return;
    var role = el.getAttribute('data-role');
    if (role === 'qty' && el.value === '') el.value = '0';
    if (role === 'price') {
      var digits = String(el.value).replace(/[^0-9]/g, '');
      el.value = digits ? won(parseInt(digits, 10)) : '';
    }
  }, true);

  /* ------------------------------------------------ open / close */
  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('calc-open');
    scrollEl.scrollTop = 0;
    modal.querySelector('.calc__close').focus();
  }
  function close() {
    modal.hidden = true;
    document.body.classList.remove('calc-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-calc-open]');
    if (openBtn) { e.preventDefault(); open(); return; }
    if (!modal.hidden && e.target.closest('[data-calc-close]')) { e.preventDefault(); close(); }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      var f = modal.querySelectorAll('button, input, summary, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ------------------------------------------------ copy / share */
  function buildText() {
    var sum = total();
    if (sum <= 0) return null;
    var label = MODE === 'move' ? '이전 추가 설치비' : '신규 추가 설치비';
    var text = '제주 JK 냉난방 · ' + label + ' 예상 견적\n\n';
    var rows = pickedRows();
    var lastSec = null;
    rows.forEach(function (r) {
      if (r.section !== lastSec) {
        text += '■ ' + (SECTION_LABEL[r.section] || r.section) + '\n';
        lastSec = r.section;
      }
      text += '- ' + r.name + ' : ' + r.qty + r.unit + ' (' + won(r.sum) + '원)\n';
    });
    text += '-------------------------\n';
    text += '예상 합계: ' + won(sum) + '원\n\n';
    text += NOTE_TEXT + '\n';
    text += '문의: 010-5234-0525';
    return text;
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { alert(msg); }).catch(function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { document.execCommand('copy'); alert(msg); } catch (err) { alert('복사에 실패했습니다. 화면의 내용을 직접 선택해 주세요.'); }
      document.body.removeChild(ta);
    }
  }

  root.querySelector('#calcCopy').addEventListener('click', function () {
    var t = buildText();
    if (!t) { alert('수량을 먼저 올려 주세요.'); return; }
    copyText(t, '견적 내용을 복사했습니다. 문자나 카카오톡에 붙여넣으세요.');
  });

  root.querySelector('#calcShare').addEventListener('click', function () {
    var t = buildText();
    if (!t) { alert('수량을 먼저 올려 주세요.'); return; }
    if (navigator.share) {
      navigator.share({ title: '제주 JK 냉난방 ' + (MODE === 'move' ? '이전' : '신규') + ' 추가 설치비', text: t }).catch(function () {});
    } else {
      copyText(t, '공유 기능이 없어 복사했습니다. 문자나 카카오톡에 붙여넣으세요.');
    }
  });

  /* ------------------------------------------------ 상담 팝업에 넘길 요약 */
  window.JK_CALC_SUMMARY = function () {
    var rows = pickedRows().map(function (r) {
      return { k: r.name, v: r.qty + r.unit + ' · ' + won(r.sum) + '원' };
    });
    return { rows: rows, total: won(total()) + '원' };
  };

  /* ------------------------------------------------ init */
  renderModes();
  renderTabs();
  renderList();
  renderPicked();
  notify();
})();
