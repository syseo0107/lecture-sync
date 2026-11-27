// 교안 데이터. 슬라이드를 추가하거나 고치려면 이 배열만 손보면 된다.
// 내용은 results/교안-팀실행-4차(최종 구성).md (슬라이드 24장) 를 옮긴 것이다.
//
// 필드
//   id             고유 이름
//   kicker         제목 위 작은 글씨 (교시·순서)
//   title          슬라이드 제목. 결론이 드러나는 한 문장. 떨어지면 안 되는 말 사이는 \\u00A0(줄바꿈 없는 공백)으로 붙인다. 강사 화면에서 줄을 나눌 자리에 \\n 을 넣는다
//   hostContent    강사용 16:9 화면에 띄울 핵심 요약·도식 (블록 배열)
//   studentContent 수강생 모바일 화면에 보여줄 상세 설명과 복사용 프롬프트 (블록 배열)
//   hostNote       강사만 보는 발표 대본 (hostNotes.js 에 모아 두었다)
//   source         (선택) 수치의 출처. 강사 화면 왼쪽 아래에 작게 표시된다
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

import { hostNotes } from './hostNotes.js'

const SRC_KEDI = '교육부·한국교육개발원, 2024년 직업계고 졸업자 취업통계 (2024-11-07 발표)'
const SRC_FKI = '한국경제인협회, AI 시대 신입인재 역량 인식조사 (2025-11-10 발표). 매출 상위 1,000대 기업 중 200개사 대상'
const SRC_BOK = '한국은행 BOK 이슈노트, AI의 빠른 확산과 생산성 효과 (2025-08-18 발표). 전체 취업자 대상'

const PRIVACY = {
  type: 'callout',
  tone: 'warn',
  title: 'AI에 넣지 않는 것',
  text: '이름, 전화번호, 주소, 학번. 소속은 "OO학교 2학년"처럼 뭉뚱그려 적습니다.',
}

const ROADMAP = [
  { label: '2학년 겨울방학', desc: 'AI 도구 익히기\n자격증 준비 시작', weight: 3 },
  { label: '3학년 1학기', desc: '직무 좁히기\n자기소개서 첫 버전', weight: 5 },
  { label: '여름방학', desc: '현장실습으로\n경험 쌓기', weight: 2.4 },
  { label: '3학년 2학기', desc: '채용 공고 찾기\n면접 연습', weight: 4 },
  { label: '취업 전', desc: '서류와 면접\n준비 마무리', weight: 2.4 },
]

const PROMPT_FORMULA = '너는 [역할]이야.\n나는 [상황]이야.\n[요청]을 해 줘.\n[조건]으로 써 줘.'

const PROMPT_A = `너는 취업 담당자 역할을 해 줘. 나는 OO학교 2학년, 사무행정(또는 관련 전공)이라고만 적어줘. 아래 내 경험 4질문을 보고 1) 1분 자기소개(약 150~200자, 한 단락) 초안 하나와 2) 자기소개서 첫 문단(3~5문장) 초안 하나를 만들어줘.

내 경험 4질문:
Q1 활동(가장 열심히 한 활동): [여기에 활동 간단히 적기]
Q2 그때의 어려움: [짧게 적기]
Q3 어떻게 해결했는지: [짧게 적기]
Q4 배운 점(내가 드러날 수 있는 장점): [짧게 적기]

조건:
- 어려운 말이나 긴 문장 쓰지 마. 고등학교 2학년도 이해할 수 있게 써 줘.
- 개인정보(이름·전화번호·주소·학번 등)는 쓰지 마.
- 사실 아닌 내용을 만들어 넣지 마. (모르는 내용은 '확인 필요'로 표시)
- 자기소개서는 내 경험 중심으로, 구체적 행동 하나를 보여줘.
- 출력 형식: 먼저 '1분 자기소개:' 라고 한 줄, 다음 줄에 문장. 그 다음 '자기소개서 첫 문단:' 라고 쓰고 3~5문장.

이제 위 형식으로 초안을 만들어줘.`

const PROMPT_A_POLISH =
  '방금 만든 자기소개서 첫 문단을 너무 딱딱하지 않게, 내가 직접 말하는 것처럼 고쳐 줘.\n내가 말하지 않은 내용은 넣지 마.\n3~5문장으로 써 줘.'

const PROMPT_QUESTIONS =
  '아래는 내 자기소개서 초안이야.\n이 글을 읽은 면접관이 물어볼 것 같은 질문 5개를 뽑아 줘.\n질문마다 왜 그 질문을 하는지 한 줄씩 알려 줘.\n\n[여기에 내 초안 붙여넣기]'

const PROMPT_ANSWER =
  '면접 질문: [질문 붙여넣기]\n내 답변: [내가 쓴 답변 한두 줄]\n\n이 답변을 더 자연스럽게 고쳐 줘. 말하는 것처럼.\n내가 말하지 않은 내용은 넣지 마.'

