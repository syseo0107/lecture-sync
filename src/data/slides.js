// 교안 데이터. 슬라이드를 추가하거나 고치려면 이 배열만 손보면 된다.
// 11/30 경주여자정보고 교안을 12/17 경주정보고등학교 2학년 1반(11:30~13:20)용으로 고친 것이다. 11/30 버전은 git main 브랜치에 있다.
// 화면 동기화는 id 가 아니라 이 배열의 순번(0부터)으로 한다. 슬라이드를 끼워 넣으면 그 뒤 번호가 하나씩 밀린다.
//
// 필드
//   id             고유 이름
//   kicker         제목 위 작은 글씨 (교시·순서)
//   title          슬라이드 제목. 결론이 드러나는 한 문장. 떨어지면 안 되는 말 사이는 \\u00A0(줄바꿈 없는 공백)으로 붙인다. 강사 화면에서 줄을 나눌 자리에 \\n 을 넣는다
//   hostContent    강사용 16:9 화면에 띄울 핵심 요약·도식 (블록 배열)
//   studentContent 수강생 모바일 화면에 보여줄 상세 설명과 복사용 프롬프트 (블록 배열)
//   hostNote       강사만 보는 발표 대본 (hostNotes.js 에 모아 두었다)
//   source         (선택) 수치의 출처. 강사 화면 왼쪽 아래에 작게 표시된다
//   icon           (선택) cards·steps·stats·levels·cycle·timeline 항목에 붙이는 아이콘 이름 (lib/icons.jsx)
//   photo          (선택) { src, alt }. public/photos 의 사진을 강사 화면 오른쪽에 크게 보여준다
//   section        (선택) { label, sub, timer, tone } 이 있으면 어두운 구간 표지로 그린다. timer 는 분 단위 카운트다운
//   cover          (선택) true 면 표지로 그린다. subtitle, teacher 를 함께 쓴다. 표지가 아닌 슬라이드는 오른쪽 위에 학생 접속 QR 이 늘 붙는다
//
// hostContent 블록 종류 (components/HostBlocks.jsx)
//   cards    { items: [{ tag, title, desc }], cols }             대등한 항목 카드
//   steps    { items: [{ label, desc }], joiner }                순서. joiner: '+' 면 더하기로 잇는다
//   compare  { left: { title, lines }, right: { ... } }          좌우 대비. right 가 강조된다
//   stats    { items: [{ value, label, note }] }                 큰 숫자
//   dots     { total, filled, value, label }                     열 명 중 몇 명
//   levels   { items: [{ tag, label, desc, on }], note }         수준 단계
//   match    { left: { title, items }, right: { ... }, hint }    짝 맞추기 판
//   timebox  { goal, parts: [{ label, min }] }                   실습 타이머 + 시간 배분
//   paths    { items: [{ tone, label, nodes }] }                 두 갈래 길
//   chat     { ask, answers, hint }                              AI 대화 화면 모형
//   cycle    { items: [{ label }], caution: { title, text } }    순환 (원형)
//   timeline { items: [{ label, desc, weight }], blank }         가로 일정표
//   fill     { prefix, examples }                                빈칸 채우기 문장
//   quote    { text, sub }                                       크게 보여주는 한 문장
//   checks   { items: [...] }                                    완료 표시 목록
//   lead     { text, tone }                                      한 줄 안내. tone: 'warn'
//
// studentContent 블록 종류 (components/StudentBlocks.jsx)
//   p, h, list, steps, callout(tone: 'info' | 'warn'), prompt, code, source
//   links { items: [{ label, desc, href }] }   새 창으로 여는 바깥 링크 버튼

import { hostNotes } from './hostNotes.js'

const SRC_KEDI = '교육부·한국교육개발원, 2024년 직업계고 졸업자 취업통계 (2024-11-07 발표)'
const SRC_FKI = '한국경제인협회, AI 시대 신입인재 역량 인식조사 (2026-11-10 발표). 매출 상위 1,000대 기업 중 200개사 대상'
const SRC_BOK = '한국은행 BOK 이슈노트, AI의 빠른 확산과 생산성 효과 (2025-08-18 발표). 전체 취업자 대상'

const PRIVACY = {
  type: 'callout',
  tone: 'warn',
  title: 'AI에 넣지 않는 것',
  text: '이름, 전화번호, 주소, 학번, 주민등록번호는 넣지 않아요. 소속은 "경북에 있는 특성화고 2학년"처럼 뭉뚱그려 적으면 돼요.',
}

// 5구간 로드맵. 핵심은 '자격증 + 작은 프로젝트 1개'
const ROADMAP = [
  { icon: 'Snowflake', label: '2학년 겨울방학', desc: '자격증 시작\nAI 미니 산출물 1개', weight: 3 },
  { icon: 'BookOpen', label: '3학년 1학기', desc: '이력서·자기소개서\n초안 완성', weight: 5 },
  { icon: 'Sun', label: '여름방학', desc: '현장실습·프로젝트로\n경험 쌓기', weight: 2.4 },
  { icon: 'Search', label: '3학년 2학기', desc: '모의면접 반복\n채용 공고 지원', weight: 4 },
  { icon: 'Flag', label: '취업 전', desc: '서류와 면접\n준비 마무리', weight: 2.4 },
]

const PROMPT_FORMULA = '너는 [역할]이야.\n나는 [상황]이야.\n[요청]을 해 줘.\n[조건]으로 써 줘.'

// 1교시 미니 실습: 경주정보고 학과에 맞춘 네 가지 (사무·공기업 / IT·창업 / 미디어·마케팅 / 관광·스포츠)
const PROMPT_MINI_OFFICE =
  '너는 공공기관 총무팀 선배야.\n나는 이제 막 들어온 고졸 신입사원이야.\n신입사원 입장에서 매주 쓰는 주간 업무 보고서 템플릿을 만들어 줘.\n표로, 칸은 5개 안쪽으로 하고 예시 한 줄을 채워 줘.'

const PROMPT_MINI_WEB =
  '너는 친절한 웹 개발 선배야.\n나는 코딩을 막 배우기 시작한 특성화고 학생이야.\n[우리 동네 맛집 / 우리 학교 동아리]를 소개하는 1페이지 웹사이트를 HTML과 CSS 코드 하나로 만들어 줘.\n폰에서도 잘 보이게, 코드 아래에 각 부분이 하는 일을 세 줄로 설명해 줘.'

const PROMPT_MINI_MEDIA =
  '너는 SNS 영상 마케터야.\n나는 경주 황리단길에 있는 작은 카페의 홍보 영상을 만들고 있어.\n인스타그램 릴스 30초 대본과 썸네일 문구 3개를 써 줘.\n대본은 장면별로 나누고(0~5초, 5~15초 …), 썸네일 문구는 15자 안쪽으로 써 줘.'

const PROMPT_MINI_SERVICE =
  '너는 경주에 있는 호텔 프런트의 10년 차 선배야.\n나는 프런트에 새로 들어온 신입이야.\n"방이 너무 시끄럽다"는 손님의 불만에 대응하는 대화 시나리오를 만들어 줘.\n손님과 직원의 대화로 6줄 안쪽, 마지막에 신입이 꼭 기억할 점 두 가지를 적어 줘.'

