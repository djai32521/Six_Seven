# 🤹 식스 앤 세븐 (Six & Seven)

> **Google AI Studio · Gemini API**로 만든 무료 AR 숫자 저글링 웹 게임
> 통통 튀는 숫자 친구 **6**과 **7**을 손바닥으로 튕겨 60초 동안 저글링하세요. 웹캠이 있으면 **내 손이 그대로 라켓**(손 추적 AR), 없으면 마우스·터치·키보드로. Gemini가 **미션**을 만들고, 테마를 말하면 6·7의 **픽셀 스프라이트**를 새로 그려 줍니다.

**🔗 바로 플레이:** https://djai32521.github.io/Six_Seven/
**🧪 데모 모드(API 키 없이 모든 기능):** https://djai32521.github.io/Six_Seven/?demo

![식스 앤 세븐 게임 화면](docs/play_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 🤹 숫자 저글링 | 6으로 시작해 5번 튕기면 7이 합류. 바닥에 떨어뜨리면 하트 −1(3개), 60초 라운드 |
| 🔁 6-7 체인 | 6과 7을 번갈아 치면 체인이 오르고 4체인마다 점수 배수 +1 |
| ✋ 손 추적 AR | MediaPipe Hand Landmarker로 두 손(손바닥 중심)을 추적, 웹캠 화면 위에 숫자가 튕겨 다님. 손 움직임 속도가 공에 전달 |
| 🖱️ 대체 조작 | 마우스·손가락 위치가 곧 손, 방향키/WASD로도 이동 |
| 🎯 AI 미션 | "7을 편애하는 미션"처럼 말하면 Gemini가 미션 3~4개(종류·목표치·문구)를 **JSON**으로 생성, 게임이 진행도를 실시간 추적 |
| 🎨 AI 스프라이트 | "수박", "로봇"처럼 테마를 말하면 Gemini가 6과 7의 **팔레트 + 픽셀 행** 스프라이트를 그려 즉시 교체 |
| 🔊 효과음 | 체인이 오를수록 음이 올라가는 WebAudio 합성음 |
| 📱 모바일 · 🌐 한/영 | 반응형, `?lang=en` |
| 🔒 개인정보 | 카메라 영상은 화면에만 그려지고 전송되지 않음. API 키는 localStorage에만 저장 |

## 사용 방법

1. **🖱️ 마우스·터치로 시작** 또는 **✋ 손 추적 AR로 시작**. AR 모드에서는 두 손바닥을 카메라에 보여 주세요.
2. 숫자 아래로 손을 가져가 위로 튕겨 올리세요. 위쪽 점선(하이 존)까지 띄우면 '높이!' 카운트.
3. AI 기능을 쓰려면 [Google AI Studio](https://aistudio.google.com/apikey)에서 **Get API key**로 무료 키를 발급합니다.
4. 오른쪽 위 **API 키** 버튼에 붙여넣고 저장합니다. 모델은 기본 `gemini-4-neon`(빠름), 필요하면 `gemini-4-carbon`(최고 성능) / `gemini-helium`(가벼움) / 직접 입력.

## 핵심 코드 — Gemini가 6·7 스프라이트를 JSON으로 그리기

```js
const SPRITE = { type: "OBJECT", properties: {
  palette: { type: "ARRAY", items: { type: "STRING" } },   // "#rrggbb" 2~6개
  rows:    { type: "ARRAY", items: { type: "STRING" } } } }; // '.'=투명, '1'~'6'=팔레트
const SKIN_SCHEMA = { type: "OBJECT", properties: { name: { type: "STRING" }, cheer: { type: "STRING" }, six: SPRITE, seven: SPRITE } };
```

받은 스프라이트는 허용 문자만 남기고 최대 20×20으로 잘라(normSprite) 오프스크린 캔버스에 1px씩 찍은 뒤 `imageSmoothingEnabled=false`로 확대해 그립니다.

## 핵심 코드 — 손과 공의 충돌

```js
const rel = (b.vx - h.vx) * nx + (b.vy - h.vy) * ny;       // 손 기준 상대 속도
b.vx = b.vx - 1.9 * rel * nx + h.vx * 0.35;                // 반사 + 손 속도 일부 전달
if (ny < 0) b.vy = Math.min(b.vy, -820 - Math.max(0, -h.vy) * 0.25); // 위로 칠수록 높이
```

## 기술 스택

- HTML · CSS · JavaScript (빌드 없음, 서버 없음) · Canvas 2D · WebAudio
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe) Hand Landmarker — 버튼을 누를 때만 동적 로드
- Google Gemini API (`generateContent` + `responseSchema`), 헤더 `x-goog-api-key`
- GitHub Pages

## 로컬 실행

```bash
npx serve .   # 또는 python -m http.server
```
웹캠은 `localhost` 또는 HTTPS에서만 켜집니다.

## 시리즈

AI Studio 게임 31선 · **24편**. 이전 편 [다이노 점프](https://djai32521.github.io/Dino_Jump/) · 다음 편 수다 체스

## 라이선스

MIT © djai32521