const PROMPT_B = `너는 취업 상담사 역할을 해 줘. 나는 OO학교 2학년으로, 졸업 후 바로 취업을 목표로 하고 있어. 내가 선호하는 직무(예: 사무직 / 매장 판매 / 생산관리 등)는 [선호 직무 입력]으로 적어줘.

아래 5단계(2학년 겨울방학 → 3학년 1학기 → 여름방학 → 3학년 2학기 → 취업 전)에 대해 '내가 실제로 할 수 있는 구체적인 한 가지 행동'을 단계별로 제안해줘. 각 제안은 한 줄로, 실행 가능하고 측정 가능한 행동으로 적어줘(예: '자격증 교재 한 권 끝내기(하루 20분씩)', '이력서 첫번째 항목 초안 작성', '모의 면접 1회 참여').

조건:
- 어려운 말 쓰지 마. 고2 수준으로 알기 쉬운 문장으로 써 줘.
- 개인정보(이름·전화번호·주소·학번 등)은 쓰지 마.
- 모르는 사실을 만들어 넣지 마. 모르는 내용은 '확인 필요'로 표기해 줘.
- 출력 형식: 각 단계 번호와 한 줄 제안. 마지막에 '오늘 저녁 할 한 가지'도 한 줄로 제안해 줘.

이제 5단계와 오늘 저녁 할 한 가지를 한 줄씩 제안해줘.`

