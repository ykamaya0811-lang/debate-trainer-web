const state = {
  config: null,
  messages: [],
  selectedTheme: "",
  timerId: null,
  remainingSeconds: 0,
  startedAt: null,
};

const themeBank = {
  学校: [
    "学校でAIの利用を認めるべきか",
    "制服は必要か",
    "宿題は廃止すべきか",
    "部活動は任意参加にすべきか",
    "スマホの持ち込みを認めるべきか",
  ],
  社会問題: [
    "レジ袋の有料化は続けるべきか",
    "少子化対策として現金給付を増やすべきか",
    "防犯カメラを街に増やすべきか",
    "食品ロス削減のために値引き販売を広げるべきか",
    "高齢者の運転免許返納をより強く進めるべきか",
  ],
  "仕事・面接": [
    "リモートワークを標準にすべきか",
    "面接で学歴を重視すべきか",
    "副業を全面的に認めるべきか",
    "成果主義を強めるべきか",
    "新卒一括採用は続けるべきか",
  ],
  テクノロジー: [
    "生成AIを仕事で積極的に使うべきか",
    "SNSの匿名投稿を制限すべきか",
    "子どものスマホ利用時間を法律で制限すべきか",
    "自動運転車を早く普及させるべきか",
    "AIによる採用選考を認めるべきか",
  ],
  "日常・価値観": [
    "努力は才能より重要か",
    "友人との約束より仕事を優先すべきか",
    "失敗経験は成功経験より人を成長させるか",
    "お金より時間を重視すべきか",
    "多数決は常に公平な決め方か",
  ],
  "政治・法律": [
    "選挙のインターネット投票を導入すべきか",
    "成人年齢の引き下げはよかったのか",
    "罰則を強くすれば犯罪は減るのか",
    "公共施設の利用ルールを厳しくすべきか",
    "政治家の年齢制限を設けるべきか",
  ],
  環境: [
    "再生可能エネルギーを最優先で増やすべきか",
    "プラスチック製品への規制を強めるべきか",
    "環境税を導入すべきか",
    "電気自動車への補助金を増やすべきか",
    "観光地の入場制限で自然を守るべきか",
  ],
  自由: [
    "便利さはプライバシーより優先されるべきか",
    "リーダーに一番必要なのは優しさか",
    "ルールは多い方が社会は良くなるのか",
    "評価されるためには目立つ力が必要か",
    "正しさより納得感を重視すべきか",
  ],
};

const characterOpeners = {
  冷静な弁護士: "冷静に整理します。",
  うざい評論家: "その言い方だと、少し甘いですね。",
  厳しい先生: "そこは説明が足りません。",
  陽キャの論破王: "いいですね、でもそこは詰めます。",
  王様: "よかろう、だが余は納得しておらぬ。",
  面接官: "では、根拠を深掘りします。",
  質問で詰めてくる人: "確認させてください。",
  優しいコーチ: "方向性はいいです。もう一段だけ強くしましょう。",
  悪魔の弁護士: "あえて反対側から崩します。",
};

const strengthNotes = {
  やさしい: "考えるヒントとして聞きます。",
  普通: "主張と根拠のつながりを見ます。",
  強め: "根拠不足ははっきり指摘します。",
  圧迫: "あいまいな部分はすぐ確認します。",
  ガチ論破: "論理の穴と前提の弱さを厳密に見ます。",
};

