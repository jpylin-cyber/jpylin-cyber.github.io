/* ==========================================================================
   제주 JK 냉난방 — 1. 온라인 몰
   · 기기 종류(5종) → 평수 → 용도 → 에너지 → 주요 기능 순서로 고르면
     LG 휘센 / 삼성(무풍·유풍·상업용) / 캐리어(에어로·상업용) 모델을 비교합니다.
   · 모델명·가격은 LG 가정용 단가표, 삼성 단가표, 캐리어 공개 판매 사양 기준입니다.
   · 제품 라인업(무풍콤보·Q9000·무풍 클래식·오브제컬렉션 등)과 기능 표기는 2026-12-13에
     제조사 공식 페이지·유통 사양으로 확인한 값입니다. 브랜드 공통 이름은 '삼성'/'LG 휘센'이고,
     무풍 여부는 모델별 기능 칩과 라인업 이름으로 구분합니다.
   · 주거용(LG·삼성 단가표에 있는 모델)은 판매가 = 배관 포함 매입가 + 기본 설치비로 표시하고,
     단가표에 없는 모델은 '특가·재고 상담'으로 안내합니다.
   · 첫 화면은 '냉방 전용 · 저가순'입니다. 가격이 있는 모델을 싼 순서로 먼저 보여 주고,
     가격이 없는 모델은 카드 맨 뒤에 둡니다.
   ========================================================================== */

