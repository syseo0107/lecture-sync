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
3. Realtime Database의 "규칙" 탭에 `database.rules.json` 내용을 붙여넣고 게시한다. 붙여넣기 전에 아래 "강사 비밀번호" 절대로 비밀번호 두 군데를 바꾼다.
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

- **슬라이드는 강사 비밀번호가 있어야 넘길 수 있다.** 아래 "강사 비밀번호" 절을 따라 DB 규칙에 비밀번호를 넣어야 실제로 잠긴다. 넣기 전에는 강사 화면 하단에 "DB 규칙에 비밀번호가 아직 적용되지 않았습니다"라는 주의가 뜬다.
- **폰트는 인터넷에서 불러온다.** 제목은 Paperlogy, 본문은 Pretendard이고 둘 다 jsDelivr CDN을 쓴다. 인터넷이 끊기면 기기 기본 글꼴로 보인다.
- **복사 버튼은 https 주소나 localhost에서 동작한다.** 일부 앱 내 브라우저에서 막히면 버튼이 "길게 눌러 복사"로 바뀐다.

## 강사 비밀번호

수강생이 주소에 `?role=host`를 붙여도 슬라이드를 넘기지 못하게 하는 장치다. 비밀번호는 앱 코드나 이 저장소에 들어 있지 않고 Firebase DB 규칙 안에만 있다.

1. `database.rules.json`을 열어 `여기에_강사_비밀번호` 두 군데를 같은 비밀번호로 바꾼다. 영문과 숫자로 4자 이상, 공백과 `. $ # [ ] /` 는 쓸 수 없다.
2. 바꾼 내용을 Firebase 콘솔 → Realtime Database → 규칙 탭에 붙여넣고 게시한다. 비밀번호를 넣은 파일은 저장소에 올리지 않는다.
3. 강사용 주소를 열면 비밀번호를 묻는다. 맞게 넣으면 하단 표시가 "수강생 화면과 동기화 중"이 된다.

동작 방식: 강사 화면은 슬라이드 번호와 함께 `lecture/auth/<비밀번호>`에 현재 시각을 쓴다. 규칙은 그 경로에 방금 시각이 함께 쓰였을 때만 `lecture/currentSlide` 쓰기를 허용한다. `lecture/auth`는 읽을 수 없으므로 수강생은 비밀번호를 알아낼 수 없다. 입력한 비밀번호는 그 브라우저 탭을 닫을 때까지만 기억한다.

비밀번호를 바꾸려면 규칙의 두 군데를 새 값으로 바꿔 다시 게시하면 된다.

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

배포 주소 (Netlify)

| 화면 | 주소 |
| --- | --- |
| 수강생용 | https://ai-career-class.netlify.app/ |
| 강사용 | https://ai-career-class.netlify.app/?role=host |

Netlify 사이트 이름은 `ai-career-class` 이다. 처음 만들면 "팀 로그인 필요" 보호가 켜져 있어서 학생이 열 수 없다. Netlify 화면의 Project configuration → Access & security → Visitor access 에서 보호를 꺼야 한다.

`.env`나 슬라이드를 고친 뒤 다시 올리는 방법:

```bash
npm run build
```

```bash
npx netlify-cli deploy --prod --dir dist --site ai-career-class
```

두 번째 명령은 `npx netlify-cli login` 으로 한 번 로그인해 둔 뒤에 쓸 수 있다. `.env` 값은 빌드할 때 들어가므로, 값을 채운 뒤 빌드해야 실시간 동기화가 켜진다.

이 폴더가 iCloud 안에 있으면 빌드가 10분 넘게 걸릴 수 있다. 급하면 프로젝트를 iCloud 밖 폴더로 복사해서 `npm ci` 후 빌드한다.

예전 주소(GitHub Pages): https://syseo0107.github.io/lecture-sync/ . `npm run deploy` 는 이 주소(`gh-pages` 브랜치)에 올리는 명령이다.