const selectors = {
  setupForm: document.querySelector("#setupForm"),
  purpose: document.querySelector("#purpose"),
  strength: document.querySelector("#strength"),
  character: document.querySelector("#character"),
  genre: document.querySelector("#genre"),
  themeInput: document.querySelector("#themeInput"),
  themeSuggestions: document.querySelector("#themeSuggestions"),
  userStance: document.querySelector("#userStance"),
  aiStance: document.querySelector("#aiStance"),
  timeLimit: document.querySelector("#timeLimit"),
  toneLevel: document.querySelector("#toneLevel"),
  activeTheme: document.querySelector("#activeTheme"),
  activeMeta: document.querySelector("#activeMeta"),
  turnCount: document.querySelector("#turnCount"),
  timerDisplay: document.querySelector("#timerDisplay"),
  conversation: document.querySelector("#conversation"),
  messageForm: document.querySelector("#messageForm"),
  messageInput: document.querySelector("#messageInput"),
  sendButton: document.querySelector("#sendButton"),
  coachButton: document.querySelector("#coachButton"),
  finishButton: document.querySelector("#finishButton"),
  coachPanel: document.querySelector("#coachPanel"),
  closeCoach: document.querySelector("#closeCoach"),
  coachContent: document.querySelector("#coachContent"),
  scorePanel: document.querySelector("#scorePanel"),
  scoreContent: document.querySelector("#scoreContent"),
  restartButton: document.querySelector("#restartButton"),
  evidenceMeter: document.querySelector("#evidenceMeter"),
  evidenceMeterText: document.querySelector("#evidenceMeterText"),
  exampleMeter: document.querySelector("#exampleMeter"),
  exampleMeterText: document.querySelector("#exampleMeterText"),
  rebuttalMeter: document.querySelector("#rebuttalMeter"),
  rebuttalMeterText: document.querySelector("#rebuttalMeterText"),
};

function getCheckedValue(name) {
  return document.querySelector(`input[name="${name}"]:checked`).value;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeText(value) {
  return value.trim().replace(/\s+/g, " ");
}

function updateThemeSource() {
  const source = getCheckedValue("themeSource");
  const aiMode = source === "ai";
  selectors.genre.style.display = aiMode ? "block" : "none";
  selectors.themeSuggestions.hidden = !aiMode;
  selectors.themeInput.placeholder = aiMode
    ? "下の候補から選ぶか、自分で修正できます"
    : "例：学校でAIの利用を認めるべきか";
  if (aiMode) {
    renderThemeSuggestions();
  }
}

function renderThemeSuggestions() {
  const genre = selectors.genre.value;
  selectors.themeSuggestions.innerHTML = "";
  themeBank[genre].forEach((theme) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-chip";
    button.textContent = theme;
    button.addEventListener("click", () => {
      selectors.themeInput.value = theme;
      state.selectedTheme = theme;
      document.querySelectorAll(".theme-chip").forEach((chip) => chip.classList.remove("is-selected"));
      button.classList.add("is-selected");
    });
    selectors.themeSuggestions.appendChild(button);
  });
}

function collectConfig() {
  const theme = normalizeText(selectors.themeInput.value) || state.selectedTheme;
  return {
    purpose: selectors.purpose.value,
    mode: getCheckedValue("mode"),
    strength: selectors.strength.value,
    themeSource: getCheckedValue("themeSource"),
    genre: selectors.genre.value,
    theme,
    character: selectors.character.value,
    timeLimit: Number(selectors.timeLimit.value),
    toneLevel: selectors.toneLevel.value,
    userStance: selectors.userStance.value,
    aiStance: selectors.aiStance.value,
  };
}

function startDebate(config) {
  state.config = config;
  state.messages = [];
  state.startedAt = Date.now();
  selectors.scorePanel.hidden = true;
  selectors.coachPanel.hidden = true;
  selectors.messageInput.disabled = false;
  selectors.sendButton.disabled = false;
  selectors.finishButton.disabled = false;
  selectors.coachButton.disabled = config.mode !== "コーチ付き練習モード";
  selectors.messageInput.value = "";
  selectors.messageInput.focus();
  selectors.activeTheme.textContent = config.theme;
  selectors.activeMeta.textContent = `${config.userStance} vs AI ${config.aiStance}・${config.mode}・${config.strength}・${config.character}`;
  selectors.conversation.innerHTML = '<div class="message-list" id="messageList"></div>';
  addMessage("system", "設定", `テーマ「${config.theme}」で開始します。あなたは${config.userStance}、AIは${config.aiStance}です。`);
  addMessage("ai", config.character, makeOpeningMessage(config));
  updateMetrics();
  startTimer(config.timeLimit);
}

