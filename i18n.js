// 한국어(기본) / English
window.I18N = {
  ko: {
    appName: "식스 앤 세븐", tagline: "Google AI Studio · Gemini로 만든 AR 저글링", apiKey: "API 키",
    camOn: "✋ 손 추적 AR", camOff: "✋ 손 추적 끄기", score: "점수", chain: "6-7 체인", best: "최고",
    kick: "AI STUDIO 게임 · AR 숫자 저글링", heroTitle: "<em>6!</em> <em class=\"s\">7!</em> <em>6!</em> <em class=\"s\">7!</em><br>떨어뜨리지 마세요",
    heroSub: "통통 튀는 숫자 친구 6과 7을 손바닥으로 튕겨 60초 동안 저글링하세요. 6과 7을 번갈아 치면 체인 배수가 올라가요. 웹캠이 있으면 내 손이 그대로 라켓이 되는 AR 모드!",
    play: "🖱️ 마우스·터치로 시작", playCam: "✋ 손 추적 AR로 시작", camNote: "카메라 영상은 이 브라우저 화면에만 그려지고 어디에도 전송되지 않아요.",
    overKick: "라운드 종료!", again: "🔁 한 판 더",
    missionTitle: "🎯 미션", missionPh: "예: 7을 편애하는 미션, 고수용", make: "AI 생성", making: "만드는 중…",
    skinTitle: "🎨 AI 스프라이트", skinPh: "예: 수박, 로봇, 우주", draw: "그리기", drawing: "그리는 중…", skinEmpty: "테마를 적어 주세요", skinDone: "새 스킨 '{name}' 적용!",
    skinHelp: "테마를 말하면 Gemini가 6과 7의 픽셀 스프라이트(팔레트 + 픽셀 행)를 JSON으로 그려요.",
    how1: "✋ 손바닥(또는 마우스·손가락)을 숫자 아래로 → 튕기기", how2: "🔁 6 → 7 → 6 → 7 번갈아 치면 체인 배수 UP", how3: "⌨️ 방향키로도 손을 움직일 수 있어요", how4: "❤️ 바닥에 떨어뜨리면 하트 −1 (3개)",
    foot: "API 키는 이 브라우저(localStorage)에만 저장되며 Google Gemini API 외 어디에도 전송되지 않습니다.",
    keyTitle: "Gemini API 키 설정", keyHelp: "Google AI Studio(aistudio.google.com) → Get API key에서 무료로 발급받을 수 있습니다. 키가 없어도 게임은 그대로 플레이할 수 있어요.",
    model: "모델", mNeon: "gemini-4-neon — 기본 · 빠름", mCarbon: "gemini-4-carbon — 최고 성능", mHelium: "gemini-helium — 가벼움", mCustom: "직접 입력…",
    cancel: "취소", save: "저장", saved: "저장되었습니다", needKey: "AI 기능은 Gemini API 키가 필요해요 (게임은 키 없이도 플레이 가능)", fail: "실패",
    sevenArrives: "7 등장!", high: "높이!", drop: "앗!", missionDone: "미션 성공!", highZone: "▲ 하이 존",
    kJuggles: "저글링", kChain: "최대 체인", kMissions: "미션",
    camLoading: "손 추적 모델을 불러오는 중… 카메라 권한을 허용해 주세요", camReady: "✋ 두 손바닥을 화면에 보여 주세요. 손이 라켓이 돼요!", camFail: "손 추적을 켤 수 없어요. 마우스·터치·키보드로 플레이하세요",
    lang: "한국어",
    defaultMissions: { title: "기본 미션", missions: [
      { type: "juggles", target: 20, text: "총 20번 튕기기" }, { type: "alt_chain", target: 6, text: "6-7 번갈아 6체인" }, { type: "high_toss", target: 3, text: "하이 존까지 3번 띄우기" } ] },
    demoMissions: [
      { title: "세븐 편애 데이", hype: "오늘의 주인공은 럭키 세븐! 7을 아껴 주세요~ 🎤", missions: [
        { type: "seven_hits", target: 15, text: "7만 골라서 15번!" }, { type: "both_air", target: 8, text: "6·7 동시 체공 8초" }, { type: "alt_chain", target: 8, text: "질투 금지, 번갈아 8체인" } ] },
      { title: "저글링 고수 시험", hype: "손목 풀었나요? 고수만 통과하는 시험장입니다! 🔥", missions: [
        { type: "juggles", target: 45, text: "60초에 45번 튕기기" }, { type: "alt_chain", target: 14, text: "6-7-6-7… 14체인" }, { type: "no_drop", target: 30, text: "30초 무실점" }, { type: "high_toss", target: 6, text: "하이 존 6번" } ] },
      { title: "6-7 파티 타임", hype: "식스! 세븐! 다 같이 리듬 타요~ 🎉", missions: [
        { type: "alt_chain", target: 10, text: "번갈아 10체인으로 파티 시작" }, { type: "six_hits", target: 12, text: "6에게도 사랑을 12번" }, { type: "both_air", target: 10, text: "둘 다 띄워 놓고 10초" } ] },
    ],
  },
  en: {
    appName: "Six & Seven", tagline: "An AR juggling game made with Google AI Studio · Gemini", apiKey: "API key",
    camOn: "✋ Hand-tracking AR", camOff: "✋ Hands off", score: "Score", chain: "6-7 chain", best: "Best",
    kick: "AI STUDIO GAME · AR NUMBER JUGGLING", heroTitle: "<em>6!</em> <em class=\"s\">7!</em> <em>6!</em> <em class=\"s\">7!</em><br>Don't drop them",
    heroSub: "Bounce your bouncy number buddies 6 and 7 off your palms for 60 seconds. Alternate 6 and 7 to raise the chain multiplier. With a webcam, your own hands become the paddles in AR mode!",
    play: "🖱️ Start with mouse/touch", playCam: "✋ Start in hand-tracking AR", camNote: "Camera frames are drawn only on this page and never sent anywhere.",
    overKick: "ROUND OVER!", again: "🔁 One more",
    missionTitle: "🎯 Missions", missionPh: "e.g. missions that favor 7, expert mode", make: "AI create", making: "Creating…",
    skinTitle: "🎨 AI Sprites", skinPh: "e.g. watermelon, robot, space", draw: "Draw", drawing: "Drawing…", skinEmpty: "Type a theme first", skinDone: "New skin '{name}' applied!",
    skinHelp: "Name a theme and Gemini draws pixel sprites (palette + pixel rows) for 6 and 7 as JSON.",
    how1: "✋ Put your palm (or mouse/finger) under a number → bounce", how2: "🔁 Alternate 6 → 7 → 6 → 7 to raise the multiplier", how3: "⌨️ Arrow keys move the hand too", how4: "❤️ Dropping one costs a heart (3 total)",
    foot: "Your API key is stored only in this browser (localStorage) and is sent nowhere except the Google Gemini API.",
    keyTitle: "Gemini API key", keyHelp: "Get one free at Google AI Studio (aistudio.google.com) → Get API key. The game is fully playable without a key.",
    model: "Model", mNeon: "gemini-4-neon — default · fast", mCarbon: "gemini-4-carbon — most capable", mHelium: "gemini-helium — lightweight", mCustom: "Custom…",
    cancel: "Cancel", save: "Save", saved: "Saved", needKey: "AI features need a Gemini API key (the game works without one)", fail: "Failed",
    sevenArrives: "Here comes 7!", high: "HIGH!", drop: "Oops!", missionDone: "MISSION!", highZone: "▲ HIGH ZONE",
    kJuggles: "Juggles", kChain: "Best chain", kMissions: "Missions",
    camLoading: "Loading the hand model… please allow camera access", camReady: "✋ Show both palms to the camera — they're your paddles!", camFail: "Couldn't start hand tracking. Play with mouse, touch or keyboard",
    lang: "English",
    defaultMissions: { title: "Starter missions", missions: [
      { type: "juggles", target: 20, text: "Bounce 20 times" }, { type: "alt_chain", target: 6, text: "6-7 alternating chain of 6" }, { type: "high_toss", target: 3, text: "Reach the high zone 3 times" } ] },
    demoMissions: [
      { title: "Lucky Seven Day", hype: "Today's star is lucky seven! Show 7 some love~ 🎤", missions: [
        { type: "seven_hits", target: 15, text: "Hit only 7 — 15 times!" }, { type: "both_air", target: 8, text: "Keep 6 and 7 airborne 8s" }, { type: "alt_chain", target: 8, text: "No jealousy: alternate x8" } ] },
      { title: "Juggling Master Exam", hype: "Wrists warmed up? Only masters pass this one! 🔥", missions: [
        { type: "juggles", target: 45, text: "45 bounces in 60s" }, { type: "alt_chain", target: 14, text: "6-7-6-7… chain of 14" }, { type: "no_drop", target: 30, text: "30 seconds without a drop" }, { type: "high_toss", target: 6, text: "High zone 6 times" } ] },
      { title: "6-7 Party Time", hype: "Six! Seven! Everybody feel the rhythm~ 🎉", missions: [
        { type: "alt_chain", target: 10, text: "Start the party: chain of 10" }, { type: "six_hits", target: 12, text: "Show 6 some love: 12 hits" }, { type: "both_air", target: 10, text: "Both up in the air for 10s" } ] },
    ],
  },
};
