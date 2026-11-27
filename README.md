# lecture-sync

강사용 16:9 슬라이드와 수강생용 모바일 교안이 실시간으로 맞춰지는 웹 앱이다.
React(Vite) + Tailwind CSS + Firebase Realtime Database.

| 주소 | 화면 |
| --- | --- |
| `…/?role=host` | 강사용. 16:9 슬라이드, 방향키로 넘김, 발표 대본 토글 |
| `…/` | 수강생용. 모바일 세로 화면, 복사 버튼, 동기화 ON/OFF 스위치 |

## 바로 실행

```bash
npm install
```

```bash
npm run dev
```

`.env`가 비어 있으면 "데모 모드"로 뜬다. 같은 브라우저에서 탭 두 개(강사용, 수강생용)를 열면 동기화가 되는 것을 볼 수 있다. 다른 기기끼리 맞추려면 아래 Firebase 설정이 필요하다.

## 강사용 단축키

| 키 | 동작 |
| --- | --- |
| → / Space / PageDown | 다음 슬라이드 |
| ← / PageUp | 이전 슬라이드 |
| N | 발표 대본 열기·닫기 |
| Q | 수강생 접속 QR 열기·닫기 |
| F | 전체 화면 |

## Firebase 연결

1. [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트를 만든다.
2. 빌드 → Realtime Database → 데이터베이스 만들기. 위치는 가까운 곳(예: asia-southeast1)을 고른다.
3. Realtime Database의 "규칙" 탭에 `database.rules.json` 내용을 붙여넣고 게시한다.
4. 프로젝트 설정 → 내 앱 → 웹 앱 추가(`</>`). 표시되는 `firebaseConfig` 값을 `.env`에 옮긴다.

```
VITE_FIREBASE_API_KEY=…
VITE_FIREBASE_AUTH_DOMAIN=…
VITE_FIREBASE_DATABASE_URL=…
VITE_FIREBASE_PROJECT_ID=…
VITE_FIREBASE_APP_ID=…
```

5. 개발 서버를 다시 띄우면 하단 표시가 "수강생 화면과 동기화 중"으로 바뀐다.

동기화에 쓰는 경로는 `lecture/currentSlide` 하나이고, 값은 0부터 시작하는 슬라이드 번호다.

## 알아둘 점

- **강사 주소는 누구나 열 수 있다.** `?role=host`를 붙이면 누구든 슬라이드를 넘길 수 있고, DB 규칙도 쓰기를 열어 둔 상태다. 수강생에게는 QR(수강생 주소)만 보여 준다. 막아야 한다면 Firebase 인증을 붙여 강사 계정만 쓰게 바꿔야 한다.
- **폰트는 인터넷에서 불러온다.** 제목은 Paperlogy, 본문은 Pretendard이고 둘 다 jsDelivr CDN을 쓴다. 인터넷이 끊기면 기기 기본 글꼴로 보인다.
- **복사 버튼은 https 주소나 localhost에서 동작한다.** 일부 앱 내 브라우저에서 막히면 버튼이 "길게 눌러 복사"로 바뀐다.

## 슬라이드 고치기

`src/data/slides.js`의 배열만 고치면 된다. 필드와 블록 종류는 파일 맨 위 주석에 적혀 있다.

| 필드 | 쓰임 |
| --- | --- |
| `id` | 고유 이름 |
| `title` | 제목. 결론이 드러나는 한 문장 |
| `hostContent` | 강사용 화면의 요약·도식 블록 |
| `studentContent` | 수강생 화면의 설명·프롬프트 블록 |
| `hostNote` | 강사만 보는 발표 대본 |

## 배포

배포 주소 (GitHub Pages)

| 화면 | 주소 |
| --- | --- |
| 수강생용 | https://syseo0107.github.io/lecture-sync/ |
| 강사용 | https://syseo0107.github.io/lecture-sync/?role=host |

`.env`나 슬라이드를 고친 뒤에는 아래 명령 하나로 다시 올린다. 새로 빌드해서 `gh-pages` 브랜치에 올리고, 1분쯤 뒤 반영된다.

```bash
npm run deploy
```

`.env` 값은 빌드할 때 들어가므로, 값을 채운 뒤 배포해야 실시간 동기화가 켜진다. `vite.config.js`의 `base`가 상대 경로라서 Firebase Hosting 같은 다른 곳에 `dist/`를 올려도 된다.