function makeOpeningMessage(config) {
  const opener = characterOpeners[config.character] || "始めましょう。";
  return `${opener}\n\n反論：まず、${config.userStance}という立場には前提の確認が必要です。\n\n理由：テーマが社会制度や価値判断に関わる場合、良い面だけでなく副作用や例外も見ないと結論が弱くなります。${strengthNotes[config.strength]}\n\n質問：あなたが${config.userStance}だと考える一番強い理由は何ですか？`;
}

function addMessage(role, label, body) {
  state.messages.push({
    role,
    label,
    body,
    at: new Date().toISOString(),
  });
  renderMessages();
}

function renderMessages() {
  const list = document.querySelector("#messageList");
  if (!list) return;

  list.innerHTML = state.messages
    .map((message) => {
      const roleLabel = message.role === "user" ? "あなた" : message.label;
      return `
        <article class="message ${message.role}">
          <div class="message-role">${escapeHtml(roleLabel)}</div>
          <div class="message-body">${formatMessageBody(message.body)}</div>
        </article>
      `;
    })
    .join("");

  selectors.conversation.scrollTop = selectors.conversation.scrollHeight;
  const userTurns = state.messages.filter((message) => message.role === "user").length;
  selectors.turnCount.textContent = String(userTurns);
}

function formatMessageBody(body) {
  return escapeHtml(body)
    .replaceAll("反論：", "<strong>反論：</strong>")
    .replaceAll("理由：", "<strong>理由：</strong>")
    .replaceAll("質問：", "<strong>質問：</strong>")
    .replaceAll("おすすめ返答：", "<strong>おすすめ返答：</strong>")
    .replaceAll("狙い：", "<strong>狙い：</strong>")
    .replaceAll("別パターン：", "<strong>別パターン：</strong>")
    .replaceAll("\n", "<br>");
}

function handleUserMessage(text) {
  addMessage("user", "あなた", text);

  if (/(終了|結果を見る|ストップ|やめる)/.test(text)) {
    finishDebate();
    return;
  }

  if (/(コーチ|助けて|何を返せばいい|返答に困った)/.test(text) && state.config.mode === "コーチ付き練習モード") {
    showCoach();
    return;
  }

  const reply = makeAiReply(text, state.config);
  window.setTimeout(() => {
    addMessage("ai", state.config.character, reply);
    updateMetrics();
  }, 260);
}

function makeAiReply(userText, config) {
  const signals = analyzeUserText(userText);
  const opener = characterOpeners[config.character] || "整理します。";
  const stanceLine = makeStanceChallenge(config);
  const weakPoint = pickWeakPoint(signals, config);
  const question = makeQuestion(signals, config);
  const pressure = makePressureLine(config.strength, config.toneLevel);

  if (config.character === "質問で詰めてくる人") {
    return `${opener}\n\n反論：今の説明は、結論と根拠の間にまだ距離があります。${stanceLine}\n\n理由：${weakPoint}${pressure}\n\n質問：${question}`;
  }

  if (config.character === "面接官") {
    return `${opener}\n\n反論：回答としては方向性がありますが、面接なら具体的な経験や数字が欲しいです。\n\n理由：${weakPoint}${pressure}\n\n質問：その考えを裏づける具体例を1つ、短く説明できますか？`;
  }

  if (config.character === "王様") {
    return `${opener}\n\n反論：その主張だけで国を動かすには弱い。${stanceLine}\n\n理由：${weakPoint}${pressure}\n\n質問：反対側が一番心配する点を、どう解決するつもりだ？`;
  }

  return `${opener}\n\n反論：${stanceLine}\n\n理由：${weakPoint}${pressure}\n\n質問：${question}`;
}