(function () {
  'use strict';

  var BRANDS = {
    lg: { name: 'LG 휘센', commercial: 'LG 휘센 상업용' },
    ss: { name: '삼성', commercial: '삼성 상업용' },
    cr: { name: '캐리어 에어로', commercial: '캐리어 상업용' }
  };

  /* FEAT 순서는 카드 칩 순서와 기능 필터의 기준입니다. 카드에는 m.f에 있는 기능만 나옵니다. */
  var FEAT = [
    { key: 'windfree', label: '무풍(간접바람)' },
    { key: 'soft', label: '간접바람(소프트바람)' },
    { key: 'uv', label: 'UV살균' },
    { key: 'dry', label: '자동건조·열교환기 세척' },
    { key: 'air', label: '공기청정' },
    { key: 'ai', label: 'AI 자동제어' },
    { key: 'smart', label: '스마트폰 제어' },
    { key: 'quiet', label: '저소음' }
  ];

  /* 기기별 평수 선택지 (v: 값, py: 매칭 기준 평형) */
  var DEVICES = {
    wall: {
      label: '벽걸이형',
      sizes: [
        { v: '6', py: 6 }, { v: '7', py: 7 }, { v: '9', py: 9 },
        { v: '11', py: 11 }, { v: '13', py: 13 }, { v: '16', py: 16 }
      ],
      tol: 1
    },
    stand: {
      label: '스탠드형',
      def: '16',
      sizes: [
        { v: '13', py: 13 }, { v: '15', py: 16 }, { v: '16', py: 16 },
        { v: '18', py: 18 }, { v: '20', py: 19 }, { v: '23', py: 23 }, { v: '25', py: 25 }
      ],
      tol: 2
    },
    multi: {
      label: '2in1 멀티형',
      sizes: [
        { v: '16+6', py: 18, label: '16+6평' }, { v: '18+6', py: 18, label: '18+6평' },
        { v: '20+6', py: 20, label: '20+6평' }, { v: '23+6', py: 23, label: '23+6평' }
      ],
      tol: 3
    },
    large: {
      label: '중대형 스탠드',
      sizes: [
        { v: '23', py: 23 }, { v: '25', py: 25 }, { v: '30', py: 30 },
        { v: '36', py: 36 }, { v: '40', py: 40 }, { v: '58', py: 58 }
      ],
      tol: 3
    },
    system: {
      label: '시스템에어컨',
      sizes: [
        { v: '6', py: 6 }, { v: '9', py: 9 }, { v: '13', py: 13 }, { v: '16', py: 16 },
        { v: '18', py: 18 }, { v: '23', py: 23 }, { v: '25', py: 25 }, { v: '30', py: 30 },
        { v: '36', py: 36 }, { v: '40', py: 40 }, { v: '40+', py: 40, label: '40평 이상' }
      ],
      tol: 5
    }
  };

  /* b: 브랜드, t: 기기, py: 평형, grade: 에너지등급, purpose: heat/cool
     f: 그 모델에 실제로 들어 있는 기능 키만 적습니다.
        근거는 「에어컨_모델별_스펙」 주요기능 열(2026-12-09 확인)과 제조사 단가표·카탈로그이며,
        사양에 없는 기능은 비워 둡니다. 카드에는 여기 적힌 기능만 표시됩니다.
        (예: 캐리어 벽걸이 DARB 계열은 자동건조·자기진단만 → 'dry'만, 시스템 4Way는 표시 기능 없음) */
  /* b: 브랜드, t: 기기, py: 평형, grade: 에너지등급, purpose: heat/cool
     ln: 제조사가 쓰는 실제 제품 라인업 이름, sub: 그 안의 구성·평형 메모 (카드에 'ln · sub'로 표시)
     f: 그 모델에 실제로 들어 있는 기능 키만 적습니다.
        근거 = LG전자 제품 페이지(lge.co.kr) 스펙 표, 삼성닷컴 제품명·사양, 다나와·노써치·에누리 사양
        (2026-12-13 확인). 사양에 없는 기능은 비워 둡니다. 카드에는 여기 적힌 기능만 표시됩니다.
        · windfree = 삼성 무풍(간접)냉방 탑재 모델만 (예: 무풍콤보 벽걸이, 무풍 클래식, 1Way·4Way 천장형)
        · soft     = LG 소프트바람(간접바람) 탑재 모델만
        · dry      = 자동건조와 열교환기 세척을 모두 갖춘 모델 (자동건조만 있는 모델은 표시하지 않음)
        · air      = 공기청정 필터·청정 기능이 있는 모델만
        · ai       = AI운전·AI바람·AI 쾌적 등 AI 자동제어가 사양에 있는 모델
        · smart    = ThinQ·SmartThings 등 스마트폰 앱 제어가 사양에 있는 모델
        · quiet    = 저소음(정음) 모드가 사양에 있는 모델
        (예: 기본형 AR06D1150HZ·보급형 SQ06EZ1WBS는 자동건조·세척이 없어 기능 칩이 없습니다) */
  var MODELS = [

    /* ---------------- LG 휘센 · 벽걸이 냉방 (LG전자 제품 페이지, 2026-12-13 확인) */
    { b: 'lg', t: 'wall', py: 6, code: 'SQ06EZ1WBS', ln: '휘센 벽걸이', sub: '보급형', cap: '2.3kW', grade: '5등급', purpose: 'cool', f: [] },
    { b: 'lg', t: 'wall', py: 6, code: 'SQ06GJ1WFS', ln: '휘센 벽걸이', cap: '2.3kW', grade: '1등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 7, code: 'SQ07GS9EES', ln: '휘센 AI 오브제컬렉션 듀얼쿨 벽걸이', cap: '2.8kW', grade: '1등급', purpose: 'cool', f: ['uv', 'soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 7, code: 'SQ07GJ3WES', ln: '휘센 벽걸이', cap: '2.8kW', grade: '1등급', purpose: 'cool', f: ['uv', 'soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 9, code: 'SQ09GJ1WAS', ln: '휘센 벽걸이', cap: '3.6kW', grade: '3등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 10, code: 'SQ10GJ1WAS', ln: '휘센 벽걸이', sub: '10평형', cap: '10평형', grade: '4등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 11, code: 'SQ11GK1WES', ln: '휘센 벽걸이', cap: '4.2kW', grade: '1등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 13, code: 'SQ13GK1WAS', ln: '휘센 벽걸이', cap: '5.2kW', grade: '2등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 16, code: 'SQ16GK1WAS', ln: '휘센 벽걸이', cap: '6.5kW', grade: '3등급', purpose: 'cool', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 7, code: 'SW07GJ1WAS', ln: '휘센 사계절 벽걸이', cap: '2.8kW', grade: '4등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 7, code: 'SW07GK1WES', ln: '휘센 사계절 벽걸이', cap: '2.8kW', grade: '1등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 9, code: 'SW09GK1WAS', ln: '휘센 사계절 벽걸이', cap: '3.6kW', grade: '3등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 11, code: 'SW11GK1WAS', ln: '휘센 사계절 벽걸이', cap: '4.2kW', grade: '2등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 9, code: 'SW09FS1EES', ln: '휘센 AI 오브제컬렉션 듀얼쿨 사계절 벽걸이', cap: '3.6kW', grade: '1등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },
    { b: 'lg', t: 'wall', py: 13, code: 'SW13GK1WAS', ln: '휘센 사계절 벽걸이', cap: '5.2kW', grade: '2등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'wall', py: 16, code: 'SW16FK1WBS', ln: '휘센 사계절 벽걸이', cap: '6.5kW', grade: '4등급', purpose: 'heat', f: ['soft', 'dry', 'ai', 'smart', 'quiet'] },

    /* ---------------- LG 휘센 · 스탠드 (휘센 AI 오브제컬렉션 / 오브제컬렉션 사계절) */
    { b: 'lg', t: 'stand', py: 18, code: 'FQ18GU2EA1', ln: '휘센 AI 오브제컬렉션 뷰II', sub: '공기청정', cap: '7.2kW', grade: '3등급', purpose: 'cool', f: ['air', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 18, code: 'FQ18GW1HN1', ln: '휘센 AI 오브제컬렉션 위너', cap: '7.2kW', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 18, code: 'FQ18GC1EA1', ln: '휘센 AI 오브제컬렉션 쿨', sub: '보급형', cap: '7.2kW', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 18, code: 'FQ18FV3EE1', ln: '휘센 AI 오브제컬렉션 뷰I', cap: '7.2kW', grade: '1등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 22, code: 'FQ22GV3EA1', ln: '휘센 AI 오브제컬렉션 뷰I', cap: '8.2kW', grade: '2등급', purpose: 'cool', f: ['uv', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 16, code: 'FW16FC1EA1', ln: '휘센 오브제컬렉션 쿨 사계절', sub: '냉난방', cap: '16평형', grade: '3등급', purpose: 'heat', f: ['dry', 'ai', 'smart'] },
    { b: 'lg', t: 'stand', py: 18, code: 'FW18EV3EA1', ln: '휘센 오브제컬렉션 뷰I 사계절', sub: '냉난방', cap: '18평형', grade: '3등급', purpose: 'heat', f: ['uv', 'dry', 'ai', 'smart'] },

    /* ---------------- LG 휘센 · 2in1 멀티 */
    { b: 'lg', t: 'multi', py: 18, code: 'FQ18GW1HN2', ln: '휘센 AI 오브제컬렉션 위너 2in1', sub: '스탠드+벽걸이 18+6', cap: '18+6평', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'lg', t: 'multi', py: 18, code: 'FQ18GU2EA2', ln: '휘센 AI 오브제컬렉션 뷰II 2in1', sub: '공기청정 18+6', cap: '18+6평', grade: '3등급', purpose: 'cool', f: ['air', 'dry', 'ai', 'smart'] },
    { b: 'lg', t: 'multi', py: 18, code: 'FQ18GU1EA2', ln: '휘센 AI 오브제컬렉션 뷰II 2in1', sub: '18+6', cap: '18+6평', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },

    /* ---------------- LG 휘센 · 시스템 4Way */
    { b: 'lg', t: 'system', py: 25, code: 'TW0902A2UR', ln: '휘센 4Way', cap: '9.0kW', grade: '1등급', purpose: 'heat', f: [] },
    { b: 'lg', t: 'system', py: 40, code: 'TW1452A9UR', ln: '휘센 4Way', cap: '14.5kW', grade: '1등급', purpose: 'heat', f: [] },

    /* ---------------- 삼성 · 벽걸이 냉방 (무풍콤보 / Q9000 = 유풍 / 기본형) */
    { b: 'ss', t: 'wall', py: 6, code: 'AR06D1150HZ', ln: '에어컨 벽걸이', sub: '유풍', cap: '2.3kW', grade: '5등급', purpose: 'cool', f: [] },
    { b: 'ss', t: 'wall', py: 7, code: 'AR60F07D12W', ln: '무풍콤보 벽걸이', cap: '2.8kW', grade: '2등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 9, code: 'AR60F09D11W', ln: '무풍콤보 벽걸이', cap: '3.6kW', grade: '1등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 11, code: 'AR60F11D11W', ln: '무풍콤보 벽걸이', cap: '4.2kW', grade: '1등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 13, code: 'AR60F13D12W', ln: '무풍콤보 벽걸이', cap: '5.2kW', grade: '2등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 15, code: 'AR60F15D12W', ln: '무풍콤보 벽걸이', sub: '16평형', cap: '6.5kW', grade: '2등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 10, code: 'AR50F10D13H', ln: '인버터 벽걸이', sub: '유풍', cap: '10평형', grade: '3등급', purpose: 'cool', f: ['smart'] },
    { b: 'ss', t: 'wall', py: 7, code: 'AR60F07C12W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '2.8kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 7, code: 'AR60F07C11W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '2.8kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 7, code: 'AR60F07C14W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '2.8kW', grade: '3등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 9, code: 'AR60F09C13W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '3.6kW', grade: '2등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 11, code: 'AR60F11C13W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '4.2kW', grade: '2등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 13, code: 'AR60F13C13W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '5.2kW', grade: '3등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'wall', py: 16, code: 'AR60F16C14W', ln: '무풍콤보 벽걸이', sub: '냉난방', cap: '6.5kW', grade: '3등급', purpose: 'heat', f: ['windfree', 'dry', 'ai', 'smart'] },

    /* ---------------- 삼성 · 스탠드 냉방 (냉난방기 고급형 / AI Q9000 = 유풍 / 무풍 클래식) */
    { b: 'ss', t: 'stand', py: 13, code: 'AP052BAPPBH2', ln: '스탠드 냉난방기', sub: '고급형', cap: '13평형', grade: '3등급', purpose: 'cool', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 16, code: 'AP060BAPPBH2', ln: '스탠드 냉난방기', sub: '고급형', cap: '16평형', grade: '4등급', purpose: 'cool', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 18, code: 'AP072BAPPBH2', ln: '스탠드 냉난방기', sub: '고급형', cap: '7.2kW', grade: '4등급', purpose: 'cool', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 23, code: 'AP083BAPPBH2', ln: '스탠드 냉난방기', sub: '고급형', cap: '8.3kW', grade: '4등급', purpose: 'cool', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 17, code: 'AF60F17D11W', ln: 'AI Q9000 스탠드', sub: '유풍', cap: '7.0kW', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 19, code: 'AF60F19D11W', ln: 'AI Q9000 스탠드', sub: '유풍', cap: '19평형', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 17, code: 'AF70F17D11W', ln: '비스포크 무풍 클래식', sub: '무풍', cap: '17평형', grade: '3등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 19, code: 'AF70F19D11W', ln: '비스포크 무풍 클래식', sub: '무풍', cap: '19평형', grade: '3등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 13, code: 'AP052CSPFBH1PP', ln: '중대형 스탠드 냉난방기', sub: '1등급', cap: '5.2kW', grade: '1등급', purpose: 'heat', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 15, code: 'AP060CSPFBH1PP', ln: '중대형 스탠드 냉난방기', sub: '1등급', cap: '6.0kW', grade: '1등급', purpose: 'heat', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 18, code: 'AP072CSPFBH1PP', ln: '중대형 스탠드 냉난방기', sub: '1등급', cap: '7.2kW', grade: '1등급', purpose: 'heat', f: ['ai', 'smart'] },
    { b: 'ss', t: 'stand', py: 23, code: 'AP083CSPFBH1PP', ln: '중대형 스탠드 냉난방기', sub: '1등급', cap: '8.3kW', grade: '1등급', purpose: 'heat', f: ['ai', 'smart'] },

    /* ---------------- 삼성 · 2in1 멀티 (스탠드+벽걸이) */
    { b: 'ss', t: 'multi', py: 18, code: 'AF60F17D11W + AR60F06D1AQ0', ln: 'AI Q9000 2in1', sub: '유풍 17+6', cap: '17+6평', grade: '3등급', purpose: 'cool', f: ['dry', 'ai', 'smart'] },
    { b: 'ss', t: 'multi', py: 18, code: 'AF70F17D11W + AR60F06D1AQ0', ln: '무풍 클래식 2in1', sub: '무풍 17+6', cap: '17+6평', grade: '3등급', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },
    { b: 'ss', t: 'multi', py: 18, code: 'AP072BAPPBH2 + AR60F07D12W', ln: '스탠드+무풍 벽걸이 조합', sub: '18+7평', cap: '18+7평', grade: '—', purpose: 'cool', f: ['windfree', 'dry', 'ai', 'smart'] },

    /* ---------------- 삼성 · 시스템 천장형 (1Way 무풍 / 4Way 무풍) */
    { b: 'ss', t: 'system', py: 6, code: 'AC023CS1DBC1SY', ln: '천장형 시스템', sub: '1Way', cap: '2.3kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'ai', 'smart'] },
    { b: 'ss', t: 'system', py: 13, code: 'AC052CS1DBC1SY', ln: '천장형 시스템', sub: '1Way', cap: '5.2kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'ai', 'smart'] },
    { b: 'ss', t: 'system', py: 15, code: 'AC060CS1DBC1SY', ln: '천장형 시스템', sub: '1Way', cap: '6.0kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'ai', 'smart'] },
    { b: 'ss', t: 'system', py: 18, code: 'AC072CS1DBC1SY', ln: '천장형 시스템', sub: '1Way', cap: '7.2kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'ai', 'smart'] },
    { b: 'ss', t: 'system', py: 40, code: 'AC145CS4FHH2SY', ln: '천장형 시스템', sub: '4Way 5마력', cap: '14.5kW', grade: '1등급', purpose: 'heat', f: ['windfree', 'smart'] },

    /* ---------------- 캐리어 에어로 · 벽걸이 냉방 */
    { b: 'cr', t: 'wall', py: 6, code: 'DARB-0061GAWSD', cap: '2.3kW', grade: '1등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'wall', py: 6, code: 'AARB-0062GDWSD', cap: '2.3kW', grade: '5등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'wall', py: 8, code: 'DARB-0081GAWSD', cap: '3.2kW', grade: '1등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'wall', py: 10, code: 'DARB-0101GAWSD', cap: '4.0kW', grade: '1등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'wall', py: 16, code: 'DARB-0162GDWSD', cap: '6.5kW', grade: '4등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'wall', py: 7, code: 'CSV-Q071ET', sub: '냉난방', cap: '2.3kW', grade: '—', purpose: 'heat', f: [] },

    /* ---------------- 캐리어 에어로 · 스탠드 */
    { b: 'cr', t: 'stand', py: 16, code: 'EASB-0161RHAMD', cap: '6.5kW', grade: '1등급', purpose: 'cool', f: ['dry', 'smart'] },
    { b: 'cr', t: 'stand', py: 18, code: 'EASB-0181RAAMD', cap: '7.2kW', grade: '—', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'stand', py: 18, code: 'EASB-0183XAWMD', cap: '7.2kW', grade: '3등급', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'stand', py: 23, code: 'EASB-0231RAAMD', cap: '8.3kW', grade: '—', purpose: 'cool', f: ['dry'] },
    { b: 'cr', t: 'stand', py: 16, code: 'RSQC161AAWWSD', sub: '냉난방', cap: '16평형', grade: '—', purpose: 'heat', f: ['dry'] },

    /* ---------------- 캐리어 · 시스템 */
    { b: 'cr', t: 'system', py: 9, code: 'DACP-0091GAWSD', sub: '1Way', cap: '9평형', grade: '5등급', purpose: 'heat', f: [] },
    { b: 'cr', t: 'system', py: 36, code: 'CTV-Q1303FX', sub: '4Way', cap: '13.0kW', grade: '1등급', purpose: 'heat', f: [] },
    { b: 'cr', t: 'system', py: 40, code: 'CTV-Q1453FX', sub: '4Way', cap: '14.5kW', grade: '1등급', purpose: 'heat', f: [] },
    { b: 'cr', t: 'system', py: 40, code: 'DATQ-1451GAWSX', sub: '4Way', cap: '14.5kW', grade: '5등급', purpose: 'heat', f: [] },

    /* ---------------- 중대형 스탠드 (상업용) */
    { b: 'ss', t: 'large', py: 23, code: 'AP083BAPPHH2', ln: '상업용 스탠딩 에어컨', cap: '8.3kW', grade: '—', purpose: 'cool', f: [] },
    { b: 'ss', t: 'large', py: 40, code: 'AP145BAPPHH2', ln: '상업용 스탠딩 에어컨', cap: '14.5kW', grade: '—', purpose: 'cool', f: [] },
    { b: 'cr', t: 'large', py: 23, code: 'EASB-0231RAAMD', sub: '상업용 스탠드', cap: '8.3kW', grade: '—', purpose: 'cool', f: ['dry'] },
  ];

  /* ==========================================================================
     판매가 = 배관 포함 매입가(mat) + 기본 설치비(fee)
     · mat: 배관·자재까지 포함한 매입가(VAT 포함)
       - LG  : 「LG 26.12. 가정용 단가표」 판매 가격 > 자재 포함
       - 삼성: 「훼밀리단가표 26.10.20」 판매가(VAT포함) + 배관 자재비(MAT_ADD)
     · fee: 기본 설치비 (대표님 기준)
       벽걸이 9평 이하 120,000 / 11평 이상 150,000
       스탠드 기본 150,000 / 배관 6+15 180,000
       2in1 기본 250,000 / 스탠드 배관 6+15 280,000
     · 두 단가표에 없는 모델(중대형·시스템·캐리어·일부 보급/구형)은 가격 없이 상담 안내
     · 6평 벽걸이 냉방 최저가 2종(삼성 AR06D1150HZ 550,000 / LG SQ06EZ1WBS 580,000)은
       단가표 계산가에 대표님이 정한 최저 판매가를 반영한 금액입니다.
     ========================================================================== */
  var FEE = {
    wallSmall: 120000, wallLarge: 150000,
    stand: 150000, stand15: 180000,
    multi: 250000, multi15: 280000
  };

  /* 삼성 단가표는 자재 제외가 → LG 단가표의 (자재 포함 − 자재 제외) 차액으로 배관 규격별 자재비를 잡음
     6/9 5m 38,500~41,800 → 40,000 · 6/12 5m 52,850~56,000 → 54,000
     6/15 5m 69,300 → 69,000 · 9/15 5m 75,500 → 76,000
     스탠드 8m는 6/12 8m 차액 120,000~129,000 → 129,000 (5m 대비 +75,000으로 6/15·9/15 8m 산출) */
  var MAT_ADD = {
    '6/9 5m': 40000, '6/12 5m': 54000, '6/15 5m': 69000, '9/15 5m': 76000,
    '6/12 8m': 129000, '6/15 8m': 144000, '9/15 8m': 150000,
    /* 2in1은 실외기 1대에 스탠드·벽걸이를 연결하므로 LG 2in1(FQ18GW1HN2 등)
       자재 포함−제외 차액 184,000~197,800원 중 낮은 값인 184,000원을 적용 */
    '2in1': 184000
  };

  /* '브랜드|모델명' → { mat: 배관 포함 매입가, fee: 기본 설치비, pipe: 배관 규격·기본 길이 }
     가격을 바꿀 때는 해당 모델의 숫자만 고치면 됩니다. */
  var PRICES = {
    /* LG 휘센 · 벽걸이 */
    /* 6평 최저가 58만 원(대표님 지정): 단가표 매입가 435,000 + 25,000 = 460,000 → 580,000 */
    'lg|SQ06EZ1WBS': { mat: 460000, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SQ09GJ1WAS': { mat: 805100, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SQ11GK1WES': { mat: 1070800, fee: FEE.wallLarge, pipe: '6/12 5m' },
    'lg|SQ13GK1WAS': { mat: 1124700, fee: FEE.wallLarge, pipe: '6/15 5m' },
    'lg|SQ16GK1WAS': { mat: 1279900, fee: FEE.wallLarge, pipe: '6/15 5m' },
    'lg|SQ06GJ1WFS': { mat: 766300, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SQ07GS9EES': { mat: 1196500, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SQ07GJ3WES': { mat: 908500, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SQ09GK1WES': { mat: 1028400, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SW07GJ1WAS': { mat: 1013100, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SW09GK1WAS': { mat: 1126300, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SW13GK1WAS': { mat: 1310900, fee: FEE.wallLarge, pipe: '6/12 5m' },
    'lg|SW16FK1WBS': { mat: 1544000, fee: FEE.wallLarge, pipe: '9/15 5m' },
    'lg|SW07GK1WES': { mat: 1433400, fee: FEE.wallSmall, pipe: '6/12 5m' },
    'lg|SW09FS1EES': { mat: 1553400, fee: FEE.wallSmall, pipe: '6/12 5m' },
    'lg|SQ10GJ1WAS': { mat: 805100, fee: FEE.wallSmall, pipe: '6/9 5m' },
    'lg|SW11GK1WAS': { mat: 1231200, fee: FEE.wallLarge, pipe: '6/12 5m' },
    /* LG 휘센 · 스탠드 */
    'lg|FQ18GU2EA1': { mat: 2004200, fee: FEE.stand, pipe: '6/12 8m' },
    'lg|FQ18GU1EA1': { mat: 1875200, fee: FEE.stand, pipe: '6/12 8m' },
    'lg|FQ18GW1HN1': { mat: 1464400, fee: FEE.stand, pipe: '6/12 8m' },
    'lg|FW16FC1EA1': { mat: 2214000, fee: FEE.stand, pipe: '6/12 8m' },
    'lg|FW18EV3EA1': { mat: 2816000, fee: FEE.stand, pipe: '6/12 8m' },
    /* LG 휘센 · 2in1 */
    'lg|FQ18GW1HN2': { mat: 1744400, fee: FEE.multi, pipe: '6/12 8m' },
    'lg|FQ18GU2EA2': { mat: 2305200, fee: FEE.multi, pipe: '6/9 7m' },
    'lg|FQ18GU1EA2': { mat: 2176200, fee: FEE.multi, pipe: '6/9 7m' },
    /* 삼성 · 벽걸이 */
    /* 6평 최저가 55만 원(대표님 지정): 단가표 판매가 370,000 + 20,000 + 배관 자재 40,000 = 430,000 → 550,000 */
    'ss|AR06D1150HZ': { mat: 390000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F07D12W': { mat: 590000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F09D11W': { mat: 760000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F11D11W': { mat: 780000 + MAT_ADD['6/12 5m'], fee: FEE.wallLarge, pipe: '6/12 5m' },
    'ss|AR60F13D12W': { mat: 900000 + MAT_ADD['6/12 5m'], fee: FEE.wallLarge, pipe: '6/12 5m' },
    'ss|AR60F15D12W': { mat: 960000 + MAT_ADD['6/15 5m'], fee: FEE.wallLarge, pipe: '6/15 5m' },
    'ss|AR60F07C12W': { mat: 840000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F07C14W': { mat: 800000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F09C13W': { mat: 920000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F13C13W': { mat: 1080000 + MAT_ADD['6/12 5m'], fee: FEE.wallLarge, pipe: '6/12 5m' },
    'ss|AR60F16C14W': { mat: 1250000 + MAT_ADD['6/12 5m'], fee: FEE.wallLarge, pipe: '6/12 5m' },
    'ss|AR50F10D13H': { mat: 520000 + MAT_ADD['6/9 5m'], fee: FEE.wallSmall, pipe: '6/9 5m' },
    'ss|AR60F07C11W': { mat: 1150000 + MAT_ADD['6/12 5m'], fee: FEE.wallSmall, pipe: '6/12 5m' },
    'ss|AR60F11C13W': { mat: 1020000 + MAT_ADD['6/12 5m'], fee: FEE.wallLarge, pipe: '6/12 5m' },
    /* 삼성 · 스탠드 냉방 */
    'ss|AP052BAPPBH2': { mat: 1190000 + MAT_ADD['6/12 8m'], fee: FEE.stand, pipe: '6/12 8m' },
    'ss|AP060BAPPBH2': { mat: 1200000 + MAT_ADD['6/12 8m'], fee: FEE.stand, pipe: '6/12 8m' },
    'ss|AP072BAPPBH2': { mat: 1300000 + MAT_ADD['6/15 8m'], fee: FEE.stand15, pipe: '6/15 8m' },
    'ss|AP083BAPPBH2': { mat: 1360000 + MAT_ADD['9/15 8m'], fee: FEE.stand, pipe: '9/15 8m' },
    'ss|AF60F17D11W': { mat: 1130000 + MAT_ADD['6/12 8m'], fee: FEE.stand, pipe: '6/12 8m' },
    'ss|AF60F19D11W': { mat: 1270000 + MAT_ADD['6/15 8m'], fee: FEE.stand15, pipe: '6/15 8m' },
    'ss|AF70F17D11W': { mat: 1440000 + MAT_ADD['6/12 8m'], fee: FEE.stand, pipe: '6/12 8m' },
    'ss|AF70F19D11W': { mat: 1610000 + MAT_ADD['6/15 8m'], fee: FEE.stand15, pipe: '6/15 8m' },
    /* 삼성 · 스탠드 냉난방 1등급 세트 (판매가 + 배관 자재미) */
    'ss|AP052CSPFBH1PP': { mat: 2100000 + MAT_ADD['9/15 8m'], fee: FEE.stand, pipe: '9/15 8m' },
    'ss|AP060CSPFBH1PP': { mat: 2380000 + MAT_ADD['9/15 8m'], fee: FEE.stand, pipe: '9/15 8m' },
    'ss|AP072CSPFBH1PP': { mat: 2530000 + MAT_ADD['9/15 8m'], fee: FEE.stand, pipe: '9/15 8m' },
    'ss|AP083CSPFBH1PP': { mat: 2650000 + MAT_ADD['9/15 8m'], fee: FEE.stand, pipe: '9/15 8m' },
    /* 삼성 · 2in1 (스탠드 단독가 + 벽걸이 추가가 + 2in1 배관 자재미) */
    'ss|AF60F17D11W + AR60F06D1AQ0': { mat: 1130000 + 200000 + MAT_ADD['2in1'], fee: FEE.multi, pipe: '6/12 8m' },
    'ss|AF70F17D11W + AR60F06D1AQ0': { mat: 1440000 + 200000 + MAT_ADD['2in1'], fee: FEE.multi, pipe: '6/12 8m' }
  };


  /* 카드 썸네일: assets/products/manifest.json(2026-12-13 수집) 기준 '브랜드|모델명' → 이미지 경로
     같은 외관 계열 대표 이미지를 쓰는 모델은 manifest의 series 값을 그대로 따릅니다. */
  var SHOTS = {
    'lg|SQ06EZ1WBS': 'assets/products/SQ06EZ1WBS.jpg',
    'lg|SQ06GJ1WFS': 'assets/products/SQ06GJ1WFS.jpg',
    'lg|SQ07GS9EES': 'assets/products/SQ07GS9EES.jpg',
    'lg|SQ07GJ3WES': 'assets/products/SQ07GJ3WES.jpg',
    'lg|SQ09GJ1WAS': 'assets/products/SQ09GJ1WAS.jpg',
    'lg|SQ10GJ1WAS': 'assets/products/SQ10GJ1WAS.jpg',
    'lg|SQ11GK1WES': 'assets/products/SQ11GK1WES.jpg',
    'lg|SQ13GK1WAS': 'assets/products/SQ13GK1WAS.jpg',
    'lg|SQ16GK1WAS': 'assets/products/SQ16GK1WAS.jpg',
    'lg|SW07GJ1WAS': 'assets/products/SW07GJ1WAS.jpg',
    'lg|SW07GK1WES': 'assets/products/SW07GK1WES.jpg',
    'lg|SW09GK1WAS': 'assets/products/SW09GK1WAS.jpg',
    'lg|SW11GK1WAS': 'assets/products/SW11GK1WAS.jpg',
    'lg|SW09FS1EES': 'assets/products/SW09FS1EES.jpg',
    'lg|SW13GK1WAS': 'assets/products/SW13GK1WAS.jpg',
    'lg|SW16FK1WBS': 'assets/products/SW16FK1WBS.jpg',
    'lg|FQ18GU2EA1': 'assets/products/FQ18GU2EA1.jpg',
    'lg|FQ18GW1HN1': 'assets/products/FQ18GW1HN1.jpg',
    'lg|FQ18GC1EA1': 'assets/products/FQ18GC1EA1.jpg',
    'lg|FQ18FV3EE1': 'assets/products/FQ18FV3EE1.jpg',
    'lg|FQ22GV3EA1': 'assets/products/FQ22GV3EA1.jpg',
    'lg|FW16FC1EA1': 'assets/products/FW16FC1EA1.jpg',
    'lg|FW18EV3EA1': 'assets/products/FW18EV3EA1.jpg',
    'lg|FQ18GW1HN2': 'assets/products/FQ18GW1HN2.jpg',
    'lg|FQ18GU2EA2': 'assets/products/FQ18GU2EA2.jpg',
    'lg|FQ18GU1EA2': 'assets/products/FQ18GU1EA2.jpg',
    'lg|TW0902A2UR': 'assets/products/TW0902A2UR.jpg',
    'lg|TW1452A9UR': 'assets/products/TW1452A9UR.jpg',
    'ss|AR06D1150HZ': 'assets/products/AR06D1150HZ.jpg',
    'ss|AR60F07D12W': 'assets/products/AR60F07D12W.jpg',
    'ss|AR60F09D11W': 'assets/products/AR60F09D11W.jpg',
    'ss|AR60F11D11W': 'assets/products/AR60F11D11W.jpg',
    'ss|AR60F13D12W': 'assets/products/AR60F13D12W.jpg',
    'ss|AR60F15D12W': 'assets/products/AR60F15D12W.jpg',
    'ss|AR50F10D13H': 'assets/products/AR50F10D13H.jpg',
    'ss|AR60F07C12W': 'assets/products/AR60F07C12W.jpg',
    'ss|AR60F07C11W': 'assets/products/AR60F07C11W.jpg',
    'ss|AR60F07C14W': 'assets/products/AR60F07C14W.jpg',
    'ss|AR60F09C13W': 'assets/products/AR60F09C13W.jpg',
    'ss|AR60F11C13W': 'assets/products/AR60F11C13W.jpg',
    'ss|AR60F13C13W': 'assets/products/AR60F13C13W.jpg',
    'ss|AR60F16C14W': 'assets/products/AR60F16C14W.jpg',
    'ss|AP052BAPPBH2': 'assets/products/AP052BAPPBH2.jpg',
    'ss|AP060BAPPBH2': 'assets/products/AP060BAPPBH2.jpg',
    'ss|AP072BAPPBH2': 'assets/products/AP072BAPPBH2.jpg',
    'ss|AP083BAPPBH2': 'assets/products/AP083BAPPBH2.jpg',
    'ss|AF60F17D11W': 'assets/products/AF60F17D11W.jpg',
    'ss|AF60F19D11W': 'assets/products/AF60F19D11W.jpg',
    'ss|AF70F17D11W': 'assets/products/AF70F17D11W.jpg',
    'ss|AF70F19D11W': 'assets/products/AF70F19D11W.jpg',
    'ss|AP052CSPFBH1PP': 'assets/products/AP052CSPFBH1PP.jpg',
    'ss|AP060CSPFBH1PP': 'assets/products/AP060CSPFBH1PP.jpg',
    'ss|AP072CSPFBH1PP': 'assets/products/AP072CSPFBH1PP.jpg',
    'ss|AP083CSPFBH1PP': 'assets/products/AP083CSPFBH1PP.jpg',
    'ss|AF60F17D11W + AR60F06D1AQ0': 'assets/products/AF60F17D11W-AR60F06D1AQ0.jpg',
    'ss|AF70F17D11W + AR60F06D1AQ0': 'assets/products/AF70F17D11W-AR60F06D1AQ0.jpg',
    'ss|AP072BAPPBH2 + AR60F07D12W': 'assets/products/AP072BAPPBH2-AR60F07D12W.jpg',
    'ss|AC023CS1DBC1SY': 'assets/products/AC023CS1DBC1SY.jpg',
    'ss|AC052CS1DBC1SY': 'assets/products/AC052CS1DBC1SY.jpg',
    'ss|AC060CS1DBC1SY': 'assets/products/AC060CS1DBC1SY.jpg',
    'ss|AC072CS1DBC1SY': 'assets/products/AC072CS1DBC1SY.jpg',
    'ss|AC145CS4FHH2SY': 'assets/products/AC145CS4FHH2SY.jpg',
    'cr|DARB-0061GAWSD': 'assets/products/DARB-0061GAWSD.jpg',
    'cr|AARB-0062GDWSD': 'assets/products/AARB-0062GDWSD.jpg',
    'cr|DARB-0081GAWSD': 'assets/products/DARB-0081GAWSD.jpg',
    'cr|DARB-0101GAWSD': 'assets/products/DARB-0101GAWSD.jpg',
    'cr|DARB-0162GDWSD': 'assets/products/DARB-0162GDWSD.jpg',
    'cr|CSV-Q071ET': 'assets/products/CSV-Q071ET.jpg',
    'cr|EASB-0161RHAMD': 'assets/products/EASB-0161RHAMD.jpg',
    'cr|EASB-0181RAAMD': 'assets/products/EASB-0181RAAMD.jpg',
    'cr|EASB-0183XAWMD': 'assets/products/EASB-0183XAWMD.jpg',
    'cr|EASB-0231RAAMD': 'assets/products/EASB-0231RAAMD.jpg',
    'cr|RSQC161AAWWSD': 'assets/products/RSQC161AAWWSD.jpg',
    'cr|DACP-0091GAWSD': 'assets/products/DACP-0091GAWSD.jpg',
    'cr|CTV-Q1303FX': 'assets/products/CTV-Q1303FX.jpg',
    'cr|CTV-Q1453FX': 'assets/products/CTV-Q1453FX.jpg',
    'cr|DATQ-1451GAWSX': 'assets/products/DATQ-1451GAWSX.jpg',
    'ss|AP083BAPPHH2': 'assets/products/AP083BAPPHH2.jpg',
    'ss|AP145BAPPHH2': 'assets/products/AP145BAPPHH2.jpg',
  };

  var GRADE_RANK = { '1등급': 1, '2등급': 2, '3등급': 3, '4등급': 4, '5등급': 5, '—': 6 };

  var state = { device: 'wall', size: '6', purpose: 'cool', energy: 'value', feats: [], focus: null };

  var cmp = document.getElementById('cmp');
  var condText = document.getElementById('condText');
  var sizeChips = document.getElementById('sizeChips');
  var sizeHint = document.getElementById('sizeHint');
  var resetBtn = document.getElementById('resetBtn');
  if (!cmp) return;

  function dev() { return DEVICES[state.device]; }
  function won(n) { return Number(n || 0).toLocaleString('ko-KR'); }

  /* 배관 포함 매입가 + 기본 설치비 = 표시 판매가 */
  function priceOf(m) { return (m && PRICES[m.b + '|' + m.code]) || null; }
  function priceText(m) {
    var p = priceOf(m);
    return p ? won(p.mat + p.fee) + '원' : '';
  }

  function sizeLabel() {
    var hit = dev().sizes.filter(function (s) { return s.v === state.size; })[0];
    if (!hit) return state.size + '평';
    return hit.label || hit.v + '평';
  }

  function sizeTarget() {
    var hit = dev().sizes.filter(function (s) { return s.v === state.size; })[0];
    return hit ? hit.py : 0;
  }

  function isCommercial() { return state.device === 'large' || state.device === 'system'; }

  function sizeMatch(m) {
    var target = sizeTarget();
    if (state.size === '40+') return m.py >= 40;
    return Math.abs(m.py - target) <= dev().tol;
  }

  function featHits(m) {
    var hit = 0;
    state.feats.forEach(function (f) { if (m.f.indexOf(f) > -1) hit += 1; });
    return hit;
  }

  /* 같은 조건 모델을 기능 적합도 → 판매가(저가순) → 에너지등급 → 평형 순으로 정렬
     판매가가 없는 '특가·재고 상담' 모델은 항상 뒤로 보냅니다. */
  function totalOf(m) { var p = priceOf(m); return p ? p.mat + p.fee : null; }

  function rank(list) {
    return list.slice().sort(function (a, b) {
      var ha = featHits(a), hb = featHits(b);
      if (hb !== ha) return hb - ha;
      var va = totalOf(a), vb = totalOf(b);
      if (va === null && vb !== null) return 1;
      if (vb === null && va !== null) return -1;
      if (va !== null && vb !== null && va !== vb) return va - vb;
      var ga = GRADE_RANK[a.grade] || 6, gb = GRADE_RANK[b.grade] || 6;
      if (ga !== gb) return ga - gb;
      return Math.abs(a.py - sizeTarget()) - Math.abs(b.py - sizeTarget());
    });
  }

  /* 카드 순서: 판매가 낮은 순 → 가격 없는 카드 → LG·삼성·캐리어 순 */
  function orderedBrands() {
    var order = ['lg', 'ss', 'cr'];
    return order.map(function (k) { return { k: k, c: candidates(k) }; }).sort(function (x, y) {
      var vx = x.c.list.length ? totalOf(x.c.list[0]) : null;
      var vy = y.c.list.length ? totalOf(y.c.list[0]) : null;
      if (vx === null && vy !== null) return 1;
      if (vy === null && vx !== null) return -1;
      if (vx !== null && vy !== null && vx !== vy) return vx - vy;
      return order.indexOf(x.k) - order.indexOf(y.k);
    });
  }

  function poolFor(brand) {
    return MODELS.filter(function (m) {
      return m.b === brand && m.t === state.device && m.purpose === state.purpose;
    });
  }

  function candidates(brand) {
    var pool = poolFor(brand).filter(sizeMatch);
    if (!pool.length) return { list: [], energyMiss: false };
    var energyMiss = false;
    if (state.energy === 'grade1') {
      var g1 = pool.filter(function (m) { return m.grade === '1등급'; });
      if (g1.length) pool = g1; else energyMiss = true;
    } else {
      var val = pool.filter(function (m) { return m.grade !== '1등급'; });
      if (val.length) pool = val;
    }
    return { list: rank(pool), energyMiss: energyMiss };
  }

  /* 카드에는 그 모델(m.f)에 실제로 들어 있는 기능만 그립니다.
     없는 기능은 회색 칩으로도 남기지 않습니다 — 고객이 '이 모델 기능'으로 오해하기 때문입니다.
     m.f가 비어 있으면 칩 영역 자체를 그리지 않습니다(빈 여백도 남기지 않음). */
  function lineupOf(m) {
    return [m.ln, m.sub].filter(Boolean).join(' · ');
  }

  /* 카드 썸네일 (제품 사진). 이미지가 없는 모델은 사진 영역을 그리지 않습니다. */
  function shotOf(m) {
    var file = SHOTS[m.b + '|' + m.code];
    if (!file) return '';
    return '<div class="pcard__shot"><img src="' + file + '" alt="' + BRANDS[m.b].name + ' ' + m.code
      + ' 제품 사진" loading="lazy" decoding="async" width="176" height="176"></div>';
  }

  function featChips(m) {
    return FEAT.filter(function (f) { return m.f.indexOf(f.key) > -1; })
      .map(function (f) {
        var req = state.feats.indexOf(f.key) > -1;
        return '<span class="feat' + (req ? ' feat--req' : '') + '">' + f.label + '</span>';
      }).join('');
  }

  function brandCard(brand, c) {
    c = c || candidates(brand);
    var brandName = isCommercial() ? BRANDS[brand].commercial : BRANDS[brand].name;

    if (!c.list.length) {
      return '<article class="pcard pcard--none">'
        + '<div class="pcard__brand"><strong>' + brandName + '</strong><span class="pcard__badge">재고 상담</span></div>'
        + '<p class="pcard__none"><strong>' + sizeLabel() + ' · ' + (state.purpose === 'heat' ? '냉난방 겸용' : '냉방 전용') + '</strong><br>'
        + '이 조건의 모델은 재고 상담으로 안내드립니다. 기기·평수에 맞는 모델을 확인해 견적드립니다.</p>'
        + '<button type="button" class="btn btn--line btn--sm btn--block" data-inquiry>특가·재고 상담</button>'
        + '</article>';
    }

    var best = c.list[0];
    var alts = c.list.slice(1, 3).map(function (m) { return m.code; });
    var hit = featHits(best);
    var badge = state.feats.length
      ? '<span class="pcard__badge' + (hit === state.feats.length ? ' pcard__badge--hit' : '') + '">요청 기능 ' + hit + '/' + state.feats.length + '</span>'
      : '<span class="pcard__badge">추천</span>';

    var specs = '<span>' + best.cap + '</span><span>' + (best.grade === '—' ? '등급 미표기' : best.grade) + '</span>';
    if (c.energyMiss && state.energy === 'grade1') specs += '<span>1등급은 상담</span>';

    var chips = featChips(best);
    var pr = priceOf(best);
    var priceHtml = pr
      ? '<p class="pcard__price pcard__price--won">' + won(pr.mat + pr.fee) + '원<small>기본 설치비 포함 · 배관 ' + pr.pipe + ' 기준</small></p>'
      : '<p class="pcard__price">특가 · 재고 상담<small>설치 포함 맞춤 견적</small></p>';

    var lineup = lineupOf(best);

    return '<article class="pcard">'
      + '<div class="pcard__brand"><strong>' + brandName + '</strong>' + badge + '</div>'
      + '<div class="pcard__head">'
      + '<div class="pcard__code">' + best.code + (lineup ? '<small>' + lineup + '</small>' : '') + '</div>'
      + shotOf(best)
      + '</div>'
      + '<div class="pcard__specs">' + specs + '</div>'
      + (chips ? '<div class="feats">' + chips + '</div>' : '')
      + priceHtml
      + (alts.length ? '<p class="pcard__alt">같은 조건 다른 모델: ' + alts.join(' · ') + '</p>' : '')
      + '<button type="button" class="btn btn--navy btn--sm btn--block" data-inquiry data-model="' + brand + '|' + best.code + '">이 모델 상담</button>'
      + '</article>';
  }

  /* ------------------------------------------------ 평수 칩 (기기별) */
  function renderSizes() {
    var d = dev();
    sizeChips.innerHTML = d.sizes.map(function (s) {
      var label = s.label || s.v + '평';
      return '<button type="button" class="chip" data-size="' + s.v + '" aria-pressed="' + (s.v === state.size ? 'true' : 'false') + '">' + label + '</button>';
    }).join('');
    if (sizeHint) {
      sizeHint.textContent = state.device === 'multi'
        ? '거실 평수 + 방 6평 기준입니다'
        : (state.device === 'system' ? '실내기 한 대 기준 냉방면적입니다' : '실 사용 면적 기준입니다');
    }
  }

  function syncChips() {
    document.querySelectorAll('.devtype').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-device') === state.device ? 'true' : 'false');
    });
    Array.prototype.forEach.call(sizeChips.querySelectorAll('.chip'), function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-size') === state.size ? 'true' : 'false');
    });
    var pg = document.querySelector('[data-group="purpose"]');
    if (pg) Array.prototype.forEach.call(pg.querySelectorAll('.chip'), function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-val') === state.purpose ? 'true' : 'false');
    });
    var eg = document.querySelector('[data-group="energy"]');
    if (eg) Array.prototype.forEach.call(eg.querySelectorAll('.chip'), function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-val') === state.energy ? 'true' : 'false');
    });
    var fg = document.querySelector('[data-group="feat"]');
    if (fg) Array.prototype.forEach.call(fg.querySelectorAll('.chip'), function (c) {
      c.setAttribute('aria-pressed', state.feats.indexOf(c.getAttribute('data-val')) > -1 ? 'true' : 'false');
    });
  }

  function render() {
    var featsLabel = state.feats.map(function (k) {
      var f = FEAT.filter(function (x) { return x.key === k; })[0];
      return f ? f.label : k;
    });
    condText.textContent = dev().label + ' · ' + sizeLabel() + ' · '
      + (state.purpose === 'heat' ? '냉난방 겸용' : '냉방 전용') + ' · '
      + (state.energy === 'grade1' ? '1등급' : '가성비(일반)')
      + (featsLabel.length ? ' · ' + featsLabel.join(', ') + ' · 기능 우선 · 저가순' : ' · 저가순');

    var html = orderedBrands().map(function (x) { return brandCard(x.k, x.c); }).join('');

    if (state.device === 'system' && state.purpose === 'cool') {
      html = '<article class="pcard pcard--none" style="grid-column:1/-1">'
        + '<div class="pcard__brand"><strong>시스템에어컨</strong></div>'
        + '<p class="pcard__none"><strong>시스템에어컨은 냉난방 겸용으로 안내드립니다.</strong><br>용도를 냉난방 겸용으로 바꾸시면 3사 모델을 비교해 드립니다.</p>'
        + '<button type="button" class="btn btn--line btn--sm btn--block" data-inquiry>시스템 상담</button></article>';
    } else if (state.device === 'multi' && state.purpose === 'heat' && state.size !== '18+6') {
      html = '<article class="pcard pcard--none" style="grid-column:1/-1">'
        + '<div class="pcard__brand"><strong>2in1 멀티형</strong></div>'
        + '<p class="pcard__none"><strong>2in1 멀티형은 18+6평 구성으로 안내드립니다.</strong><br>실외기 1대에 스탠드와 벽걸이를 연결하는 방식이라, 구성별 재고와 견적을 상담으로 맞춰 드립니다.</p>'
        + '<button type="button" class="btn btn--line btn--sm btn--block" data-inquiry>구성 상담</button></article>';
    }

    cmp.innerHTML = html;
  }

  /* ------------------------------------------------ events */
  document.querySelectorAll('.devtype').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.device = btn.getAttribute('data-device');
      state.size = DEVICES[state.device].def || DEVICES[state.device].sizes[0].v;
      state.focus = null;
      renderSizes();
      syncChips();
      render();
    });
  });

  sizeChips.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip[data-size]');
    if (!chip) return;
    state.size = chip.getAttribute('data-size');
    state.focus = null;
    syncChips();
    render();
  });

  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip[data-val]');
    if (!chip) return;
    var group = chip.closest('[data-group]');
    if (!group) return;
    var g = group.getAttribute('data-group');
    var val = chip.getAttribute('data-val');
    if (g === 'purpose') state.purpose = val;
    else if (g === 'energy') state.energy = val;
    else if (g === 'feat') {
      var i = state.feats.indexOf(val);
      if (i > -1) state.feats.splice(i, 1);
      else state.feats.push(val);
    } else {
      return;
    }
    state.focus = null;
    syncChips();
    render();
  });

  cmp && document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-model]');
    if (!btn) return;
    var parts = btn.getAttribute('data-model').split('|');
    state.focus = { brand: parts[0], code: parts[1] };
  }, true);

  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = { device: 'wall', size: '6', purpose: 'cool', energy: 'value', feats: [], focus: null };
    renderSizes();
    syncChips();
    render();
  });

  /* ------------------------------------------------ 상담 팝업에 넘길 요약 */
  function currentRecos() {
    var out = {};
    ['lg', 'ss', 'cr'].forEach(function (k) {
      var c = candidates(k);
      if (c.list.length) out[k] = c.list[0];
    });
    return out;
  }

  window.JK_SUMMARY = function () {
    var featsLabel = state.feats.map(function (k) {
      var f = FEAT.filter(function (x) { return x.key === k; })[0];
      return f ? f.label : k;
    });
    var rows = [
      { k: '기기 종류', v: dev().label },
      { k: '평수', v: sizeLabel() },
      { k: '용도', v: state.purpose === 'heat' ? '냉난방 겸용' : '냉방 전용' },
      { k: '에너지', v: state.energy === 'grade1' ? '1등급' : '가성비(일반)' },
      { k: '주요 기능', v: featsLabel.length ? featsLabel.join(', ') : '요청 없음' }
    ];

    if (state.focus) {
      var m = MODELS.filter(function (x) { return x.b === state.focus.brand && x.code === state.focus.code; })[0];
      var focusPrice = m ? priceText(m) : '';
      rows.push({ k: '상담 모델', v: BRANDS[state.focus.brand].name + ' ' + state.focus.code
        + (m && m.ln ? ' (' + m.ln + ')' : '') + (m ? ' (' + m.cap + ')' : '')
        + (focusPrice ? ' · ' + focusPrice : ' · 특가·재고 상담') });
    } else {
      var recos = currentRecos();
      var line = Object.keys(recos).map(function (k) {
        var t = priceText(recos[k]);
        return BRANDS[k].name + ' ' + recos[k].code + (recos[k].ln ? ' (' + recos[k].ln + ')' : '') + (t ? ' ' + t : '');
      }).join(' / ');
      rows.push({ k: '추천 모델', v: line || '조건에 맞는 모델을 특가·재고 상담으로 안내' });
    }
    return { page: '1. 온라인 몰', rows: rows };
  };

  renderSizes();
  syncChips();
  render();
})();