const PROMPT_A = `너는 [가고 싶은 직무] 신입을 뽑는 채용 담당자야. 나는 경북에 있는 특성화고 2학년이고, [내 학과]에 다녀. 아래 내 경험 키워드를 보고 두 가지를 만들어 줘.
1) 1분 자기소개 초안 (150~200자, 한 단락)
2) 자기소개서 '지원동기와 직무 강점' 한 문단 (4~5문장)

내 경험 키워드 (동아리, 자격증, 실습, 프로젝트, 아르바이트 중에서):
Q1 가장 열심히 한 활동: [예: 방송부에서 학교 행사 영상 편집]
Q2 그때의 어려움: [짧게 적기]
Q3 내가 한 행동: [짧게 적기]
Q4 배운 점과 내 강점: [짧게 적기]

조건:
- 고등학교 2학년도 바로 이해할 쉬운 말로, 문장은 짧게 써 줘.
- 개인정보(이름, 전화번호, 주소, 학번, 주민등록번호)는 쓰지 마.
- 내가 적지 않은 경험이나 숫자를 지어내지 마. 모르는 내용은 '확인 필요'로 표시해 줘.
- 지원동기는 '왜 이 직무인지', 직무 강점은 '내 경험의 구체적인 행동 하나'가 보이게 써 줘.
- 출력 형식: '1분 자기소개:' 한 줄 띄우고 문장, 그다음 '지원동기와 직무 강점:' 한 줄 띄우고 4~5문장.`

const PROMPT_A_POLISH =
  '방금 만든 지원동기와 직무 강점 문단을 너무 딱딱하지 않게, 내가 직접 말하는 것처럼 고쳐 줘.\n내가 말하지 않은 내용은 넣지 마.\n4~5문장으로 써 줘.'

const PROMPT_QUESTIONS =
  '너는 [가고 싶은 직무] 신입 면접관이야.\n아래 내 자기소개서 문단을 읽고, 면접에서 물어볼 것 같은 질문 3개를 뽑아 줘.\n질문마다 STAR 순서(상황, 과제, 행동, 결과)로 답변 뼈대를 짜 주는데, 내 글에 없는 내용은 [ ]로 비워 둬.\n\n[여기에 내 문단 붙여넣기]'

const PROMPT_ANSWER =
  '면접 질문: [질문 붙여넣기]\n내 답변: [내가 쓴 답변 한두 줄]\n\n이 답변을 STAR 순서(상황, 과제, 행동, 결과)로 정리하고, 말하는 것처럼 자연스럽게 고쳐 줘.\n40초 안에 말할 수 있는 길이로 해 줘.\n내가 말하지 않은 내용은 넣지 마.'

const PROMPT_B = `너는 취업 상담사 역할을 해 줘. 나는 경북에 있는 특성화고 2학년이고, 졸업 후 바로 취업하는 게 목표야. 내가 가고 싶은 직무는 [가고 싶은 직무]야. (예: IT 전산직, 공공기관 사무직, 영상 편집자, 호텔 프런트, 스포츠센터 운영)

아래 5단계(2학년 겨울방학 → 3학년 1학기 → 여름방학 → 3학년 2학기 → 취업 전)에 대해 '내가 실제로 할 수 있는 구체적인 한 가지 행동'을 단계별로 제안해줘. 핵심은 '자격증 + 작은 프로젝트 1개'야. 각 제안은 한 줄로, 실행 가능하고 측정 가능한 행동으로 적어줘(예: '자격증 교재 한 권 끝내기(하루 20분씩)', 'AI로 만든 미니 산출물 1개를 노션 포트폴리오에 올리기', '이력서 첫 항목 초안 작성', '모의면접 1회 참여').

조건:
- 어려운 말 쓰지 마. 고2 수준으로 알기 쉬운 문장으로 써 줘.
- 개인정보(이름·전화번호·주소·학번 등)은 쓰지 마.
- 모르는 사실을 만들어 넣지 마. 모르는 내용은 '확인 필요'로 표기해 줘.
- 출력 형식: 각 단계 번호와 한 줄 제안. 마지막에 '오늘 저녁 할 한 가지'도 한 줄로 제안해 줘.

이제 5단계와 오늘 저녁 할 한 가지를 한 줄씩 제안해줘.`