function makeStanceChallenge(config) {
  const theme = config.theme;
  const aiStance = config.aiStance;
  if (aiStance.includes("反対") || aiStance.includes("否定")) {
    return `「${theme}」に対して、良い面だけで賛成するのは危険です。`;
  }
  if (aiStance.includes("賛成") || aiStance.includes("肯定")) {
    return `「${theme}」には現実的なメリットもあるので、反対だけでは説得力が足りません。`;
  }
  return `あなたの説明は判断材料としてまだ浅いです。`;
}

function analyzeUserText(text) {
  const evidenceWords = ["データ", "調査", "統計", "研究", "数字", "事実", "根拠", "理由", "なぜなら"];
  const exampleWords = ["例えば", "たとえば", "具体的", "実際", "経験", "ケース", "例"];
  const rebuttalWords = ["しかし", "一方", "ただ", "反対", "それでも", "とはいえ", "むしろ"];
  const questionWords = ["?", "？", "どう", "なぜ", "どの"];
  return {
    length: text.length,
    hasEvidence: evidenceWords.some((word) => text.includes(word)),
    hasExample: exampleWords.some((word) => text.includes(word)),
    hasRebuttal: rebuttalWords.some((word) => text.includes(word)),
    hasQuestion: questionWords.some((word) => text.includes(word)),
    hasCaution: /(断定|確認|可能性|場合|仮に|とは限らない)/.test(text),
    tooShort: text.length < 42,
  };
}

function pickWeakPoint(signals, config) {
  if (signals.tooShort) {
    return "発言が短いため、結論は見えても理由の厚みが足りません。";
  }
  if (!signals.hasEvidence) {
    return "根拠が一般論に寄っているので、相手から「何を根拠に？」と聞かれると崩れやすいです。";
  }
  if (!signals.hasExample) {
    return "抽象的な説明はありますが、具体例がないため聞き手が場面を想像しにくいです。";
  }
  if (!signals.hasRebuttal && config.strength !== "やさしい") {
    return "相手の反対意見を先に処理していないので、反論への耐性がまだ弱いです。";
  }
  if (!signals.hasCaution && /(社会問題|政治・法律|医療|科学|歴史|ニュース)/.test(config.genre)) {
    return "社会問題では断定しすぎると危険です。条件や例外を入れた方が説得力が上がります。";
  }
  return "根拠と具体例は出ていますが、結論にどう直結するのかをもう一文でつなぐと強くなります。";
}

function makeQuestion(signals, config) {
  if (signals.tooShort) {
    return "その理由を、根拠と具体例を入れてもう一度説明できますか？";
  }
  if (!signals.hasEvidence) {
    return "その主張を支える客観的な根拠は何ですか？";
  }
  if (!signals.hasExample) {
    return "具体例を1つ出すなら、どんな場面を挙げますか？";
  }
  if (!signals.hasRebuttal) {
    return `AI側の${config.aiStance}意見に対して、一番強い反論は何ですか？`;
  }
  return "その案の副作用を1つ認めたうえで、それでも自分の立場が正しいと言えますか？";
}

function makePressureLine(strength, toneLevel) {
  const sharp = toneLevel === "鋭め" ? " ここを曖昧にすると、相手に主導権を渡します。" : "";
  const map = {
    やさしい: " まずは一番言いやすい根拠から足しましょう。",
    普通: " ここを補えば、主張はかなり通りやすくなります。",
    強め: " このままだと、相手の質問に耐えにくいです。",
    圧迫: " 今のままでは、結論を言っているだけに見えます。",
    ガチ論破: " 論点、根拠、反論処理のどれかが欠けると、主張全体が崩れます。",
  };
  return `${map[strength] || ""}${sharp}`;
}