export const slides = [
  // ───────────── 1교시 ─────────────
  {
    id: 'S01',
    kicker: '1교시 · 시작',
    title: '오늘은 듣는 수업이 아니라,\n세\u00A0가지를 만들어 가는 수업입니다',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '결과물 1', title: '1분 자기소개 초안', desc: '내 경험을 재료로\nAI와 함께 만듭니다.' },
          { tag: '결과물 2', title: '자기소개서 첫 문단', desc: 'AI 초안을 내 말로 고쳐 봅니다.' },
          { tag: '결과물 3', title: '나만의 취업 로드맵', desc: '겨울방학부터 취업 전까지 할 일.' },
        ],
      },
      { type: 'lead', text: '강사 화면의 QR을 찍으면 내 폰에서 같은 내용이 따라옵니다.' },
    ],
    studentContent: [
      { type: 'p', text: '오늘 두 시간이 끝나면 아래 세 가지가 여러분 손에 남습니다.' },
      { type: 'steps', items: ['1분 자기소개 초안', '자기소개서 첫 문단', '나만의 취업 로드맵'] },
      {
        type: 'callout',
        tone: 'info',
        title: '이 화면 사용법',
        text: '강사 화면이 넘어가면 이 화면도 같이 넘어갑니다. 앞 내용을 다시 보고 싶으면 위쪽 스위치를 잠시 끄세요.',
      },
      { type: 'p', text: '먼저 옆 친구와 10초: AI를 써 본 적이 있다면 어디에 썼나요?' },
    ],
    hostNote: hostNotes.S01,
  },
  {
    id: 'S02',
    kicker: '1교시 · 채용 시장',
    title: '직업계고 졸업생의 취업\u00A0문은 이미 열려 있습니다',
    source: SRC_KEDI,
    hostContent: [
      {
        type: 'stats',
        items: [
          { value: '52.3%', label: '취업률', note: '졸업생 열 명 중 다섯 명 이상' },
          { value: '34.5%', label: '300인 이상 사업장 비중', note: '3년 연속 상승' },
          { value: '82.2%', label: '1차 유지취업률', note: '1년 뒤에도 같은 직장' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '여러분이 나가게 될 채용 시장을 실제 통계로 봅니다. 숫자를 외울 필요는 없고 흐름만 기억하면 됩니다.' },
      {
        type: 'list',
        items: [
          '취업률 52.3%: 졸업생 열 명 중 다섯 명 넘게 취업합니다.',
          '300인 이상 사업장 비중 34.5%: 규모 있는 곳에 취업하는 비율이 3년 연속 올랐습니다.',
          '1차 유지취업률 82.2%: 다음 장에서 자세히 봅니다.',
        ],
      },
      { type: 'callout', tone: 'info', title: '읽을 때 주의', text: '전국 직업계고 전체 통계라서 학교나 지역마다 차이가 있을 수 있습니다.' },
      { type: 'source', text: SRC_KEDI },
    ],
    hostNote: hostNotes.S02,
  },
  {
    id: 'S03',
    kicker: '1교시 · 채용 시장',
    title: '취업한 열\u00A0명 중 여덟\u00A0명은 1년\u00A0뒤에도 그\u00A0직장에 다닙니다',
    source: SRC_KEDI,
    hostContent: [
      { type: 'dots', total: 10, filled: 8.2, value: '82.2%', label: '1차 유지취업률\n1년 뒤에도 같은 직장에 다니는 비율' },
      { type: 'lead', text: '옆 친구와 30초: 취업하면 계속 다니고 싶은 이유, 또는 걱정되는 것 한 가지.' },
    ],
    studentContent: [
      { type: 'p', text: '"취직하고 금방 그만두는 것 아닐까?" 하는 걱정에 숫자가 답합니다.' },
      {
        type: 'callout',
        tone: 'info',
        title: '유지취업률이란',
        text: '취업하고 1년 뒤에도 같은 직장에 다니고 있는 사람의 비율입니다. 82.2%면 열 명 중 여덟 명입니다.',
      },
      { type: 'h', text: '짝 활동 30초' },
      { type: 'p', text: '옆 친구에게 물어보세요. "취업하면 계속 다니고 싶은 이유가 있어? 아니면 걱정되는 게 있어?"' },
      { type: 'source', text: SRC_KEDI },
    ],
    hostNote: hostNotes.S03,
  },
  {
    id: 'S04',
    kicker: '1교시 · 기업의 기대',
    title: '기업 열\u00A0곳 중 여덟\u00A0곳은\n신입의 AI 활용이 더 늘 것으로 봅니다',
    source: SRC_FKI,
    hostContent: [
      {
        type: 'stats',
        items: [
          { value: '39.0%', label: '지금', note: '신입 채용에서 AI 역량을 중요하게 본다' },
          { value: '82.5%', label: '앞으로 3년', note: '신입의 AI 활용 수준이 높아질 것' },
        ],
      },
      { type: 'lead', text: '큰 기업 기준의 조사입니다. 작은 회사는 다를 수 있습니다.' },
    ],
    studentContent: [
      { type: 'p', text: '여러분이 취업할 회사들은 신입에게 AI를 얼마나 기대할까요?' },
      {
        type: 'list',
        items: [
          '지금: 기업의 39.0%가 신입 채용에서 AI 역량을 중요하게 봅니다.',
          '앞으로 3년: 82.5%가 신입의 AI 활용 수준이 더 높아질 것이라고 봅니다.',
        ],
      },
      { type: 'p', text: '지금 당장 모든 회사가 요구하는 것은 아닙니다. 다만 취업하고 1~2년 안에 환경이 많이 바뀔 수 있다는 뜻입니다.' },
      {
        type: 'callout',
        tone: 'info',
        title: '읽을 때 주의',
        text: '매출이 큰 기업 200곳에 물어본 조사입니다. 고졸 채용만 따로 본 것이 아니고, 작은 회사는 다를 수 있습니다.',
      },
      { type: 'source', text: SRC_FKI },
    ],
    hostNote: hostNotes.S04,
  },
  {
    id: 'S05',
    kicker: '1교시 · 기업의 기대',
    title: '기업이 바라는 AI 실력은\n코딩이\u00A0아니라 검색·요약·초안입니다',
    source: '한국경제인협회 인식조사 (2025-11-10 발표) · 한국은행 BOK 이슈노트 (2025-08-18 발표)',
    hostContent: [
      {
        type: 'levels',
        note: '기업의 67.5%가 기대하는 범위',
        items: [
          { tag: '1단계', label: '검색 · 요약', desc: '찾고 줄이기', on: true },
          { tag: '2단계', label: '초안 작성', desc: '글의 첫 버전 뽑기', on: true },
          { tag: '3단계', label: '결과물 산출', desc: '쓸 수 있는 형태로', on: true },
        ],
      },
      { type: 'lead', text: '18~29세 취업자의 67.5%는 이미 업무에 AI를 씁니다. (한국은행)' },
    ],
    studentContent: [
      { type: 'p', text: '기업이 바라는 AI 실력은 프로그래밍이 아닙니다. 검색하고, 요약하고, 초안을 뽑는 수준입니다. 오늘 연습하는 것이 바로 그것입니다.' },
      { type: 'steps', items: ['검색 · 요약: 필요한 것을 찾고 줄이기', '초안 작성: 글의 첫 버전 뽑기', '결과물 산출: 바로 쓸 수 있는 형태로 만들기'] },
      { type: 'p', text: '한국은행 조사에서는 18~29세 취업자의 67.5%가 이미 업무에 AI를 쓰고 있고, 경력이 짧을수록 AI의 도움을 크게 받는 경향이 있었습니다.' },
      { type: 'callout', tone: 'info', title: '읽을 때 주의', text: '두 조사 모두 고졸 채용만 따로 본 것이 아닙니다. 경향일 뿐, 누구에게나 보장되는 결과는 아닙니다.' },
      { type: 'source', text: `${SRC_FKI} / ${SRC_BOK}` },
    ],
    hostNote: hostNotes.S05,
  },
  {
    id: 'S06',
    kicker: '1교시 · 직무별 활용 1/2',
    title: '문서, 데이터, 콘텐츠: 잘\u00A0묻기만\u00A0하면 되는 일들입니다',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '문서 · 이메일', title: '초안을 5초 만에', desc: '고객 안내 메일, 보고서 첫 문단' },
          { tag: '엑셀 · 데이터', title: '함수 대신 말로', desc: '표 정리, 요약, 어떤 함수를 쓸지 묻기' },
          { tag: 'SNS 콘텐츠', title: '한 달 치 주제를 한 번에', desc: '게시글 아이디어 20~30개' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '실제 직장에서 AI를 가장 많이 쓰는 장면 세 가지입니다. 대단한 기술이 아니라 잘 묻는 법이 필요합니다.' },
      {
        type: 'list',
        items: [
          '문서 · 이메일: 고객에게 보낼 안내 메일처럼 처음 쓰기 막막한 글의 초안을 받습니다.',
          '엑셀 · 데이터: 숫자가 많은 표에서 무엇을 봐야 할지, 어떤 함수를 써야 할지 묻습니다. 사무행정, 유통, 금융에서 많이 씁니다.',
          'SNS 콘텐츠: 한 달 치 게시글 주제를 한 번에 뽑습니다. 마케팅, 홍보에서 자주 씁니다.',
        ],
      },
    ],
    hostNote: hostNotes.S06,
  },
  {
    id: 'S07',
    kicker: '1교시 · 직무별 활용 2/2',
    title: '큰 기업들은 고객 응대와 서류\u00A0검토에 이미\u00A0AI를 씁니다',
    source: '기업 사례를 모은 블로그 자료(2차 인용). 수치는 각 회사의 공식 발표와 다를 수 있음',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '고객센터 · SKT', title: '답변 초안은 AI가', desc: '상담원은 확인하고 다듬습니다.' },
          { tag: '채용 · LG CNS', title: '서류 검토 시간 38% 감소', desc: 'AI 도입 이후' },
          { tag: '챗봇 · LG유플러스', title: '응대 시간 60% 감소', desc: '해외 로밍 문의' },
        ],
      },
      { type: 'lead', text: 'AI가 사람을 대신하는 것이 아니라, 사람이 더 빨리 잘하게 돕습니다.' },
    ],
    studentContent: [
      { type: 'p', text: '우리가 아는 회사들의 사례입니다. 공통점은 AI가 사람 대신 일하는 것이 아니라, 사람이 더 빠르고 정확하게 일하도록 돕는다는 점입니다.' },
      {
        type: 'list',
        items: [
          'SKT 고객센터: 고객 답변의 초안을 AI가 먼저 뽑고, 상담원이 확인하고 다듬습니다.',
          'LG CNS 채용: AI 도입 이후 서류 검토 시간이 38% 줄었습니다.',
          'LG유플러스 로밍 챗봇: 고객 응대 시간이 60% 줄었습니다.',
        ],
      },
      { type: 'source', text: '기업 사례를 모은 블로그 자료(2차 인용). 수치는 각 회사의 공식 발표와 다를 수 있습니다.' },
    ],
    hostNote: `${hostNotes.S07}\n\n[강사 메모]\n이 장의 수치(38%, 60%)는 기업 블로그가 정리한 2차 자료에서 온 것입니다. 수업 전에 원문을 확인하고, 확인이 안 되면 수치 없이 사례만 소개하세요.`,
  },
  {
    id: 'S08',
    kicker: '1교시 · 짝 활동 1분',
    title: 'AI는 내가 가고 싶은 직무에 이미 붙어 있습니다',
    hostContent: [
      {
        type: 'match',
        hint: '말로 이어 보기',
        left: { title: '내가 관심 있는 직무', items: ['사무행정', '유통 · 판매', '마케팅 · 홍보', '고객 응대'] },
        right: { title: 'AI를 쓰는 순간', items: ['메일 · 문서 초안', '표 정리 · 요약', '게시글 주제 뽑기', '답변 초안'] },
      },
    ],
    studentContent: [
      { type: 'h', text: '짝 활동 1분' },
      { type: 'p', text: '옆 친구와 두 가지만 나눠 보세요.' },
      { type: 'steps', items: ['내가 관심 있는 직무는 무엇인가요?', '그 직무에서 AI를 어느 순간에 쓸 수 있을까요?'] },
      { type: 'callout', tone: 'info', title: '이렇게 말하면 됩니다', text: '"나는 사무행정 쪽으로 가고 싶은데, 거래처에 보낼 메일 초안을 뽑는 데 쓸 것 같아."' },
      { type: 'p', text: '방금 떠올린 장면을 기억해 두세요. 2교시 실습에서 직접 써 봅니다.' },
    ],
    hostNote: hostNotes.S08,
  },
  {
    id: 'S09',
    kicker: '1교시 · 프롬프트 기초',
    title: 'AI에게 일을 시킬 때는 네\u00A0칸만 채우면 됩니다',
    hostContent: [
      {
        type: 'steps',
        joiner: '+',
        items: [
          { label: '역할', desc: '"너는 ~야"' },
          { label: '상황', desc: '"나는 ~야"' },
          { label: '요청', desc: '"~해 줘"' },
          { label: '조건', desc: '"~하게"' },
        ],
      },
      {
        type: 'compare',
        left: { title: '그냥 시키면', lines: ['"자기소개서 써줘"'] },
        right: {
          title: '네 칸을 채우면',
          lines: ['"너는 취업 담당자야. 나는 고2 사무행정 전공이야. 아르바이트 경험을 강점으로 살린 자기소개 첫 문단을 3줄로 써줘. 어려운 말 쓰지 마."'],
        },
      },
    ],
    studentContent: [
      { type: 'p', text: '결과를 바꾸는 것은 어떤 AI를 쓰느냐가 아니라 어떻게 말을 거느냐입니다. 네 칸을 채우면 같은 AI도 전혀 다른 답을 줍니다.' },
      {
        type: 'steps',
        items: ['역할: 너는 [누구]야.', '상황: 나는 [어떤 사람, 어떤 상황]이야.', '요청: [이것]을 해 줘.', '조건: [몇 줄, 쉬운 말, 표]로 써 줘.'],
      },
      { type: 'h', text: '예시' },
      {
        type: 'prompt',
        label: '네 칸을 채운 프롬프트',
        text: '너는 취업 담당자야.\n나는 고2 사무행정 전공이야.\n아르바이트 경험을 강점으로 살린 자기소개 첫 문단을 써 줘.\n3줄로, 어려운 말은 쓰지 마.',
      },
      { type: 'p', text: '이 공식은 오늘 수업 내내 씁니다.' },
    ],
    hostNote: hostNotes.S09,
  },
  {
    id: 'S10',
    kicker: '1교시 · 프롬프트 기초',
    title: 'AI를 쓸 때는 세\u00A0가지를 꼭 지킵니다',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '규칙 1', title: '개인정보는 넣지 않는다', desc: '이름 · 전화번호 · 주소 · 학번' },
          { tag: '규칙 2', title: '사실은 직접 확인한다', desc: 'AI는 틀린 내용도\n자신 있게 말합니다.' },
          { tag: '규칙 3', title: '내 말로 고친다', desc: '그대로 내면\n내 목소리가 사라집니다.' },
        ],
      },
      { type: 'lead', tone: 'warn', text: '오늘 실습에서도 이 세 가지를 그대로 지킵니다.' },
    ],
    studentContent: [
      { type: 'p', text: 'AI는 강력한 도구지만, 이 세 가지를 모르면 오히려 곤란해질 수 있습니다.' },
      {
        type: 'steps',
        items: [
          '개인정보는 넣지 않는다: 이름, 전화번호, 주소, 학번은 입력하지 않습니다.',
          '사실은 직접 확인한다: 회사 이름, 날짜, 숫자가 들어간 내용은 내가 다시 확인합니다.',
          '내 말로 고친다: AI가 써 준 글을 그대로 내지 않고 내 표현으로 다듬습니다.',
        ],
      },
      { type: 'callout', tone: 'info', title: '이렇게 쓰면 충분합니다', text: '"나는 경북에 있는 직업계고 2학년이야." 이름이 없어도 AI는 충분히 도와줍니다.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S10,
  },
  {
    id: 'S11',
    kicker: '1교시 · 미니 실습 5분',
    title: '네\u00A0칸 공식으로 업무 요청\u00A0하나를 직접 보내 봅니다',
    hostContent: [
      {
        type: 'timebox',
        goal: '관심 직무에서 필요할 것 같은 요청 하나를 네 칸으로 써서 AI에 보내기',
        parts: [
          { label: '혼자 써서 보내기', min: 3 },
          { label: '짝에게 보여주기', min: 1 },
          { label: '함께 보기', min: 1 },
        ],
      },
      { type: 'lead', text: '역할 + 상황 + 요청 + 조건. 평소 쓰던 AI를 그대로 씁니다.' },
    ],
    studentContent: [
      { type: 'p', text: '방금 배운 네 칸 공식으로 짧은 업무 요청을 직접 써서 AI에 보내 봅니다. 주제는 자유입니다. 메일 초안도 좋고 짧은 안내문도 좋습니다.' },
      { type: 'steps', items: ['3분: 혼자 써서 AI에 보내기', '1분: 짝에게 보여 주고 한 줄 피드백 주고받기', '1분: 한두 명 결과 함께 보기'] },
      { type: 'prompt', label: '네 칸 프롬프트 틀', text: PROMPT_FORMULA },
      { type: 'callout', tone: 'info', title: '도구', text: '평소 쓰던 AI를 그대로 쓰세요. 새로 가입하거나 설치하지 않습니다.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S11,
  },
  {
    id: 'S12',
    kicker: '1교시 · 정리',
    title: '1교시에 가져간 것은 세\u00A0가지입니다',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '하나', title: '채용 시장은 움직인다', desc: '취업률 52.3%,\n큰 사업장 비중 3년 연속 상승' },
          { tag: '둘', title: '기업은 AI 활용을 본다', desc: '바라는 수준은 검색 · 요약 · 초안' },
          { tag: '셋', title: 'AI는 네 칸으로 시킨다', desc: '역할 + 상황 + 요청 + 조건' },
        ],
      },
      { type: 'lead', tone: 'warn', text: '쉬는 시간 10분. 14:30에 다시 시작합니다.' },
    ],
    studentContent: [
      { type: 'steps', items: ['채용 시장은 움직이고 있습니다.', '기업은 AI 활용 능력을 점점 더 봅니다.', 'AI에게는 네 칸으로 일을 시킵니다: 역할, 상황, 요청, 조건.'] },
      { type: 'callout', tone: 'info', title: '쉬는 시간 10분', text: '14:30에 다시 시작합니다. 2교시에는 자기소개와 로드맵을 직접 만듭니다.' },
    ],
    hostNote: hostNotes.S12,
  },

  // ───────────── 2교시 ─────────────
  {
    id: 'S13',
    kicker: '2교시 · 시작',
    title: '지금부터 자기소개와 로드맵을 직접 만듭니다',
    hostContent: [
      {
        type: 'cards',
        items: [
          { tag: '실습 A · 20분', title: '1분 자기소개와 자기소개서 첫 문단', desc: '내 경험을 재료로' },
          { tag: '실습 B · 13분', title: '나만의 취업 로드맵', desc: '단계마다 할 일 한 가지' },
        ],
      },
      { type: 'lead', tone: 'warn', text: '이름 · 전화번호 · 주소 · 학번은 AI에 넣지 않습니다. "고2 사무행정 전공"처럼 씁니다.' },
    ],
    studentContent: [
      { type: 'p', text: '2교시는 실습이 중심입니다. 두 가지를 직접 만듭니다.' },
      { type: 'steps', items: ['실습 A: 1분 자기소개 초안과 자기소개서 첫 문단', '실습 B: 나만의 취업 로드맵'] },
      PRIVACY,
      { type: 'p', text: '"경북에 있는 직업계고 2학년, 사무행정 전공"처럼 쓰면 충분합니다.' },
    ],
    hostNote: hostNotes.S13,
  },
  {
    id: 'S14',
    kicker: '2교시 · 원리',
    title: 'AI가 대신 써 주는 것이 아니라, 내\u00A0경험을 정리해 줍니다',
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
      { type: 'p', text: 'AI는 재료를 가공하는 도구입니다. 재료는 여러분이 가져와야 합니다.' },
      { type: 'list', items: ['재료 없이 "자소서 써줘"라고 하면 누구나 비슷한 글이 나옵니다.', '내 경험을 넣으면 AI가 정리하고, 내가 다듬어서 나만의 글이 됩니다.'] },
      { type: 'callout', tone: 'info', title: '재료가 되는 것', text: '수업 프로젝트, 아르바이트, 동아리, 자격증 준비. 거창하지 않아도 됩니다.' },
    ],
    hostNote: hostNotes.S14,
  },
  {
    id: 'S15',
    kicker: '2교시 · 재료 꺼내기 1분',
    title: '네\u00A0가지 질문에 답하면 자기소개의 재료가 생깁니다',
    hostContent: [
      {
        type: 'cards',
        cols: 2,
        items: [
          { tag: 'Q1', title: '가장 열심히 한 활동은?', desc: '동아리 · 프로젝트 · 아르바이트 · 자격증' },
          { tag: 'Q2', title: '어떤 어려움이 있었나요?', desc: '막혔던 순간 하나' },
          { tag: 'Q3', title: '어떻게 해결했나요?', desc: '혼자든, 도움을 받았든' },
          { tag: 'Q4', title: '무엇을 배웠나요?', desc: '그 경험이 남긴 것' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '화려한 경력이 없어도 됩니다. 학교에서 한 일이면 충분합니다. 1분 동안 아래 네 가지에 짧게 답해 보세요. 메모해 두면 바로 다음 실습에 씁니다.' },
      {
        type: 'steps',
        items: [
          '최근 1~2년 사이 가장 열심히 한 활동은 무엇인가요?',
          '그때 어떤 어려움이 있었나요?',
          '그것을 어떻게 해결했나요?',
          '그 경험에서 무엇을 배웠나요?',
        ],
      },
      { type: 'callout', tone: 'info', title: '이 답이 재료입니다', text: '네 가지 답이 곧 AI에게 넣을 재료입니다.' },
    ],
    hostNote: hostNotes.S15,
  },
  {
    id: 'S16',
    kicker: '2교시 · 실습 A 1/2 · 10분',
    title: '내\u00A0경험 네\u00A0가지로 1분\u00A0자기소개 초안을 만듭니다',
    hostContent: [
      {
        type: 'timebox',
        goal: '네 가지 답을 프롬프트에 넣어 1분 자기소개(150~200자) 초안 받기',
        parts: [
          { label: '혼자 만들기', min: 7 },
          { label: '짝과 소리 내어 읽기', min: 2 },
          { label: '함께 보기', min: 1 },
        ],
      },
      { type: 'lead', text: '폰 화면의 프롬프트를 복사해 대괄호 안만 내 답으로 바꿉니다.' },
    ],
    studentContent: [
      { type: 'p', text: '아래 프롬프트를 복사해서 AI에 붙여넣고, 대괄호 [ ] 안만 방금 떠올린 내 답으로 바꾸세요. 1분 자기소개와 자기소개서 첫 문단 초안이 함께 나옵니다.' },
      { type: 'prompt', label: '실습 A 프롬프트', text: PROMPT_A },
      { type: 'steps', items: ['7분: 혼자 만들기. 마음에 안 들면 조건을 바꿔 다시 보내 보세요.', '2분: 짝과 서로 소리 내어 읽어 주기', '1분: 한 명 결과 함께 보기'] },
      PRIVACY,
      { type: 'callout', tone: 'info', title: '기기가 안 될 때', text: '네 가지 답을 보고 종이에 6~8문장으로 직접 써도 됩니다.' },
    ],
    hostNote: hostNotes.S16,
  },
  {
    id: 'S17',
    kicker: '2교시 · 실습 A 2/2 · 10분',
    title: 'AI가 준 첫\u00A0문단에서 한\u00A0문장\u00A0이상을 내\u00A0말로 고칩니다',
    hostContent: [
      {
        type: 'timebox',
        goal: '자기소개서 첫 문단(3~5문장)을 받아 내 말로 고치기',
        parts: [
          { label: '받아서 고치기', min: 8 },
          { label: '고치기 전과 후 비교', min: 2 },
        ],
      },
      {
        type: 'steps',
        items: [
          { label: '안 쓰는 단어', desc: '내 말투로 바꾸기' },
          { label: '어색한 표현', desc: '소리 내어 읽고 고치기' },
          { label: '사실과 다른 내용', desc: '지우기' },
        ],
      },
    ],
    studentContent: [
      { type: 'p', text: '앞에서 받은 자기소개서 첫 문단을 내 글로 만듭니다. 더 자연스럽게 다듬고 싶으면 아래 프롬프트를 이어서 보내세요.' },
      { type: 'prompt', label: '말투 다듬기 프롬프트', text: PROMPT_A_POLISH },
      { type: 'h', text: '고칠 때 보는 세 가지' },
      { type: 'steps', items: ['내가 평소에 안 쓰는 단어', '소리 내어 읽으면 어색한 표현', '사실과 다른 내용'] },
      { type: 'callout', tone: 'warn', title: '반드시 한 문장 이상', text: 'AI가 준 글을 그대로 두지 말고, 적어도 한 문장은 내 말로 바꿔 적으세요.' },
    ],
    hostNote: hostNotes.S17,
  },
  {
    id: 'S18',
    kicker: '2교시 · 면접 준비 · 2분',
    title: '내 초안을 주면 AI가 면접\u00A0질문을 미리 뽑아 줍니다',
    hostContent: [
      {
        type: 'chat',
        ask: '이 자기소개서를 읽은 면접관이 물어볼 것 같은 질문 5개를 뽑아 줘.',
        answers: [
          '그 활동에서 맡은 역할은 무엇이었나요?',
          '가장 어려웠던 순간은 언제였나요?',
          '어떻게 해결했는지 구체적으로 말해 주세요.',
          '그 경험이 이 일에 어떻게 도움이 될까요?',
          '다시 한다면 무엇을 다르게 하겠습니까?',
        ],
        hint: '화면의 질문은 예시입니다. 내 초안으로 직접 해 보세요.',
      },
    ],
    studentContent: [
      { type: 'p', text: '방금 고친 자기소개서 초안을 AI에 붙여넣고 예상 면접 질문을 뽑습니다. 막연하게 걱정하는 것보다 훨씬 구체적으로 준비할 수 있습니다.' },
      { type: 'prompt', label: '예상 질문 프롬프트', text: PROMPT_QUESTIONS },
      { type: 'p', text: '나온 질문 중에서 가장 답하기 어려운 것 하나를 골라 두세요. 다음 장에서 씁니다.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S18,
  },
  {
    id: 'S19',
    kicker: '2교시 · 면접 준비 · 3분',
    title: '답변은 AI와 주고받으며 다듬고,\n마지막은 내\u00A0말투로 바꿉니다',
    hostContent: [
      {
        type: 'cycle',
        items: [{ label: 'AI가 질문' }, { label: '내가 답변 쓰기' }, { label: 'AI가 다듬기' }],
        caution: { title: '마지막 단계', text: 'AI가 다듬은 답을\n그대로 외우지 않고\n내 말투로 바꿉니다.' },
      },
    ],
    studentContent: [
      { type: 'steps', items: ['질문 하나 고르기', '내 답변을 한두 줄로 먼저 쓰기', 'AI에게 더 자연스럽게 고쳐 달라고 하기', '나온 답을 내 말투로 한 번 더 바꾸기'] },
      { type: 'prompt', label: '답변 다듬기 프롬프트', text: PROMPT_ANSWER },
      { type: 'callout', tone: 'warn', title: '그대로 외우지 않기', text: '면접장에서 AI 말투로 말하면 오히려 어색합니다. 반드시 내 말투로 바꾸세요.' },
    ],
    hostNote: hostNotes.S19,
  },
  {
    id: 'S20',
    kicker: '2교시 · 로드맵',
    title: '취업까지는 다섯\u00A0구간이고, 구간마다 할\u00A0일이 다릅니다',
    hostContent: [{ type: 'timeline', items: ROADMAP }],
    studentContent: [
      { type: 'p', text: '지금부터 취업 전까지를 다섯 구간으로 나눠 큰 그림을 먼저 봅니다.' },
      {
        type: 'steps',
        items: [
          '2학년 겨울방학 (지금): AI 도구 익히기, 자격증 준비 시작, 오늘 만든 초안 다듬기',
          '3학년 1학기: 직무 좁히기, 자기소개서 첫 버전 완성',
          '여름방학: 현장실습으로 경험 쌓기. 이 경험이 자기소개서의 재료가 됩니다.',
          '3학년 2학기: 채용 공고 찾기, 면접 연습, 실제 지원',
          '취업 전: 서류와 면접 준비 마무리',
        ],
      },
      { type: 'callout', tone: 'info', title: '참고', text: '자격증 시험과 현장실습 일정은 학교마다 다릅니다. 담임 선생님이나 취업 담당 선생님께 확인하세요.' },
    ],
    hostNote: hostNotes.S20,
  },
  {
    id: 'S21',
    kicker: '2교시 · 로드맵',
    title: '큰 계획보다 오늘 저녁에 할 한\u00A0가지가 먼저입니다',
    hostContent: [
      {
        type: 'fill',
        prefix: '오늘 저녁, 내가 할 한 가지는',
        examples: ['초안의 어색한 표현 하나 고치기', '경험을 더 구체적으로 적어 넣기', '예상 질문 하나에 답 써 보기'],
      },
    ],
    studentContent: [
      { type: 'p', text: '거창할 필요가 없습니다. 오늘 안에 할 수 있는 작은 것 하나만 정합니다.' },
      { type: 'list', items: ['초안을 다시 읽고 어색한 표현 하나 고치기', '아르바이트나 동아리 경험을 더 구체적으로 적어 넣기', '오늘 나온 예상 면접 질문 하나에 답 써 보기'] },
      { type: 'callout', tone: 'info', title: '짝에게 말하기', text: '옆 친구에게 "나 오늘 저녁에 이거 할 거야" 한마디만 해 보세요.' },
    ],
    hostNote: hostNotes.S21,
  },
  {
    id: 'S22',
    kicker: '2교시 · 실습 B 1/2 · 7분',
    title: '다섯\u00A0구간마다 내가 할\u00A0일을 하나씩 적습니다',
    hostContent: [
      {
        type: 'timebox',
        goal: '구간마다 내가 할 구체적인 일 한 가지씩 적기',
        parts: [
          { label: '혼자 적기', min: 6 },
          { label: '짝과 나누기', min: 1 },
        ],
      },
      { type: 'timeline', items: ROADMAP, blank: true },
    ],
    studentContent: [
      { type: 'p', text: '앞에서 본 다섯 구간을 내 것으로 채웁니다. 직접 적어도 되고, 아래 프롬프트로 AI의 제안을 받은 뒤 내 상황에 맞게 고쳐도 됩니다.' },
      { type: 'prompt', label: '실습 B 프롬프트', text: PROMPT_B },
      { type: 'h', text: '내 로드맵 (종이나 메모장에 적기)' },
      { type: 'steps', items: ['2학년 겨울방학:', '3학년 1학기:', '여름방학:', '3학년 2학기:', '취업 전:'] },
      { type: 'callout', tone: 'warn', title: 'AI의 제안은 일반적입니다', text: '내 직무와 내 자격증 상황에 맞게 고쳐야 내 로드맵이 됩니다. "언제까지 무엇을"이 보이게 적으세요.' },
      PRIVACY,
    ],
    hostNote: hostNotes.S22,
  },
  {
    id: 'S23',
    kicker: '2교시 · 실습 B 2/2 · 6분',
    title: '틀린 로드맵은 없습니다. 지금 적은 것이 출발점입니다',
    hostContent: [
      {
        type: 'timebox',
        goal: '내 로드맵에서 가장 중요한 한 구간을 한두 문장으로 발표하기',
        parts: [
          { label: '발표 두 명', min: 4 },
          { label: '함께 이야기', min: 2 },
        ],
      },
      { type: 'lead', text: '듣는 사람은 "나와 비슷한 점"이나 "나에게 없던 것"을 하나 찾아봅니다.' },
    ],
    studentContent: [
      { type: 'p', text: '로드맵에서 가장 중요하다고 생각하는 한 구간을 한두 문장으로 발표합니다. 잘 쓴 로드맵일 필요는 없습니다.' },
      { type: 'h', text: '들으면서 찾아볼 것' },
      { type: 'list', items: ['나와 비슷한 점', '내 로드맵에는 없던 것'] },
      { type: 'callout', tone: 'info', title: '로드맵은 계속 바뀝니다', text: '오늘 적은 것은 완성본이 아니라 출발점입니다.' },
    ],
    hostNote: hostNotes.S23,
  },
  {
    id: 'S24',
    kicker: '마무리',
    title: '세\u00A0가지를 만들었습니다. 다음 한\u00A0발은 오늘 저녁입니다',
    hostContent: [
      { type: 'checks', items: ['1분 자기소개 초안', '자기소개서 첫 문단', '나만의 취업 로드맵'] },
      { type: 'quote', text: '오늘 저녁, 정해 둔 한 가지를 합니다', sub: '첫 초안은 거칠어도 됩니다. 손에 쥐고 나가는 것이 먼저입니다.' },
    ],
    studentContent: [
      { type: 'p', text: '처음에 약속한 세 가지를 모두 만들었습니다.' },
      { type: 'steps', items: ['1분 자기소개 초안', '자기소개서 첫 문단', '나만의 취업 로드맵'] },
      { type: 'callout', tone: 'info', title: '오늘 저녁 할 한 가지', text: '아까 짝에게 말한 그 한 가지를 오늘 안에 해 보세요. 작아도 됩니다.' },
      { type: 'p', text: '오늘 만든 초안은 메모장이나 사진으로 저장해 두세요. 다음에 고칠 때 출발점이 됩니다.' },
    ],
    hostNote: hostNotes.S24,
  },
]