export const slides = [
  // ───────────── 표지 ─────────────
  // cover: true 인 슬라이드는 강사 화면에서 표지 모양(제목 + 큰 접속 QR)으로 그린다. hostContent 는 쓰지 않는다
  {
    id: 'S00',
    cover: true,
    kicker: '경주정보고등학교 2학년 1반 취업 특강 · 2026. 12. 17.',
    title: 'AI 취업 특강',
    subtitle: 'AI와 함께 만드는 나의 첫 취업 준비',
    teacher: '서승연 선생님',
    hostContent: [],
    studentContent: [
      { type: 'p', text: '반가워요! 오늘 두 교시 동안 이 화면을 보면서 함께 따라와요.' },
      {
        type: 'callout',
        tone: 'info',
        title: '이 화면 사용법',
        text: '우측 상단 [화면 동기화] 버튼을 켜 두면 선생님 화면과 같은 위치의 화면을 볼 수 있어요. 앞 내용을 다시 보고 싶을 때는 스위치를 잠시 끄면 돼요.',
      },
    ],
    hostNote:
      '(학생들이 들어오는 동안 이 화면을 띄워 두세요. 화면의 QR을 찍으면 학생 폰에 같은 내용이 열려요.)\n\n안녕하세요, 오늘 AI 취업 특강을 함께할 서승연이에요. 시작하기 전에 화면의 QR을 폰 카메라로 찍어 주세요. 오늘 수업 내용이 여러분 폰에 그대로 따라 나와요. 모두 열렸으면 시작할게요.',
  },
  // ───────────── 1교시 ─────────────
  {
    id: 'P1',
    section: { label: '1교시 · 50분', sub: '채용 시장 · 직무별 AI 활용 · 프롬프트 기초' },
    title: 'AI 쓸 줄 아는 신입이\n점점 중요해져요',
    hostContent: [],
    studentContent: [
      { type: 'p', text: '1교시에는 채용 시장이 어떻게 바뀌고 있는지 보고, AI에게 일을 시키는 방법을 배워요.' },
    ],
    hostNote: '(1교시 시작 화면이에요. 바로 다음 장으로 넘어가며 인사하면 돼요.)',
  },
  {
    id: 'S01',
    kicker: '1교시 · 시작',
    title: '오늘은 듣는 수업이 아니라,\n세 가지를 만들어 가는 수업이에요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '결과물 1', icon: 'Mic', title: '1분 자기소개 초안', desc: '내 경험을 재료로\nAI와 함께 만들어요.' },
          { tag: '결과물 2', icon: 'FileText', title: '지원동기·직무 강점 문단', desc: '자기소개서에서 가장 막막한 곳.\nAI 초안을 내 말로 고쳐요.' },
          { tag: '결과물 3', icon: 'Map', title: '나만의 취업 로드맵', desc: '자격증 + 작은 프로젝트 1개' },
        ],
      },
      { type: 'lead', text: '화면의 QR을 찍으면 내 폰에서 같은 내용을 볼 수 있어요.' },
    ],
    studentContent: [
      { type: 'p', text: '오늘 두 교시가 끝나면 아래 세 가지가 여러분 손에 남아요.' },
      { type: 'steps', items: ['1분 자기소개 초안', '자기소개서 지원동기·직무 강점 문단', '나만의 취업 로드맵'] },
      { type: 'p', text: '먼저 옆 친구와 10초만 이야기해 봐요. AI를 써 본 적이 있다면 어디에 썼나요?' },
    ],
    hostNote: hostNotes.S01,
  },
  {
    id: 'T1',
    kicker: '1교시 · 선생님 소개',
    title: '선생님은 AI와 함께\n서비스를 기획하는 현업자예요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '경력', icon: 'Briefcase', title: 'IT 서비스 기획 10년', desc: '앱과 웹 서비스를\n기획하고 만들어 왔어요.' },
          { tag: '지금 하는 일', icon: 'Bot', title: '생성형 AI 실무 자동화', desc: '반복 업무를 AI에게\n맡기는 방법을 만들어요.' },
          { tag: '가르치는 것', icon: 'Laptop', title: 'AI 에이전트 · 바이브코딩', desc: '말로 시켜서\n결과물을 만드는 법' },
        ],
      },
      { type: 'lead', text: '오늘 보여 줄 방법은 선생님이 실제로 매일 쓰는 방법이에요.' },
    ],
    studentContent: [
      { type: 'p', text: '오늘 함께할 서승연 선생님이에요.' },
      {
        type: 'list',
        items: [
          'IT 서비스 기획자로 10년 동안 앱과 웹 서비스를 만들어 왔어요.',
          '지금은 생성형 AI로 회사의 반복 업무를 자동화하는 일을 해요.',
          'AI 에이전트와 바이브코딩(말로 시켜서 프로그램을 만드는 방법)을 가르쳐요.',
        ],
      },
    ],
    hostNote: hostNotes.T1,
  },
  {
    id: 'S02',
    kicker: '1교시 · 채용 시장',
    title: '직업계고 졸업생의 취업 문은 이미 열려 있어요',
    source: SRC_KEDI,
    hostContent: [
      {
        type: 'stats',
        items: [
          { value: '52.3%', icon: 'Briefcase', label: '취업률', note: '취업을 준비한 졸업생 열 명 중 다섯 명 이상' },
          { value: '34.5%', icon: 'Building2', label: '300인 이상 사업장 비중', note: '3년 연속 상승' },
          { value: '82.2%', icon: 'CalendarCheck', label: '1차 유지취업률', note: '1년 뒤에도 같은 직장' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '여러분이 나가게 될 채용 시장을 실제 통계로 살펴봐요. 숫자를 외울 필요는 없고, 흐름만 기억하면 돼요.' },
      {
        type: 'list',
        items: [
          '취업률 52.3%: 취업을 준비한 졸업생 열 명 중 다섯 명 넘게 취업해요.',
          '300인 이상 사업장 비중 34.5%: 규모 있는 곳에 취업하는 비율이 3년 연속 올랐어요.',
          '1차 유지취업률 82.2%: 다음 장에서 자세히 볼게요.',
        ],
      },
      { type: 'callout', tone: 'info', title: '읽을 때 참고해요', text: '전국 직업계고 전체 통계라서 학교나 지역마다 차이가 있을 수 있어요.' },
      { type: 'source', text: SRC_KEDI },
    ],
    hostNote: hostNotes.S02,
  },
  {
    id: 'S03',
    kicker: '1교시 · 채용 시장',
    title: '취업한 열 명 중 여덟 명은 1년 뒤에도 그 직장에 다녀요',
    source: SRC_KEDI,
    hostContent: [
      { type: 'dots', total: 10, filled: 8.2, value: '82.2%', label: '1차 유지취업률\n1년 뒤에도 같은 직장에 다니는 비율' },
      { type: 'lead', text: '옆 친구와 30초: 취업하면 계속 다니고 싶은 이유, 또는 걱정되는 것 한 가지.' },
    ],
    studentContent: [
      { type: 'p', text: '"취직하고 금방 그만두게 되는 건 아닐까?" 하는 걱정에 숫자가 답해 줘요.' },
      {
        type: 'callout',
        tone: 'info',
        title: '유지취업률이란',
        text: '취업하고 1년 뒤에도 같은 직장에 다니고 있는 사람의 비율이에요. 82.2%면 열 명 중 여덟 명이에요.',
      },
      { type: 'h', text: '짝 활동 30초' },
      { type: 'p', text: '옆 친구에게 물어봐요. "취업하면 계속 다니고 싶은 이유가 있어? 아니면 걱정되는 게 있어?"' },
      { type: 'source', text: SRC_KEDI },
    ],
    hostNote: hostNotes.S03,
  },
  {
    id: 'S04',
    photo: { src: 'photos/office.jpg', alt: '노트북으로 일하는 손' },
    kicker: '1교시 · 기업의 기대',
    title: '기업 열 곳 중 여덟 곳은\n신입의 AI 활용이 더 늘 것으로 봐요',
    source: SRC_FKI,
    hostContent: [
      {
        type: 'stats',
        items: [
          { value: '39.0%', icon: 'Clock', label: '지금', note: '신입 채용에서 AI 역량을 중요하게 본다' },
          { value: '82.5%', icon: 'TrendingUp', label: '앞으로 3년', note: '신입의 AI 활용 수준이 높아질 것' },
        ],
      },
      { type: 'lead', text: '큰 기업 기준의 조사예요. 작은 회사는 다를 수 있어요.' },
    ],
    studentContent: [
      { type: 'p', text: '여러분이 취업할 회사들은 신입에게 AI를 얼마나 기대할까요?' },
      {
        type: 'list',
        items: [
          '지금: 기업의 39.0%가 신입 채용에서 AI 역량을 중요하게 봐요.',
          '앞으로 3년: 82.5%가 신입의 AI 활용 수준이 더 높아질 거라고 봐요.',
        ],
      },
      { type: 'p', text: '지금 당장 모든 회사가 요구하는 건 아니에요. 다만 취업하고 1~2년 안에 환경이 많이 바뀔 수 있다는 뜻이에요.' },
      {
        type: 'callout',
        tone: 'info',
        title: '읽을 때 참고해요',
        text: '매출이 큰 기업 200곳에 물어본 조사예요. 고졸 채용만 따로 본 것이 아니고, 작은 회사는 다를 수 있어요.',
      },
      { type: 'source', text: SRC_FKI },
    ],
    hostNote: hostNotes.S04,
  },
  {
    id: 'S05',
    kicker: '1교시 · 기업의 기대',
    title: '기업이 바라는 AI 실력은\n코딩이 아니라 검색·요약·초안이에요',
    source: '한국경제인협회 인식조사 (2026-11-10 발표) · 한국은행 BOK 이슈노트 (2025-08-18 발표)',
    hostContent: [
      {
        type: 'levels',
        note: '기업의 67.5%가 기대하는 범위',
        items: [
          { tag: '1단계', icon: 'Search', label: '검색 · 요약', desc: '찾고 줄이기', on: true },
          { tag: '2단계', icon: 'PenLine', label: '초안 작성', desc: '글의 첫 버전 뽑기', on: true },
          { tag: '3단계', icon: 'Package', label: '결과물 산출', desc: '쓸 수 있는 형태로', on: true },
        ],
      },
      { type: 'lead', text: '일하는 18~29세 청년의 67.5%는 이미 생성형 AI를 쓰고 있어요. (한국은행)' },
    ],
    studentContent: [
      { type: 'p', text: '기업이 바라는 AI 실력은 프로그래밍이 아니에요. 검색하고, 요약하고, 초안을 뽑는 정도예요. 오늘 연습하는 게 바로 그거예요.' },
      { type: 'steps', items: ['검색 · 요약: 필요한 것을 찾고 줄이기', '초안 작성: 글의 첫 버전 뽑기', '결과물 산출: 바로 쓸 수 있는 형태로 만들기'] },
      { type: 'p', text: '한국은행 조사에서는 일하는 18~29세 청년의 67.5%가 이미 생성형 AI를 쓰고 있었어요. 경력이 짧을수록 AI의 도움을 크게 받는 경향도 있었어요.' },
      { type: 'callout', tone: 'info', title: '읽을 때 참고해요', text: '두 조사 모두 고졸 채용만 따로 본 것은 아니에요. 경향일 뿐이고, 누구에게나 보장되는 결과는 아니에요.' },
      { type: 'source', text: `${SRC_FKI} / ${SRC_BOK}` },
    ],
    hostNote: hostNotes.S05,
  },
  {
    id: 'S06',
    kicker: '1교시 · 직무별 활용 1/2',
    title: '우리 학교 다섯 학과,\n직무마다 AI를 쓰는 순간이 있어요',
    hostContent: [
      {
        type: 'cards',
        cols: 4,
        items: [
          { tag: 'IT융합정보과', icon: 'Code', title: '말로 만드는 웹', desc: '바이브코딩으로 업무용 웹,\n오류 원인 찾기' },
          { tag: '글로벌경영과', icon: 'Sheet', title: '공문서와 엑셀', desc: '공문서·보고서 초안,\n엑셀 함수와 VBA' },
          { tag: '유튜브창업과', icon: 'Clapperboard', title: '기획부터 썸네일까지', desc: '숏폼 대본,\n썸네일 문구, 챕터 요약' },
          { tag: '관광서비스과 · 스포츠마케팅과', icon: 'ConciergeBell', title: '손님과 행사', desc: '불만 응대 시나리오,\n행사 기획안' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '우리 학교 다섯 학과에서 나가게 될 직무에서 AI를 쓰는 장면이에요. 대단한 기술이 아니라 잘 묻는 법이 필요해요.' },
      {
        type: 'list',
        items: [
          'IT융합정보과: 바이브코딩(Claude Code, Cursor처럼 말로 시켜서 코드를 만드는 방법)으로 간단한 업무용 웹이나 앱 시제품을 만들어요. 오류 메시지를 붙여넣고 원인을 물어보기도 해요.',
          '글로벌경영과: 공공기관 공문서나 보고서 양식의 초안을 받고, 엑셀 함수나 자동화 코드(VBA)를 말로 요청해요.',
          '유튜브창업과: 숏폼·유튜브 영상 대본, 눌러 보고 싶게 만드는 썸네일 문구, 긴 영상의 챕터 요약을 뽑아요.',
          '관광서비스과·스포츠마케팅과: 손님 불만에 대응하는 대화 시나리오, 호텔·매장 이벤트나 스포츠 행사 기획안 초안을 만들어요.',
        ],
      },
    ],
    hostNote: hostNotes.S06,
  },
  {
    id: 'S07',
    kicker: '1교시 · 직무별 활용 2/2',
    title: '큰 기업들은 고객 응대와 서류 검토에 이미 AI를 쓰고 있어요',
    source: '언론 보도: 머니투데이(LG CNS, 2026-04), 이투데이·CIO Korea(LG유플러스). SKT는 사례만 소개',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '고객센터 · SKT', icon: 'Headset', title: '답변 초안은 AI가', desc: '상담원은 확인하고 다듬어요.' },
          { tag: '채용 · LG CNS', icon: 'FileSearch', title: '서류 검토 시간 38% 감소', desc: 'AI 도입 이후' },
          { tag: '챗봇 · LG유플러스', icon: 'Timer', title: '가입 절차 60% 단축', desc: '로밍 가입 10단계 → 4단계' },
        ],
      },
      { type: 'lead', text: 'AI가 사람을 대신하는 게 아니라, 사람이 더 빨리 잘하도록 도와요.' },
    ],
    studentContent: [
      { type: 'p', text: '우리가 아는 회사들의 사례예요. 공통점은 AI가 사람 대신 일하는 게 아니라, 사람이 더 빠르고 정확하게 일하도록 돕는다는 점이에요.' },
      {
        type: 'list',
        items: [
          'SKT 고객센터: 고객 답변의 초안을 AI가 먼저 뽑고, 상담원이 확인하고 다듬어요.',
          'LG CNS 채용: AI 도입 이후 서류 검토 시간이 38% 줄었어요.',
          'LG유플러스 로밍 챗봇: 로밍 가입 절차가 10단계에서 4단계로 줄었어요.',
        ],
      },
      { type: 'source', text: '언론 보도: 머니투데이(LG CNS), 이투데이·CIO Korea(LG유플러스). 회사가 밝힌 수치라 측정 방법은 공개되지 않았어요.' },
    ],
    hostNote: `${hostNotes.S07}\n\n[선생님 메모]\nLG CNS 38%: 머니투데이 2026-04-07 보도(채용 에이전틱 AI 도입 후 서류 검토 시간 약 38% 감소). LG유플러스 60%: 이투데이·CIO Korea 보도(로밍 챗봇에 LLM 도입, 가입 10단계 → 4단계). 둘 다 회사 발표를 옮긴 기사예요.`,
  },
  {
    // 알고링크에서 공유받은 특성화고 학생 프로젝트 우수사례. 학생 이름과 회사 이름은 넣지 않는다
    id: 'C1',
    kicker: '1교시 · 선배들의 실전 사례',
    title: '우리와 같은 특성화고 선배들도\nAI로 실제 서비스를 만들었어요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '국제통상마이스터고 · 로컬잇경주', icon: 'MapPin', title: '경주 맞춤 여행 앱', desc: '여행 시간과 취향을 넣으면\n경주 맛집·동선 코스를 짜 줘요.' },
          { tag: '구미여상 · 마이스터고', icon: 'ListChecks', title: '자격증·생활 앱', desc: '운전면허 필기 대비 챗봇,\n용돈 관리 서비스 페이즈' },
          { tag: '고3 팀 · 기업 연계', icon: 'Briefcase', title: '실제 회사의 일을 했어요', desc: "사내 규정 챗봇 '서우리',\n카탈로그 챗봇 '매듭이', 홍보 배너" },
        ],
      },
      { type: 'lead', text: '폰 화면의 링크를 30초만 직접 눌러 보세요.' },
    ],
    studentContent: [
      { type: 'p', text: "대기업만 쓰는 게 아니에요. 여러분 선배들도 AI에게 '네 칸 공식'으로 일을 시켜서 이런 결과물을 만들었어요. 30초만 눌러 보세요!" },
      {
        type: 'links',
        items: [
          { label: '로컬잇경주', desc: '취향에 맞는 경주 여행 코스 추천 (국제통상마이스터고)', href: 'https://local-eat-gyeongju.vercel.app/' },
          { label: '운전면허 필기 앱', desc: '설치 없이 쓰는 필기시험 학습 챗봇 (구미여상)', href: 'https://saveit-bice.vercel.app/?v=chatbot' },
        ],
      },
      { type: 'callout', tone: 'info', title: '링크는 새 창으로 열려요', text: '구경한 뒤에는 이 화면으로 돌아와 주세요. 체험할 때도 이름이나 전화번호 같은 개인정보는 넣지 않아요.' },
      { type: 'h', text: '선배들이 만든 것들' },
      {
        type: 'list',
        items: [
          '경주 맞춤 여행 앱: 여행 시간과 취향을 넣으면 경주 맛집과 동선 코스를 짜 줘요.',
          '자격증·생활 앱: 운전면허 필기 대비 챗봇, 청소년 용돈 관리 서비스 페이즈.',
          "기업 연계 프로젝트: 고3 팀이 중소기업 세 곳과 함께 홈페이지 개선과 사내 규정 챗봇 '서우리', 모바일 카탈로그와 견적 안내 챗봇 '매듭이', 홍보 배너와 제안 발표 자료를 만들었어요.",
        ],
      },
    ],
    hostNote: hostNotes.C1,
  },
  {
    id: 'S08',
    kicker: '1교시 · 짝 활동 1분',
    title: '내가 가고 싶은 직무에도\nAI를 쓰는 순간이 있어요',
    hostContent: [
      {
        type: 'match',
        hint: '말로 이어 보기',
        left: { title: '내가 관심 있는 직무', items: ['IT 전산 · 개발', '공공기관 · 사무', '영상 · 1인 미디어', '호텔 · 외식 서비스', '스포츠 · 행사'] },
        right: { title: 'AI를 쓰는 순간', items: ['오류 찾기 · 웹 시제품', '보고서 · 엑셀 함수', '대본 · 썸네일 문구', '불만 응대 시나리오', '행사 기획안 초안'] },
      },
    ],
    studentContent: [
      { type: 'h', text: '짝 활동 1분' },
      { type: 'p', text: '옆 친구와 두 가지만 이야기해 봐요.' },
      { type: 'steps', items: ['내가 관심 있는 직무는 무엇인가요?', '그 직무에서 AI를 어느 순간에 쓸 수 있을까요?'] },
      { type: 'callout', tone: 'info', title: '이렇게 말하면 돼요', text: '"나는 영상 편집 쪽으로 가고 싶은데, 촬영 전에 대본 초안 뽑는 데 쓸 것 같아."' },
      { type: 'p', text: '방금 떠올린 장면을 기억해 두세요. 잠시 뒤 미니 실습에서 직접 써 볼 거예요.' },
    ],
    hostNote: hostNotes.S08,
  },
  {
    id: 'S09',
    kicker: '1교시 · 프롬프트 기초',
    title: 'AI에게 일을 시킬 때는 네 칸만 채우면 돼요',
    hostContent: [
      {
        type: 'steps',
        joiner: '+',
        items: [
          { icon: 'UserRound', label: '역할', desc: '"너는 ~야"' },
          { icon: 'MapPin', label: '상황', desc: '"나는 ~야"' },
          { icon: 'MessageSquare', label: '요청', desc: '"~해 줘"' },
          { icon: 'ListChecks', label: '조건', desc: '형식 · 길이 · 말투' },
        ],
      },
      {
        type: 'compare',
        left: { title: '그냥 시키면', lines: ['"자기소개서 써줘"'] },
        right: {
          title: '네 칸을 채우면',
          lines: ['"너는 채용 담당자야. 나는 IT융합정보과 2학년이야. 동아리에서 웹페이지 만든 경험을 강점으로 살린 자기소개 첫 문단을 써 줘. 3줄로, 어려운 말 쓰지 마."'],
        },
      },
    ],
    studentContent: [
      { type: 'p', text: '결과를 바꾸는 건 어떤 AI를 쓰느냐가 아니라 어떻게 말을 거느냐예요. 네 칸을 채우면 같은 AI도 전혀 다른 답을 줘요.' },
      {
        type: 'steps',
        items: ['역할: 너는 [누구]야.', '상황: 나는 [어떤 사람, 어떤 배경]이야.', '요청: [이 작업]을 해 줘.', '조건: [몇 줄, 표, 쉬운 말 같은 출력 형식]으로 써 줘.'],
      },
      { type: 'h', text: '예시' },
      {
        type: 'prompt',
        label: '네 칸을 채운 프롬프트',
        text: '너는 채용 담당자야.\n나는 IT융합정보과 2학년이야.\n동아리에서 웹페이지 만든 경험을 강점으로 살린 자기소개 첫 문단을 써 줘.\n3줄로, 어려운 말은 쓰지 마.',
      },
      { type: 'p', text: '이 공식은 오늘 수업 내내 쓸 거예요.' },
    ],
    hostNote: hostNotes.S09,
  },
  {
    id: 'S10',
    kicker: '1교시 · 프롬프트 기초',
    title: 'AI를 쓸 때는 세 가지를 꼭 지켜요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '규칙 1', icon: 'Lock', title: '개인정보는 넣지 않아요', desc: '이름 · 전화번호 · 주소\n학번 · 주민등록번호' },
          { tag: '규칙 2', icon: 'SearchCheck', title: '사실은 직접 확인해요', desc: 'AI는 틀린 내용도\n자신 있게 말해요.' },
          { tag: '규칙 3', icon: 'PenLine', title: '내 말로 고쳐요', desc: '그대로 내면\n내 목소리가 사라져요.' },
        ],
      },
      { type: 'lead', tone: 'warn', text: '오늘 실습에서도 이 세 가지를 그대로 지켜요.' },
    ],
    studentContent: [
      { type: 'p', text: 'AI는 강력한 도구지만, 이 세 가지를 모르면 오히려 곤란해질 수 있어요.' },
      {
        type: 'steps',
        items: [
          '개인정보는 넣지 않아요: 이름, 전화번호, 주소, 학번은 입력하지 않아요.',
          '사실은 직접 확인해요: 회사 이름, 날짜, 숫자가 들어간 내용은 내가 다시 확인해요.',
          '내 말로 고쳐요: AI가 써 준 글을 그대로 내지 않고 내 표현으로 다듬어요.',
        ],
      },
      { type: 'callout', tone: 'info', title: '이렇게 쓰면 충분해요', text: '"나는 경북에 있는 특성화고 2학년이야." 이름이 없어도 AI는 충분히 도와줘요.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S10,
  },
  {
    id: 'S11',
    kicker: '1교시 · 미니 실습 5분',
    title: '네 칸 공식으로 내 직무의 일 하나를 직접 시켜 봐요',
    hostContent: [
      {
        type: 'timebox',
        goal: '관심 직무에서 필요할 것 같은 요청 하나를 네 칸으로 써서 AI에 보내기',
        parts: [
          { label: '골라서 보내기', min: 3 },
          { label: '짝에게 보여주기', min: 1 },
          { label: '함께 보기', min: 1 },
        ],
      },
      {
        type: 'cards',
        cols: 4,
        items: [
          { tag: '사무 · 공기업', icon: 'FileText', title: '주간 업무 보고서 표' },
          { tag: 'IT · 창업', icon: 'Code', title: '1페이지 웹사이트 코드' },
          { tag: '미디어 · 마케팅', icon: 'Clapperboard', title: '황리단길 카페 릴스 대본' },
          { tag: '관광 · 스포츠', icon: 'ConciergeBell', title: '손님 불만 응대 대화' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '방금 배운 네 칸 공식으로 짧은 업무 요청을 AI에 보내 봐요. 아래 직무별 예시에서 내 관심 직무에 맞는 것을 하나 골라 복사하고, 대괄호 [ ] 안이나 조건을 내 상황에 맞게 고쳐 보세요.' },
      { type: 'steps', items: ['3분: 골라서 고치고 AI에 보내기', '1분: 짝에게 보여 주고 한 줄 피드백 주고받기', '1분: 한두 명 결과 함께 보기'] },
      { type: 'prompt', label: '사무·공기업: 주간 업무 보고서 템플릿 표', text: PROMPT_MINI_OFFICE },
      { type: 'prompt', label: 'IT·창업: 1페이지 웹사이트 HTML/CSS 코드', text: PROMPT_MINI_WEB },
      { type: 'callout', tone: 'info', title: '코드가 나오면', text: 'AI 앱에 "미리보기"나 "실행" 버튼이 있으면 눌러서 화면으로 볼 수 있어요. 없으면 코드 설명만 읽어도 충분해요.' },
      { type: 'prompt', label: '미디어·마케팅: 황리단길 카페 릴스 대본과 썸네일 문구', text: PROMPT_MINI_MEDIA },
      { type: 'prompt', label: '관광·스포츠: 손님 불만 응대 시나리오', text: PROMPT_MINI_SERVICE },
      { type: 'h', text: '내 말로 직접 써 볼 때의 틀' },
      { type: 'prompt', label: '네 칸 프롬프트 틀', text: PROMPT_FORMULA },
      { type: 'callout', tone: 'info', title: '어떤 AI를 쓰나요', text: '평소 쓰던 AI를 그대로 쓰면 돼요. 새로 가입하거나 설치할 필요는 없어요.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S11,
  },
  {
    id: 'S12',
    kicker: '1교시 · 정리',
    title: '1교시에 가져간 것은 세 가지예요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '하나', icon: 'TrendingUp', title: '채용 시장은 움직여요', desc: '취업률 52.3%,\n큰 사업장 비중 3년 연속 상승' },
          { tag: '둘', icon: 'Building2', title: '기업은 AI 활용을 봐요', desc: '바라는 수준은 검색 · 요약 · 초안' },
          { tag: '셋', icon: 'Grid2x2', title: 'AI는 네 칸으로 시켜요', desc: '역할 + 상황 + 요청 + 조건' },
        ],
      },
    ],
    studentContent: [
      { type: 'steps', items: ['채용 시장은 움직이고 있어요.', '기업은 AI 활용 능력을 점점 더 보고 있어요.', 'AI에게는 네 칸으로 일을 시켜요: 역할, 상황, 요청, 조건.'] },
      { type: 'callout', tone: 'info', title: '쉬는 시간 10분', text: '12:30에 다시 시작해요. 2교시에는 자기소개와 로드맵을 직접 만들어요.' },
    ],
    hostNote: hostNotes.S12,
  },

  {
    id: 'B1',
    section: { label: '쉬는 시간', sub: '12:30에 2교시를 시작해요' },
    title: '10분 쉬어요',
    hostContent: [],
    studentContent: [
      { type: 'callout', tone: 'info', title: '쉬는 시간 10분', text: '12:30에 다시 시작해요. 2교시에는 자기소개와 로드맵을 직접 만들어요.' },
    ],
    hostNote: '(쉬는 시간 동안 띄워 두는 화면이에요.)',
  },

  // ───────────── 2교시 ─────────────
  {
    id: 'P2',
    section: { label: '2교시 · 50분', sub: '실습 A 자기소개 · 면접 준비 · 실습 B 로드맵' },
    title: '이제 내 이야기로\n직접 만들어요',
    hostContent: [],
    studentContent: [
      { type: 'p', text: '2교시에는 내 경험으로 자기소개를 만들고, 취업까지의 로드맵을 직접 적어요.' },
    ],
    hostNote: '(2교시 시작 화면이에요. 학생들이 자리에 앉으면 다음 장으로 넘어가요.)',
  },
  {
    id: 'S13',
    photo: { src: 'photos/writing.jpg', alt: '노트에 글을 쓰는 학생' },
    kicker: '2교시 · 시작',
    title: '지금부터 자기소개와 로드맵을 직접 만들어요',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '실습 A · 16분', icon: 'Mic', title: '1분 자기소개와 지원동기·직무 강점', desc: '내 경험 키워드를 재료로' },
          { tag: '실습 B · 9분', icon: 'Map', title: '나만의 취업 로드맵', desc: '자격증 + 작은 프로젝트 1개' },
        ],
      },
      { type: 'lead', tone: 'warn', text: '이름 · 전화번호 · 주소 · 학번 · 주민등록번호는 AI에 넣지 않아요.' },
    ],
    studentContent: [
      { type: 'p', text: '2교시는 실습이 중심이에요. 두 가지를 직접 만들어요.' },
      { type: 'steps', items: ['실습 A: 1분 자기소개와 자기소개서 지원동기·직무 강점 문단', '실습 B: 나만의 취업 로드맵'] },
      PRIVACY,
      { type: 'p', text: '"경북에 있는 특성화고 2학년, 글로벌경영과"처럼 쓰면 충분해요.' },
    ],
    hostNote: hostNotes.S13,
  },
  {
    id: 'S14',
    kicker: '2교시 · 원리',
    title: 'AI가 대신 써 주는 게 아니라, 내 경험을 정리해 줘요',
    hostContent: [
      {
        type: 'paths',
        items: [
          { tone: 'bad', label: '재료 없이', nodes: ['"자소서 써줘"', '누구나 비슷한 글'] },
          { tone: 'good', label: '내 경험으로', nodes: ['내 경험', 'AI에 넣기', 'AI가 정리', '내가 다듬기', '나만의 글'] },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: 'AI는 재료를 가공하는 도구예요. 재료는 여러분이 가져와야 해요.' },
      { type: 'list', items: ['재료 없이 "자소서 써줘"라고 하면 누구나 비슷한 글이 나와요.', '내 경험을 넣으면 AI가 정리해 주고, 내가 다듬어서 나만의 글이 돼요.'] },
      { type: 'callout', tone: 'info', title: '재료가 되는 것', text: '수업 프로젝트, 아르바이트, 동아리, 자격증 준비. 거창하지 않아도 괜찮아요.' },
    ],
    hostNote: hostNotes.S14,
  },
  {
    id: 'S15',
    kicker: '2교시 · 재료 꺼내기 1분',
    title: '네 가지 질문에 답하면 자기소개의 재료가 생겨요',
    hostContent: [
      {
        type: 'cards',
        cols: 2,
        items: [
          { tag: 'Q1', icon: 'Star', title: '가장 열심히 한 활동은?', desc: '동아리 · 자격증 · 실습 · 프로젝트 · 아르바이트' },
          { tag: 'Q2', icon: 'Mountain', title: '어떤 어려움이 있었나요?', desc: '막혔던 순간 하나' },
          { tag: 'Q3', icon: 'Lightbulb', title: '내가 한 행동은?', desc: '혼자든, 도움을 받았든' },
          { tag: 'Q4', icon: 'Sprout', title: '무엇을 배웠나요?', desc: '그 경험이 보여 주는 내 강점' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '화려한 경력이 없어도 괜찮아요. 학교에서 한 일이면 충분해요. 1분 동안 아래 네 가지에 키워드로 짧게 답해 보세요. 메모해 두면 바로 다음 실습에 쓸 수 있어요.' },
      {
        type: 'steps',
        items: [
          '최근 1~2년 사이 가장 열심히 한 활동은 무엇인가요? (동아리, 자격증, 실습, 프로젝트, 아르바이트)',
          '그때 어떤 어려움이 있었나요?',
          '그것을 해결하려고 내가 한 행동은 무엇인가요?',
          '그 경험에서 무엇을 배웠고, 어떤 강점이 드러나나요?',
        ],
      },
      { type: 'callout', tone: 'info', title: '키워드 예시', text: '"방송부 / 행사 영상 편집 마감이 촉박함 / 장면별로 역할을 나눔 / 일정 관리" 이 정도면 충분해요.' },
    ],
    hostNote: hostNotes.S15,
  },
  {
    id: 'S16',
    kicker: '2교시 · 실습 A 1/2 · 8분',
    title: '내 경험 키워드로 1분 자기소개와\n지원동기 문단을 만들어요',
    hostContent: [
      {
        type: 'timebox',
        goal: '경험 키워드로 1분\u00A0자기소개와\n지원동기·직무 강점 문단 받기',
        parts: [
          { label: '혼자 만들기', min: 6 },
          { label: '짝과 소리 내어 읽기', min: 1 },
          { label: '함께 보기', min: 1 },
        ],
      },
      { type: 'lead', text: '폰 화면의 프롬프트를 복사해서 대괄호 안만 내 답으로 바꿔요.' },
    ],
    studentContent: [
      { type: 'p', text: '아래 프롬프트를 복사해서 AI에 붙여넣고, 대괄호 [ ] 안만 내 희망 직무, 학과, 방금 떠올린 키워드로 바꿔 보세요. 1분 자기소개와 자기소개서 지원동기·직무 강점 문단이 함께 나와요.' },
      { type: 'prompt', label: '실습 A 프롬프트', text: PROMPT_A },
      { type: 'steps', items: ['6분: 혼자 만들기. 마음에 안 들면 조건을 바꿔서 다시 보내 봐요.', '1분: 짝과 서로 소리 내어 읽어 주기', '1분: 한 명 결과 함께 보기'] },
      PRIVACY,
      { type: 'callout', tone: 'info', title: '기기가 안 될 때', text: '네 가지 답을 보고 종이에 6~8문장으로 직접 써도 괜찮아요.' },
    ],
    hostNote: hostNotes.S16,
  },
  {
    id: 'S17',
    kicker: '2교시 · 실습 A 2/2 · 8분',
    title: 'AI가 준 문단에서 한 문장 이상을 내 말로 고쳐요',
    hostContent: [
      {
        type: 'timebox',
        goal: '지원동기·직무 강점 문단(4~5문장)⁠을 받아 내 말로 고치기',
        parts: [
          { label: '받아서 고치기', min: 6 },
          { label: '고치기 전과 후 비교', min: 2 },
        ],
      },
      {
        type: 'steps',
        items: [
          { icon: 'Type', label: '안 쓰는 단어', desc: '내 말투로 바꾸기' },
          { icon: 'MessageCircleQuestion', label: '어색한 표현', desc: '소리 내어 읽고 고치기' },
          { icon: 'CircleAlert', label: '사실과 다른 내용', desc: '지우기' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '앞에서 받은 지원동기·직무 강점 문단을 내 글로 만들어요. 더 자연스럽게 다듬고 싶으면 아래 프롬프트를 이어서 보내 보세요.' },
      { type: 'prompt', label: '말투 다듬기 프롬프트', text: PROMPT_A_POLISH },
      { type: 'h', text: '고칠 때 살펴볼 세 가지' },
      { type: 'steps', items: ['내가 평소에 안 쓰는 단어', '소리 내어 읽으면 어색한 표현', '사실과 다른 내용'] },
      { type: 'callout', tone: 'warn', title: '꼭 한 문장 이상 고쳐요', text: 'AI가 준 글을 그대로 두지 말고, 적어도 한 문장은 내 말로 바꿔 적어 보세요.' },
    ],
    hostNote: hostNotes.S17,
  },
  {
    id: 'S18',
    photo: { src: 'photos/interview.jpg', alt: '면접 자리에서 악수하는 두 사람' },
    kicker: '2교시 · 면접 준비 · 2분',
    title: '내 문단을 주면 AI가 면접 질문 3개와\n답변 뼈대를 뽑아 줘요',
    hostContent: [
      {
        type: 'chat',
        ask: '내 자기소개서 문단을 읽고 면접 질문 3개를 뽑아 줘. 답변 뼈대는 STAR 순서로.',
        answers: [
          '그 활동에서 맡은 역할은 무엇이었나요?',
          '가장 어려웠던 순간에 어떻게 행동했나요?',
          '그 경험이 이 직무에 어떻게 도움이 될까요?',
        ],
        hint: 'STAR = 상황 → 과제 → 행동 → 결과',
      },
    ],
    studentContent: [
      { type: 'p', text: '방금 고친 문단을 AI에 붙여넣고 예상 면접 질문 3개를 뽑아 봐요. 질문마다 답변 뼈대도 함께 받아요.' },
      { type: 'prompt', label: '예상 질문 + STAR 뼈대 프롬프트', text: PROMPT_QUESTIONS },
      {
        type: 'callout',
        tone: 'info',
        title: 'STAR가 뭐예요?',
        text: '면접 답변을 네 칸으로 말하는 방법이에요. 상황(언제, 어디서) → 과제(내가 해야 했던 일) → 행동(내가 한 일) → 결과(어떻게 됐고 무엇을 배웠는지).',
      },
      { type: 'p', text: '나온 질문 중에서 가장 답하기 어려운 것 하나를 골라 두세요. 다음 장에서 쓸 거예요.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S18,
  },
  {
    id: 'S19',
    kicker: '2교시 · 면접 준비 · 3분',
    title: '답변은 STAR 순서로 다듬고,\n마지막은 내 말투로 바꿔요',
    hostContent: [
      {
        type: 'cycle',
        items: [{ icon: 'Bot', label: 'AI가 질문' }, { icon: 'PenLine', label: '내가 답변 쓰기' }, { icon: 'Sparkles', label: 'STAR로 다듬기' }],
        caution: { title: '마지막 단계', text: 'AI가 다듬은 답을\n그대로 외우지 않고\n내 말투로 바꿔요.' },
      },
    ],
    studentContent: [
      { type: 'steps', items: ['질문 하나 고르기', '내 답변을 한두 줄로 먼저 쓰기', 'AI에게 STAR 순서로 정리해 달라고 하기', '나온 답을 내 말투로 한 번 더 바꾸기'] },
      { type: 'prompt', label: '답변 다듬기 프롬프트', text: PROMPT_ANSWER },
      { type: 'callout', tone: 'warn', title: '그대로 외우지 않아요', text: '면접장에서 AI 말투로 말하면 오히려 어색해요. 꼭 내 말투로 바꿔 보세요.' },
      { type: 'callout', tone: 'info', title: '3분 안에 다 못 해도 괜찮아요', text: '질문 하나만 해 봐도 충분해요. 남은 건 집에서 마저 해요.' },
    ],
    hostNote: hostNotes.S19,
  },
  {
    id: 'S20',
    kicker: '2교시 · 로드맵',
    title: '취업까지 다섯 구간, 핵심은\n자격증 + 작은 프로젝트 1개예요',
    hostContent: [{ type: 'timeline', items: ROADMAP }],
    studentContent: [
      { type: 'p', text: '지금부터 취업 전까지를 다섯 구간으로 나눠서 큰 그림을 먼저 봐요. 핵심은 두 가지예요. 내 직무에 맞는 자격증, 그리고 내가 직접 만든 작은 프로젝트 1개.' },
      {
        type: 'steps',
        items: [
          '2학년 겨울방학 (지금): 직무 자격증 준비 시작 + 나만의 AI 미니 산출물 1개 만들기 (노션 포트폴리오, 웹페이지 1장, 영상 기획서 등)',
          '3학년 1학기: 희망 직무를 좁히고 이력서와 자기소개서 초안 완성',
          '여름방학: 현장실습이나 프로젝트로 경험 쌓기. 이 경험이 자기소개서의 재료가 돼요.',
          '3학년 2학기: 모의면접과 피드백 반복, 채용 공고 찾아 지원',
          '취업 전: 서류와 면접 준비 마무리',
        ],
      },
      { type: 'h', text: '학과별 자격증 예시' },
      {
        type: 'list',
        items: [
          'IT융합정보과: 정보처리기능사',
          '글로벌경영과: 전산회계, 컴퓨터활용능력',
          '유튜브창업과·관광서비스과·스포츠마케팅과: 학과 선생님이 추천하는 직무 자격증',
        ],
      },
      { type: 'callout', tone: 'info', title: '참고해요', text: '자격증 시험과 현장실습 일정, 응시 조건은 학교와 시험마다 달라요. 담임 선생님이나 취업 담당 선생님께 확인해 보세요.' },
    ],
    hostNote: hostNotes.S20,
  },
  {
    id: 'S21',
    kicker: '2교시 · 실습 B 1/2 · 6분',
    title: '다섯 구간마다 내가 할 일을 하나씩 적어요',
    hostContent: [
      {
        type: 'timebox',
        goal: '구간마다 내가 할 구체적인 일 한 가지씩 적기',
        parts: [
          { label: '혼자 적기', min: 5 },
          { label: '짝과 나누기', min: 1 },
        ],
      },
      { type: 'timeline', items: ROADMAP, blank: true },
    ],
    studentContent: [
      { type: 'p', text: '앞에서 본 다섯 구간을 내 것으로 채워 봐요. 직접 적어도 되고, 아래 프롬프트로 AI의 제안을 받은 뒤 내 상황에 맞게 고쳐도 돼요.' },
      { type: 'prompt', label: '실습 B 프롬프트', text: PROMPT_B },
      { type: 'h', text: '내 로드맵 (종이나 메모장에 적어요)' },
      { type: 'steps', items: ['2학년 겨울방학:', '3학년 1학기:', '여름방학:', '3학년 2학기:', '취업 전:'] },
      { type: 'callout', tone: 'info', title: '겨울방학 칸은 이렇게 써 봐요', text: '예: 정보처리기능사 필기 접수하기 + 오늘 1교시에 만든 결과물을 다듬어 노션 포트폴리오에 올리기. 선배들처럼 직접 만든 결과물이 자기소개서에 쓸 프로젝트 경험이 돼요.' },
      { type: 'callout', tone: 'warn', title: 'AI의 제안은 누구에게나 비슷해요', text: '내 직무와 내 자격증 상황에 맞게 고쳐야 내 로드맵이 돼요. "언제까지 무엇을"이 보이게 적어 보세요.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S21,
  },
  {
    id: 'S22',
    kicker: '2교시 · 실습 B 2/2 · 3분',
    title: '틀린 로드맵은 없어요. 지금\u00A0적은 것이 출발점이에요',
    hostContent: [
      {
        type: 'timebox',
        goal: '내 로드맵에서 가장 중요한 한 구간을 한두 문장으로 발표하기',
        parts: [
          { label: '발표 한 명', min: 2 },
          { label: '함께 이야기', min: 1 },
        ],
      },
      { type: 'lead', text: '듣는 사람은 "나와 비슷한 점"이나 "나에게 없던 것"을 하나 찾아봐요.' },
    ],
    studentContent: [
      { type: 'p', text: '로드맵에서 가장 중요하다고 생각하는 한 구간을 한두 문장으로 발표해요. 잘 쓴 로드맵이 아니어도 괜찮아요.' },
      { type: 'h', text: '들으면서 찾아볼 것' },
      { type: 'list', items: ['나와 비슷한 점', '내 로드맵에는 없던 것'] },
      { type: 'callout', tone: 'info', title: '로드맵은 계속 바뀌어요', text: '오늘 적은 것은 완성본이 아니라 출발점이에요.' },
    ],
    hostNote: hostNotes.S22,
  },
  {
    id: 'S23',
    photo: { src: 'photos/notebook.jpg', alt: '책상 위에 펼쳐 둔 공책과 펜' },
    kicker: '2교시 · 오늘 저녁',
    title: '큰 계획보다 오늘 저녁에 할 한 가지가 먼저예요',
    hostContent: [
      {
        type: 'fill',
        prefix: '오늘 저녁,\n내가 할 한\u00A0가지는',
        examples: ['초안의 어색한 표현 하나 고치기', '경험을 더 구체적으로 적어 넣기', '예상 질문 하나에 답 써 보기'],
      },
    ],
    studentContent: [
      { type: 'p', text: '거창할 필요 없어요. 오늘 안에 할 수 있는 작은 것 하나만 정해 봐요.' },
      { type: 'list', items: ['초안을 다시 읽고 어색한 표현 하나 고치기', '아르바이트나 동아리 경험을 더 구체적으로 적어 넣기', '오늘 나온 예상 면접 질문 하나에 답 써 보기'] },
      { type: 'callout', tone: 'info', title: '짝에게 말해 봐요', text: '옆 친구에게 "나 오늘 저녁에 이거 할 거야" 한마디만 해 보세요.' },
    ],
    hostNote: hostNotes.S23,
  },
  {
    id: 'S24',
    kicker: '마무리',
    title: '세 가지를 만들었어요. 다음 한 발은 오늘 저녁이에요',
    hostContent: [
      { type: 'checks', items: ['1분 자기소개 초안', '지원동기·직무 강점 문단', '나만의 취업 로드맵'] },
      { type: 'quote', text: 'AI를 비서 삼아 작게 시작하고 고쳐 나가요', sub: '완벽하게 준비하고 시작하는 사람보다, 오늘 손에 쥐고 나가는 사람이 앞서가요.' },
    ],
    studentContent: [
      { type: 'p', text: '처음에 약속한 세 가지를 모두 만들었어요.' },
      { type: 'steps', items: ['1분 자기소개 초안', '자기소개서 지원동기·직무 강점 문단', '나만의 취업 로드맵'] },
      { type: 'callout', tone: 'info', title: '오늘 저녁 할 한 가지', text: '아까 짝에게 말한 그 한 가지를 오늘 안에 해 보세요. 작아도 괜찮아요.' },
      { type: 'p', text: '오늘 만든 초안은 메모장이나 사진으로 저장해 두세요. 다음에 고칠 때 출발점이 돼요.' },
    ],
    hostNote: hostNotes.S24,
  },
  {
    id: 'E1',
    title: '감사합니다',
    // thanks 가 있는 슬라이드는 강사 화면에서 마지막 인사 모양(큰 인사말 + 연락처 + QR)으로 그린다
    thanks: {
      label: '오늘 수업은 여기까지예요',
      sub: '나가기 전에 1분만, 만족도 조사에 답해 주세요.',
      survey: 'https://tally.so/r/2jPd5V',
      name: '서승연 선생님',
      site: 'https://syseo0107.github.io/',
      email: 'syseo0107@gmail.com',
    },
    hostContent: [],
    studentContent: [
      { type: 'p', text: '끝까지 함께해 줘서 고마워요. 오늘 만든 초안은 꼭 저장해 두세요.' },
      { type: 'h', text: '수업은 어땠나요?' },
      { type: 'links', items: [
        { label: '만족도 조사 하러 가기', desc: '1분이면 끝나요. 이름은 적지 않아요.', href: 'https://tally.so/r/2jPd5V' },
      ] },
      { type: 'h', text: '선생님에게 연락하기' },
      { type: 'links', items: [
        { label: '선생님 소개 페이지', desc: 'syseo0107.github.io', href: 'https://syseo0107.github.io/' },
        { label: '이메일 보내기', desc: 'syseo0107@gmail.com', href: 'mailto:syseo0107@gmail.com' },
      ] },
      { type: 'callout', tone: 'info', title: '이럴 때 연락해요', text: '자기소개서를 고치다 막혔을 때, AI 활용이 궁금할 때 메일을 보내 주세요.' },
    ],
    hostNote: hostNotes.E1,
  },
]