function showCoach() {
  if (!state.config || state.messages.length === 0) return;
  const lastAi = [...state.messages].reverse().find((message) => message.role === "ai");
  const coachText = makeCoachAnswer(lastAi?.body || "", state.config);
  selectors.coachContent.innerHTML = `
    <div class="coach-answer">
      <div>${formatMessageBody(coachText.recommended)}</div>
      <div>${formatMessageBody(coachText.reason)}</div>
      <div>${formatMessageBody(coachText.short)}</div>
    </div>
  `;
  selectors.coachPanel.hidden = false;
  selectors.coachPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function makeCoachAnswer(lastAiText, config) {
  const counter = config.userStance.includes("賛成") || config.userStance.includes("肯定")
    ? "私は、メリットだけでなく副作用も認めたうえで、それでも導入する価値があると考えます。"
    : "私は、目的には理解を示しますが、その方法が最善とは限らないと考えます。";

  return {
    recommended: `おすすめ返答：\n${counter} 理由は、反対側の懸念はルール設計や段階的な運用で減らせる一方、現状の課題を放置する損失もあるからです。例えば小さく試して効果と問題点を確認し、改善しながら広げれば、リスクだけを理由に止めるより現実的です。`,
    reason: `狙い：\n相手の懸念を一度認めてから、自分の立場を守る形です。正面から否定するより、冷静で説得力が出ます。`,
    short: `別パターン：\n懸念は認めます。ただ、それは反対の理由ではなく、制度設計で解くべき課題です。`,
    source: lastAiText,
  };
}

function updateMetrics() {
  const userMessages = state.messages.filter((message) => message.role === "user");
  const joined = userMessages.map((message) => message.body).join(" ");
  const evidence = scoreText(joined, ["データ", "調査", "統計", "研究", "数字", "事実", "根拠", "理由", "なぜなら"]);
  const examples = scoreText(joined, ["例えば", "たとえば", "具体的", "実際", "経験", "ケース", "例"]);
  const rebuttals = scoreText(joined, ["しかし", "一方", "ただ", "反対", "それでも", "とはいえ", "むしろ"]);
  setMeter("evidence", evidence);
  setMeter("example", examples);
  setMeter("rebuttal", rebuttals);
}

function scoreText(text, words) {
  if (!text) return 0;
  const hits = words.reduce((count, word) => count + (text.includes(word) ? 1 : 0), 0);
  const lengthBonus = Math.min(30, Math.floor(text.length / 8));
  return Math.min(100, hits * 22 + lengthBonus);
}

function setMeter(type, value) {
  selectors[`${type}Meter`].style.width = `${value}%`;
  selectors[`${type}MeterText`].textContent = `${value}%`;
}

function startTimer(seconds) {
  window.clearInterval(state.timerId);
  if (!seconds) {
    state.remainingSeconds = 0;
    selectors.timerDisplay.textContent = "--:--";
    return;
  }

  state.remainingSeconds = seconds;
  renderTimer();
  state.timerId = window.setInterval(() => {
    state.remainingSeconds -= 1;
    renderTimer();
    if (state.remainingSeconds <= 0) {
      window.clearInterval(state.timerId);
      addMessage("system", "時間終了", "制限時間になりました。評価に進みます。");
      finishDebate();
    }
  }, 1000);
}

function renderTimer() {
  const minutes = Math.floor(state.remainingSeconds / 60);
  const seconds = state.remainingSeconds % 60;
  selectors.timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function finishDebate() {
  if (!state.config) return;
  window.clearInterval(state.timerId);
  selectors.messageInput.disabled = true;
  selectors.sendButton.disabled = true;
  selectors.coachButton.disabled = true;
  selectors.finishButton.disabled = true;
  const result = evaluateDebate();
  renderScore(result);
  selectors.scorePanel.hidden = false;
  selectors.scorePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function evaluateDebate() {
  const userMessages = state.messages.filter((message) => message.role === "user");
  const joined = userMessages.map((message) => message.body).join(" ");
  const avgLength = userMessages.length ? joined.length / userMessages.length : 0;
  const evidenceScore = clamp(Math.round(scoreText(joined, ["データ", "調査", "統計", "研究", "数字", "事実", "根拠", "理由", "なぜなら"]) / 10), 1, 10);
  const exampleScore = clamp(Math.round(scoreText(joined, ["例えば", "たとえば", "具体的", "実際", "経験", "ケース", "例"]) / 10), 1, 10);
  const rebuttalScore = clamp(Math.round(scoreText(joined, ["しかし", "一方", "ただ", "反対", "それでも", "とはいえ", "むしろ"]) / 10), 1, 10);
  const logicScore = clamp(Math.round(avgLength / 18) + evidenceScore + (joined.includes("なぜなら") ? 1 : 0), 1, 10);
  const responseScore = clamp(userMessages.length + rebuttalScore, 1, 10);
  const calmScore = /(ばか|バカ|黙れ|無能|死ね|うざい)/.test(joined) ? 4 : 8 + (joined.includes("認め") ? 1 : 0);
  const clarityScore = clamp(Math.round(avgLength / 16) + (joined.includes("理由") ? 2 : 0), 1, 10);
  const persuasiveness = clamp(Math.round((logicScore + evidenceScore + exampleScore + rebuttalScore + clarityScore) / 5), 1, 10);
  const total = clamp(
    Math.round((logicScore + rebuttalScore + evidenceScore + exampleScore + responseScore + calmScore + persuasiveness + clarityScore) * 1.25),
    0,
    100
  );
  const result = total >= 76 ? "ユーザーの勝ち" : total >= 58 ? "引き分け" : "AIの勝ち";
  const best = pickBestUserLine(userMessages);

  return {
    result,
    total,
    logicScore,
    rebuttalScore,
    evidenceScore,
    exampleScore,
    responseScore,
    calmScore: clamp(calmScore, 1, 10),
    persuasiveness,
    clarityScore,
    best,
    weak: makeWeakFeedback({ evidenceScore, exampleScore, rebuttalScore, logicScore, responseScore }),
    nextReply: makeNextReply(state.config),
    advice: [
      "結論の直後に「理由は」で根拠を置く。",
      "抽象論だけで終わらせず、具体例を1つ入れる。",
      "相手の懸念を認めてから、それでも自分の立場が強い理由を返す。",
    ],
    nextThemes: themeBank[state.config.genre].filter((theme) => theme !== state.config.theme).slice(0, 3),
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pickBestUserLine(messages) {
  if (!messages.length) return "まだ評価できる発言がありません。";
  return messages
    .slice()
    .sort((a, b) => b.body.length - a.body.length)[0]
    .body;
}

function makeWeakFeedback(scores) {
  const weak = [];
  if (scores.evidenceScore < 6) weak.push("根拠が弱く、客観的な支えが不足していました。");
  if (scores.exampleScore < 6) weak.push("具体例が少なく、聞き手が状況を想像しにくいです。");
  if (scores.rebuttalScore < 6) weak.push("相手の反論を先に処理する発言が足りません。");
  if (scores.logicScore < 6) weak.push("結論と理由のつながりをもう少し明確にしましょう。");
  if (scores.responseScore < 6) weak.push("質問に対して直接答える回数を増やすと強くなります。");
  return weak.length ? weak.join(" ") : "大きな弱点は少なく、次は数字や比較を入れるとさらに強くなります。";
}

function makeNextReply(config) {
  if (config.userStance.includes("反対") || config.userStance.includes("否定")) {
    return "目的には賛成ですが、その手段が最適とは限りません。効果が確認できないまま進めると副作用の方が大きくなる可能性があります。まず小規模に検証し、根拠が出てから広げるべきです。";
  }
  return "懸念は理解できますが、それは導入そのものを否定する理由ではありません。ルール設計と段階的な運用でリスクを下げつつ、現状の課題を改善する方が現実的です。";
}

function renderScore(result) {
  selectors.scoreContent.innerHTML = `
    <div class="score-grid">
      <div class="score-tile"><span>勝敗</span><strong>${escapeHtml(result.result)}</strong></div>
      <div class="score-tile"><span>総合点</span><strong>${result.total}</strong></div>
      <div class="score-tile"><span>論理力</span><strong>${result.logicScore}/10</strong></div>
      <div class="score-tile"><span>反論力</span><strong>${result.rebuttalScore}/10</strong></div>
      <div class="score-tile"><span>根拠</span><strong>${result.evidenceScore}/10</strong></div>
      <div class="score-tile"><span>具体例</span><strong>${result.exampleScore}/10</strong></div>
      <div class="score-tile"><span>対応力</span><strong>${result.responseScore}/10</strong></div>
      <div class="score-tile"><span>冷静さ</span><strong>${result.calmScore}/10</strong></div>
    </div>
    <div class="score-card"><strong>よかった発言：</strong><br>${escapeHtml(result.best)}</div>
    <div class="score-card"><strong>弱かった部分：</strong><br>${escapeHtml(result.weak)}</div>
    <div class="score-card"><strong>次に言うべきだった反論：</strong><br>${escapeHtml(result.nextReply)}</div>
    <div class="score-card"><strong>改善アドバイス：</strong><br>${result.advice.map((item) => `・${escapeHtml(item)}`).join("<br>")}</div>
    <div class="score-card"><strong>次回おすすめテーマ：</strong><br>${result.nextThemes.map((item) => `・${escapeHtml(item)}`).join("<br>") || "・同じテーマでもう一度挑戦"}</div>
    <div class="score-card"><strong>一言コメント：</strong><br>型はできています。次は「根拠、具体例、反論処理」を一文ずつ入れるだけでかなり強くなります。</div>
  `;
}

document.querySelectorAll('input[name="themeSource"]').forEach((input) => {
  input.addEventListener("change", updateThemeSource);
});

selectors.genre.addEventListener("change", renderThemeSuggestions);

selectors.setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const config = collectConfig();
  if (!config.theme) {
    selectors.themeInput.focus();
    selectors.themeInput.placeholder = "討論テーマを入力してください";
    return;
  }
  startDebate(config);
});

selectors.messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = normalizeText(selectors.messageInput.value);
  if (!text) return;
  selectors.messageInput.value = "";
  handleUserMessage(text);
});

selectors.messageInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    selectors.messageForm.requestSubmit();
  }
});

selectors.coachButton.addEventListener("click", showCoach);
selectors.closeCoach.addEventListener("click", () => {
  selectors.coachPanel.hidden = true;
});
selectors.finishButton.addEventListener("click", finishDebate);
selectors.restartButton.addEventListener("click", () => {
  selectors.scorePanel.hidden = true;
  selectors.coachPanel.hidden = true;
  selectors.messageInput.disabled = true;
  selectors.sendButton.disabled = true;
  selectors.coachButton.disabled = true;
  selectors.finishButton.disabled = true;
  selectors.conversation.innerHTML = `
    <div class="empty-state">
      <div class="empty-visual" aria-hidden="true">
        <span class="node claim">主張</span>
        <span class="node reason">理由</span>
        <span class="node question">質問</span>
      </div>
      <h3>設定を選んで討論開始</h3>
      <p>AIが反論、理由、質問を返します。困ったらコーチボタンで次の一手を確認できます。</p>
    </div>
  `;
  selectors.activeTheme.textContent = "テーマを設定してください";
  selectors.activeMeta.textContent = "左の設定を選んで開始します。";
  selectors.turnCount.textContent = "0";
  selectors.timerDisplay.textContent = "--:--";
  setMeter("evidence", 0);
  setMeter("example", 0);
  setMeter("rebuttal", 0);
  state.config = null;
  state.messages = [];
});

updateThemeSource();
