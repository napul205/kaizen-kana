const STORAGE_KEY = "jp_vocab_trainer_deck_v1";
const SETTINGS_KEY = "jp_vocab_trainer_settings_v1";
const ACCOUNT_STORAGE_KEY = "jp_vocab_accounts_v1";
const SIMPLE_MODE = true;

const flashcardEl = document.getElementById("flashcard");
const cardFrontEl = document.getElementById("cardFront");
const cardHintEl = document.getElementById("cardHint");
const cardSpeakBtnEl = document.getElementById("cardSpeakBtn");
const answerZoneEl = document.getElementById("answerZone");
const cardMetaEl = document.getElementById("cardMeta");

const directionSelectEl = document.getElementById("directionSelect");
const sessionFilterEl = document.getElementById("sessionFilter");
const deckFilterSelectEl = document.getElementById("deckFilterSelect");
const jlptLevelFieldEl = document.getElementById("jlptLevelField");
const jlptLevelSelectEl = document.getElementById("jlptLevelSelect");
const dailyGoalEl = document.getElementById("dailyGoal");
const studyModeSelectEl = document.getElementById("studyModeSelect");
const practiceStyleSelectEl = document.getElementById("practiceStyleSelect");
const difficultySelectEl = document.getElementById("difficultySelect");
const importPanelEl = document.getElementById("importPanel");

const statWordsEl = document.getElementById("statWords");
const statRightEl = document.getElementById("statRight");
const statWrongEl = document.getElementById("statWrong");
const statAccuracyEl = document.getElementById("statAccuracy");

const csvFileEl = document.getElementById("csvFile");
const ocrImageFilesEl = document.getElementById("ocrImageFiles");
const csvPasteEl = document.getElementById("csvPaste");
const importPasteBtnEl = document.getElementById("importPasteBtn");
const clearCardsBtnEl = document.getElementById("clearCardsBtn");
const importStatusEl = document.getElementById("importStatus");
const addHiraganaDeckBtnEl = document.getElementById("addHiraganaDeckBtn");
const addKatakanaDeckBtnEl = document.getElementById("addKatakanaDeckBtn");
const addKanjiDeckBtnEl = document.getElementById("addKanjiDeckBtn");

const exportDataBtnEl = document.getElementById("exportDataBtn");
const importProgressFileEl = document.getElementById("importProgressFile");
const bgAudioToggleBtnEl = document.getElementById("bgAudioToggleBtn");
const bgAudioNextBtnEl = document.getElementById("bgAudioNextBtn");
const bgAudioTestBtnEl = document.getElementById("bgAudioTestBtn");
const topLoadHiraganaBtnEl = document.getElementById("topLoadHiraganaBtn");
const bgAudioIntervalEl = document.getElementById("bgAudioInterval");
const bgAudioStatusEl = document.getElementById("bgAudioStatus");
const audioEngineSelectEl = document.getElementById("audioEngineSelect");
const typingQuizZoneEl = document.getElementById("typingQuizZone");
const typingAnswerInputEl = document.getElementById("typingAnswerInput");
const typingSkipBtnEl = document.getElementById("typingSkipBtn");
const typingFeedbackEl = document.getElementById("typingFeedback");
const typingMeaningHintEl = document.getElementById("typingMeaningHint");
const accountNameInputEl = document.getElementById("accountNameInput");
const accountLoginBtnEl = document.getElementById("accountLoginBtn");
const accountLogoutBtnEl = document.getElementById("accountLogoutBtn");
const accountStatusEl = document.getElementById("accountStatus");
const recordSummaryEl = document.getElementById("recordSummary");
const vocabProgressListEl = document.getElementById("vocabProgressList");

let state = {
  cards: [],
  queue: [],
  current: null,
  revealed: false,
  todayReviewed: 0,
  todayCorrect: 0,
  todayWrong: 0,
  audioRunning: false,
  audioTimer: null,
  audioQueue: [],
  voices: [],
  preferredVoice: null,
  audioReady: false,
  activeAudio: null,
  currentUser: "guest",
  mastery: {},
  records: [],
};

let accountStore = null;

let typingAutoCheckTimer = null;
let typingSubmissionLocked = false;

const JAPANESE_REGEX = /[\u3040-\u30ff\u3400-\u9fff]/;
const ENGLISH_REGEX = /[A-Za-z]/;

const HIRAGANA_DECK = [
  ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
  ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
  ["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"],
  ["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"],
  ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
  ["は", "ha"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he"], ["ほ", "ho"],
  ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
  ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"],
  ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
  ["わ", "wa"], ["を", "wo"], ["ん", "n"],

  ["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"],
  ["ざ", "za"], ["じ", "ji"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"],
  ["だ", "da"], ["ぢ", "ji"], ["づ", "zu"], ["で", "de"], ["ど", "do"],
  ["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"],
  ["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"],

  ["きゃ", "kya"], ["きゅ", "kyu"], ["きょ", "kyo"],
  ["ぎゃ", "gya"], ["ぎゅ", "gyu"], ["ぎょ", "gyo"],
  ["しゃ", "sha"], ["しゅ", "shu"], ["しょ", "sho"],
  ["じゃ", "ja"], ["じゅ", "ju"], ["じょ", "jo"],
  ["ちゃ", "cha"], ["ちゅ", "chu"], ["ちょ", "cho"],
  ["にゃ", "nya"], ["にゅ", "nyu"], ["にょ", "nyo"],
  ["ひゃ", "hya"], ["ひゅ", "hyu"], ["ひょ", "hyo"],
  ["びゃ", "bya"], ["びゅ", "byu"], ["びょ", "byo"],
  ["ぴゃ", "pya"], ["ぴゅ", "pyu"], ["ぴょ", "pyo"],
  ["みゃ", "mya"], ["みゅ", "myu"], ["みょ", "myo"],
  ["りゃ", "rya"], ["りゅ", "ryu"], ["りょ", "ryo"]
];

const KATAKANA_DECK = [
  ["ア", "a"], ["イ", "i"], ["ウ", "u"], ["エ", "e"], ["オ", "o"],
  ["カ", "ka"], ["キ", "ki"], ["ク", "ku"], ["ケ", "ke"], ["コ", "ko"],
  ["サ", "sa"], ["シ", "shi"], ["ス", "su"], ["セ", "se"], ["ソ", "so"],
  ["タ", "ta"], ["チ", "chi"], ["ツ", "tsu"], ["テ", "te"], ["ト", "to"],
  ["ナ", "na"], ["ニ", "ni"], ["ヌ", "nu"], ["ネ", "ne"], ["ノ", "no"],
  ["ハ", "ha"], ["ヒ", "hi"], ["フ", "fu"], ["ヘ", "he"], ["ホ", "ho"],
  ["マ", "ma"], ["ミ", "mi"], ["ム", "mu"], ["メ", "me"], ["モ", "mo"],
  ["ヤ", "ya"], ["ユ", "yu"], ["ヨ", "yo"],
  ["ラ", "ra"], ["リ", "ri"], ["ル", "ru"], ["レ", "re"], ["ロ", "ro"],
  ["ワ", "wa"], ["ヲ", "wo"], ["ン", "n"],

  ["ガ", "ga"], ["ギ", "gi"], ["グ", "gu"], ["ゲ", "ge"], ["ゴ", "go"],
  ["ザ", "za"], ["ジ", "ji"], ["ズ", "zu"], ["ゼ", "ze"], ["ゾ", "zo"],
  ["ダ", "da"], ["ヂ", "ji"], ["ヅ", "zu"], ["デ", "de"], ["ド", "do"],
  ["バ", "ba"], ["ビ", "bi"], ["ブ", "bu"], ["ベ", "be"], ["ボ", "bo"],
  ["パ", "pa"], ["ピ", "pi"], ["プ", "pu"], ["ペ", "pe"], ["ポ", "po"],

  ["キャ", "kya"], ["キュ", "kyu"], ["キョ", "kyo"],
  ["ギャ", "gya"], ["ギュ", "gyu"], ["ギョ", "gyo"],
  ["シャ", "sha"], ["シュ", "shu"], ["ショ", "sho"],
  ["ジャ", "ja"], ["ジュ", "ju"], ["ジョ", "jo"],
  ["チャ", "cha"], ["チュ", "chu"], ["チョ", "cho"],
  ["ニャ", "nya"], ["ニュ", "nyu"], ["ニョ", "nyo"],
  ["ヒャ", "hya"], ["ヒュ", "hyu"], ["ヒョ", "hyo"],
  ["ビャ", "bya"], ["ビュ", "byu"], ["ビョ", "byo"],
  ["ピャ", "pya"], ["ピュ", "pyu"], ["ピョ", "pyo"],
  ["ミャ", "mya"], ["ミュ", "myu"], ["ミョ", "myo"],
  ["リャ", "rya"], ["リュ", "ryu"], ["リョ", "ryo"]
];

const KANJI_DECK_N5 = [
  ["日", "day/sun"], ["月", "month/moon"], ["火", "fire"], ["水", "water"], ["木", "tree"],
  ["金", "gold/money"], ["土", "earth"], ["人", "person"], ["口", "mouth"], ["目", "eye"],
  ["耳", "ear"], ["手", "hand"], ["足", "foot"], ["山", "mountain"], ["川", "river"],
  ["田", "rice field"], ["車", "car"], ["電", "electricity"], ["学", "study"], ["校", "school"],
  ["生", "life"], ["先", "previous"], ["本", "book"], ["語", "language"], ["大", "big"],
  ["小", "small"], ["中", "middle"], ["上", "up"], ["下", "down"], ["子", "child"]
];

const KANJI_DECK_N4 = [
  ["会", "meet"], ["社", "company"], ["時", "time"], ["間", "interval"], ["毎", "every"],
  ["週", "week"], ["曜", "weekday"], ["駅", "station"], ["道", "road"], ["場", "place"],
  ["使", "use"], ["作", "make"], ["業", "business"], ["工", "construction"], ["事", "matter"],
  ["同", "same"], ["意", "meaning"], ["注", "pour"], ["旅", "travel"], ["館", "building"],
  ["図", "diagram"], ["書", "write"], ["借", "borrow"], ["返", "return"], ["病", "illness"],
  ["院", "institution"], ["薬", "medicine"], ["親", "parent"], ["兄", "older brother"], ["姉", "older sister"]
];

const INTERNET_DECK_URLS = {
  hiragana: "https://jlptcards.com/hiragana",
  katakana: "https://jlptcards.com/katakana",
  kanji: "https://jlptcards.com/jlpt-n5-flashcards",
};

const HIRAGANA_HARD_WORDS = [
  ["ありがとう", "arigatou", "thank you"],
  ["おはよう", "ohayou", "good morning"],
  ["こんばんは", "konbanwa", "good evening"],
  ["いただきます", "itadakimasu", "let's eat"],
  ["よろしく", "yoroshiku", "nice to meet you"],
  ["がっこう", "gakkou", "school"],
  ["きょうしつ", "kyoushitsu", "classroom"],
  ["じてんしゃ", "jitensha", "bicycle"],
  ["しんぶん", "shinbun", "newspaper"],
  ["とうきょう", "toukyou", "Tokyo"]
];

const HIRAGANA_HARD_WORDS_N4 = [
  ["しゅくだい", "shukudai", "homework"],
  ["じゅんび", "junbi", "preparation"],
  ["れんしゅう", "renshuu", "practice"],
  ["きんきゅう", "kinkyuu", "urgent"],
  ["けんきゅう", "kenkyuu", "research"],
  ["せいかつ", "seikatsu", "daily life"],
  ["やくそく", "yakusoku", "promise"],
  ["りょうり", "ryouri", "cooking"],
  ["しゅっぱつ", "shuppatsu", "departure"],
  ["かんこう", "kankou", "sightseeing"]
];

const KATAKANA_HARD_WORDS = [
  ["コンピューター", "konpyu-ta-", "computer"],
  ["レストラン", "resutoran", "restaurant"],
  ["スーパーマーケット", "su-pa-ma-ketto", "supermarket"],
  ["インターネット", "inta-netto", "internet"],
  ["テレビジョン", "terebijon", "television"],
  ["アメリカ", "amerika", "America"],
  ["テクノロジー", "tekunoroji-", "technology"],
  ["エレベーター", "erebe-ta-", "elevator"],
  ["カレンダー", "karenda-", "calendar"],
  ["プロジェクト", "purojekuto", "project"]
];

const KATAKANA_HARD_WORDS_N4 = [
  ["エネルギー", "enerugi-", "energy"],
  ["パスポート", "pasupo-to", "passport"],
  ["プレゼンテーション", "purezente-shon", "presentation"],
  ["コミュニケーション", "komyunike-shon", "communication"],
  ["アパートメント", "apa-tomento", "apartment"],
  ["スケジュール", "sukeju-ru", "schedule"],
  ["エンジニア", "enjinia", "engineer"],
  ["ニュース", "nyu-su", "news"],
  ["サービス", "sa-bisu", "service"],
  ["カルチャー", "karucha-", "culture"]
];

const KANJI_HARD_WORDS = [
  ["日本語", "nihongo", "Japanese language"],
  ["大学生", "daigakusei", "university student"],
  ["図書館", "toshokan", "library"],
  ["電車駅", "denshaeki", "train station"],
  ["火曜日", "kayoubi", "Tuesday"],
  ["水曜日", "suiyoubi", "Wednesday"],
  ["金曜日", "kinyoubi", "Friday"],
  ["先生方", "senseigata", "teachers"],
  ["外国人", "gaikokujin", "foreigner"],
  ["小学生", "shougakusei", "elementary student"]
];

const KANJI_HARD_WORDS_N4 = [
  ["会社員", "kaishain", "office worker"],
  ["電気屋", "denkiya", "electronics store"],
  ["図書室", "toshoshitsu", "library room"],
  ["運転手", "untenshu", "driver"],
  ["発音", "hatsuon", "pronunciation"],
  ["問題集", "mondaishuu", "workbook"],
  ["病院前", "byouinmae", "in front of hospital"],
  ["注意点", "chuuiten", "point of attention"],
  ["旅行者", "ryokousha", "traveler"],
  ["教科書", "kyoukasho", "textbook"]
];

function nowDateIso() {
  return new Date().toISOString();
}

function toDateOnlyKey(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeUsername(value) {
  return (value || "").toString().trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
}

function emptyAccountData() {
  return {
    cards: [],
    settings: null,
    mastery: {},
    records: [],
  };
}

function readAccountStore() {
  const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
  if (!raw) {
    return { lastUser: "guest", users: {} };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { lastUser: "guest", users: {} };
    }
    return {
      lastUser: parsed.lastUser || "guest",
      users: parsed.users && typeof parsed.users === "object" ? parsed.users : {},
    };
  } catch (e) {
    return { lastUser: "guest", users: {} };
  }
}

function writeAccountStore() {
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accountStore));
}

function getAccountData(username, createIfMissing = true) {
  const key = normalizeUsername(username) || "guest";
  if (!accountStore.users[key] && createIfMissing) {
    accountStore.users[key] = emptyAccountData();
  }
  return accountStore.users[key] || null;
}

function migrateLegacyDataIfNeeded() {
  if (Object.keys(accountStore.users).length) {
    return;
  }

  const legacyCardsRaw = localStorage.getItem(STORAGE_KEY);
  const legacySettingsRaw = localStorage.getItem(SETTINGS_KEY);
  let legacyCards = [];
  let legacySettings = null;

  try {
    const parsedCards = JSON.parse(legacyCardsRaw || "[]");
    if (Array.isArray(parsedCards)) {
      legacyCards = parsedCards;
    }
  } catch (e) {
    legacyCards = [];
  }

  try {
    legacySettings = JSON.parse(legacySettingsRaw || "null");
  } catch (e) {
    legacySettings = null;
  }

  accountStore.users.guest = {
    cards: legacyCards,
    settings: legacySettings,
    mastery: {},
    records: [],
  };
  accountStore.lastUser = "guest";
  writeAccountStore();
}

function renderAccountStatus() {
  if (!accountStatusEl) {
    return;
  }
  accountStatusEl.textContent = state.currentUser;
  const avatarEl = document.getElementById("authAvatar");
  if (avatarEl) {
    avatarEl.textContent = (state.currentUser || "G").charAt(0).toUpperCase();
  }
}

function renderVocabProgress() {
  if (!vocabProgressListEl || !recordSummaryEl) {
    return;
  }

  const entries = Object.values(state.mastery || {});
  const attempts = Array.isArray(state.records) ? state.records.length : 0;
  recordSummaryEl.textContent = `${attempts} attempts logged`;

  if (!entries.length) {
    vocabProgressListEl.innerHTML = '<p class="status muted">No vocabulary progress yet.</p>';
    return;
  }

  entries.sort((a, b) => {
    if ((b.level || 0) !== (a.level || 0)) {
      return (b.level || 0) - (a.level || 0);
    }
    return (b.right || 0) - (a.right || 0);
  });

  const top = entries.slice(0, 30);
  vocabProgressListEl.innerHTML = top
    .map((item) => {
      const level = Math.max(0, Math.min(5, Number(item.level || 0)));
      const pct = (level / 5) * 100;
      const label = item.japanese || "word";
      const mastered = level >= 5 ? " vocab-mastered" : "";
      return `
        <div class="vocab-box${mastered}">
          <span class="vocab-char">${label}</span>
          <span class="vocab-bar"><span class="vocab-fill" style="width:${pct}%"></span></span>
        </div>
      `;
    })
    .join("");
}

function logVocabularyResult(card, isCorrect) {
  if (!card) {
    return;
  }

  const key = `${card.japanese}__${card.answer || card.english}`;
  const current = state.mastery[key] || {
    japanese: card.japanese,
    answer: card.answer || card.english,
    level: 0,
    right: 0,
    wrong: 0,
  };

  if (isCorrect) {
    current.level = Math.min(5, Number(current.level || 0) + 1);
    current.right = Number(current.right || 0) + 1;
  } else {
    current.level = Math.max(0, Number(current.level || 0) - 1);
    current.wrong = Number(current.wrong || 0) + 1;
  }

  state.mastery[key] = current;

  state.records.push({
    at: nowDateIso(),
    japanese: card.japanese,
    answer: card.answer || card.english,
    correct: !!isCorrect,
    level: current.level,
  });

  if (state.records.length > 1000) {
    state.records = state.records.slice(-1000);
  }

  renderVocabProgress();
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) {
    return [];
  }

  const cards = [];
  for (const line of lines) {
    const parts = line.split(",");
    if (parts.length < 2) {
      continue;
    }

    const japanese = parts[0].trim();
    const english = parts.slice(1).join(",").trim();

    if (!japanese || !english) {
      continue;
    }

    if (
      (japanese.toLowerCase() === "japanese" && english.toLowerCase() === "english") ||
      (japanese.toLowerCase() === "jp" && english.toLowerCase() === "en")
    ) {
      continue;
    }

    cards.push({
      id: `${japanese}_${english}_${Math.random().toString(36).slice(2, 10)}`,
      japanese,
      english,
      answer: english,
      meaning: english,
      category: "custom",
      difficulty: inferDifficulty(japanese),
      jlptLevel: selectedJlptLevel(),
      box: 0,
      dueAt: nowDateIso(),
      intervalDays: 0,
      correct: 0,
      wrong: 0,
      reviewedAt: null,
      createdAt: nowDateIso(),
    });
  }

  return cards;
}

function saveDeck() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
  const userData = getAccountData(state.currentUser, true);
  userData.cards = state.cards;
  userData.mastery = state.mastery || {};
  userData.records = state.records || [];
  accountStore.lastUser = state.currentUser;
  writeAccountStore();
  // Sync to cloud in background (non-blocking)
  syncProgressToCloud();
}

function loadDeck() {
  const userData = getAccountData(state.currentUser, true);
  const raw = JSON.stringify(Array.isArray(userData.cards) ? userData.cards : []);
  if (!raw) {
    state.cards = [];
    state.mastery = {};
    state.records = [];
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    state.cards = Array.isArray(parsed) ? parsed : [];
    state.cards = state.cards.map((card) => ({
      ...card,
      category: card.category || "custom",
      answer: card.answer || card.english || "",
      meaning: card.meaning || card.english || "",
      difficulty: effectiveDifficulty(card),
      jlptLevel: card.jlptLevel || "n5",
    }));
    state.mastery = userData && userData.mastery && typeof userData.mastery === "object" ? userData.mastery : {};
    state.records = userData && Array.isArray(userData.records) ? userData.records : [];
  } catch (e) {
    state.cards = [];
    state.mastery = {};
    state.records = [];
  }
}

function saveSettings() {
  const payload = {
    direction: directionSelectEl.value,
    filter: sessionFilterEl.value,
    deckFilter: deckFilterSelectEl.value,
    dailyGoal: Number(dailyGoalEl.value || 80),
    dayKey: toDateOnlyKey(),
    todayReviewed: state.todayReviewed,
    todayCorrect: state.todayCorrect,
    todayWrong: state.todayWrong,
    audioIntervalSec: Number(bgAudioIntervalEl.value || 20),
    audioEngine: audioEngineSelectEl.value,
    studyMode: studyModeSelectEl.value,
    practiceStyle: practiceStyleSelectEl.value,
    difficulty: difficultySelectEl.value,
    jlptLevel: selectedJlptLevel(),
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(payload));
  const userData = getAccountData(state.currentUser, true);
  userData.settings = payload;
  userData.mastery = state.mastery || {};
  userData.records = state.records || [];
  accountStore.lastUser = state.currentUser;
  writeAccountStore();
}

function loadSettings() {
  const userData = getAccountData(state.currentUser, true);
  const raw = JSON.stringify(userData.settings || {});
  if (!raw) {
    return;
  }

  try {
    const settings = JSON.parse(raw);
    if (settings.direction) {
      directionSelectEl.value = settings.direction;
    }
    if (settings.filter) {
      sessionFilterEl.value = settings.filter;
    }
    if (settings.deckFilter) {
      deckFilterSelectEl.value = settings.deckFilter;
    }
    if (settings.dailyGoal) {
      dailyGoalEl.value = settings.dailyGoal;
    }
    if (settings.audioIntervalSec) {
      bgAudioIntervalEl.value = settings.audioIntervalSec;
    }
    if (settings.audioEngine) {
      audioEngineSelectEl.value = settings.audioEngine;
    }
    if (settings.studyMode) {
      studyModeSelectEl.value = settings.studyMode;
    }
    if (settings.practiceStyle) {
      practiceStyleSelectEl.value = settings.practiceStyle;
    }
    if (settings.difficulty) {
      difficultySelectEl.value = settings.difficulty;
    }
    if (settings.jlptLevel) {
      jlptLevelSelectEl.value = settings.jlptLevel;
    }

    if (settings.dayKey === toDateOnlyKey()) {
      state.todayReviewed = Number(settings.todayReviewed || 0);
      state.todayCorrect = Number(settings.todayCorrect || 0);
      state.todayWrong = Number(settings.todayWrong || 0);
    }
  } catch (e) {
    // Ignore malformed settings and continue with defaults.
  }
}

function applyStudyMode() {
  if (!importPanelEl) {
    return;
  }
  if (studyModeSelectEl.value === "script-only") {
    importPanelEl.classList.add("hidden");
  } else {
    importPanelEl.classList.remove("hidden");
  }
}

function applySimpleModeDefaults() {
  if (!SIMPLE_MODE) {
    return;
  }

  directionSelectEl.value = "jp-en";
  sessionFilterEl.value = "due";
  deckFilterSelectEl.value = "hiragana";
  jlptLevelSelectEl.value = jlptLevelSelectEl.value || "n5";
  studyModeSelectEl.value = "script-only";
  practiceStyleSelectEl.value = "typing";
}

function selectedScriptCategory() {
  const allowed = new Set(["hiragana", "katakana", "kanji", "vocab"]);
  return allowed.has(deckFilterSelectEl.value) ? deckFilterSelectEl.value : "hiragana";
}

function selectedJlptLevel() {
  const allowed = new Set(["n5", "n4"]);
  return allowed.has(jlptLevelSelectEl.value) ? jlptLevelSelectEl.value : "n5";
}

function updateSimpleLoadButtonLabel() {
  if (!topLoadHiraganaBtnEl) {
    return;
  }
  const script = selectedScriptCategory();
  const labelMap = {
    hiragana: "Load Hiragana",
    katakana: "Load Katakana",
    kanji: `Load Kanji (${selectedJlptLevel().toUpperCase()})`,
    vocab: "Load Vocabulary",
  };
  topLoadHiraganaBtnEl.textContent = labelMap[script] || "Load Selected Script";
}

function updateJlptVisibility() {
  if (!jlptLevelFieldEl) {
    return;
  }
  const script = selectedScriptCategory();
  const showJlpt = script === "kanji" || script === "vocab";
  jlptLevelFieldEl.classList.toggle("hidden", !showJlpt);
}

async function ensureSelectedDeckLoaded() {
  const script = selectedScriptCategory();
  let hasDeck = false;

  if (script === "kanji") {
    const level = selectedJlptLevel();
    hasDeck = state.cards.some((c) => (c.category || "custom") === "kanji" && (c.jlptLevel || "n5") === level);
  } else {
    hasDeck = state.cards.some((c) => (c.category || "custom") === script);
  }

  if (!hasDeck) {
    await loadDeckFromInternet(script);
  }
}

function applyPracticeStyle() {
  const typingMode = practiceStyleSelectEl && practiceStyleSelectEl.value === "typing";
  if (typingMode) {
    typingQuizZoneEl.classList.remove("hidden");
    answerZoneEl.classList.add("hidden");
    cardHintEl.textContent = "Type answer below";
  } else {
    typingQuizZoneEl.classList.add("hidden");
    typingFeedbackEl.textContent = "";
  }
}

function cardIsDue(card) {
  return new Date(card.dueAt) <= new Date();
}

function inferDifficulty(japaneseText) {
  const len = (japaneseText || "").replace(/\s+/g, "").length;
  if (len <= 1) {
    return "easy";
  }
  if (len <= 2) {
    return "medium";
  }
  return "hard";
}

function effectiveDifficulty(card) {
  if (!card) {
    return "medium";
  }
  if (card.difficulty === "hard") {
    return "hard";
  }
  return inferDifficulty(card.japanese);
}

function cardsByDeckFilter(cards = state.cards) {
  const filter = deckFilterSelectEl.value;
  if (filter === "all") {
    return [...cards];
  }
  return cards.filter((c) => (c.category || "custom") === filter);
}

function cardsByDifficulty(cards = state.cards) {
  const level = difficultySelectEl.value;
  if (level === "all") {
    return [...cards];
  }
  return cards.filter((c) => effectiveDifficulty(c) === level);
}

function cardsByJlptLevel(cards = state.cards) {
  const script = selectedScriptCategory();
  if (script !== "kanji" && script !== "vocab") {
    return [...cards];
  }
  const level = selectedJlptLevel();
  return cards.filter((c) => (c.jlptLevel || "n5") === level);
}

function buildQueue() {
  const filter = sessionFilterEl.value;
  let filteredCards = cardsByDifficulty(cardsByJlptLevel(cardsByDeckFilter(state.cards)));

  // Apply row picker filter for hiragana/katakana
  const allowedChars = typeof getSelectedRowChars === "function" ? getSelectedRowChars() : null;
  if (allowedChars) {
    filteredCards = filteredCards.filter((c) => {
      // Hard words (multi-char) span multiple rows; don't filter them by row
      if (effectiveDifficulty(c) === "hard") return true;
      return allowedChars.includes(c.japanese);
    });
  }

  let source;

  if (filter === "new") {
    source = filteredCards.filter((c) => c.box === 0);
  } else if (filter === "all") {
    source = [...filteredCards];
  } else {
    source = filteredCards.filter((c) => cardIsDue(c));
  }

  // Auto-rollover: if current session bucket is empty, start a fresh round from the selected deck.
  if (!source.length && filteredCards.length) {
    source = [...filteredCards];
    if (importStatusEl) {
      importStatusEl.textContent = "New session started automatically.";
    }
  }

  state.queue = shuffle(source);
}

function pickCard() {
  if (!state.queue.length) {
    buildQueue();
  }

  state.current = state.queue.pop() || null;
  state.revealed = false;
  renderCard();
}

function renderCard() {
  renderStats();
  applyPracticeStyle();

  if (!state.current) {
    flashcardEl.disabled = true;
    cardFrontEl.textContent = "No cards in this session";
    cardHintEl.textContent = "Import cards or switch filter";
    if (cardSpeakBtnEl) {
      cardSpeakBtnEl.classList.add("hidden");
    }
    cardMetaEl.textContent = "Ready when you are";
    answerZoneEl.classList.add("hidden");
    typingQuizZoneEl.classList.add("hidden");
    return;
  }

  flashcardEl.disabled = false;
  const mode = directionSelectEl.value;
  const typingMode = practiceStyleSelectEl && practiceStyleSelectEl.value === "typing";

  if (!state.revealed) {
    state.current._showJapanese = typingMode || mode === "jp-en" || (mode === "mixed" && Math.random() >= 0.5);
  }
  const showJapanese = !!state.current._showJapanese;

  if (!state.revealed) {
    cardFrontEl.textContent = showJapanese ? state.current.japanese : state.current.english;
    if (typingMode) {
      cardHintEl.textContent = state.current.meaning
        ? `Meaning: ${state.current.meaning} | Type answer below`
        : "Type answer below";
    } else {
      cardHintEl.textContent = "Tap to reveal";
    }
    if (!typingMode) {
      answerZoneEl.classList.add("hidden");
    }
  } else {
    cardFrontEl.textContent = showJapanese ? state.current.english : state.current.japanese;
    cardHintEl.textContent = "Pick your recall grade";
    if (!typingMode) {
      answerZoneEl.classList.remove("hidden");
    }
  }

  if (cardSpeakBtnEl) {
    if (!state.revealed && showJapanese) {
      cardSpeakBtnEl.classList.remove("hidden");
    } else {
      cardSpeakBtnEl.classList.add("hidden");
    }
  }

  if (typingMode) {
    typingFeedbackEl.textContent = "";
    typingAnswerInputEl.value = "";
    typingMeaningHintEl.textContent = "";
    typingAnswerInputEl.focus();
  } else {
    typingMeaningHintEl.textContent = "";
  }

  const visibleCards = cardsByDifficulty(cardsByJlptLevel(cardsByDeckFilter(state.cards)));
  const dueCount = visibleCards.filter((c) => cardIsDue(c)).length;
  cardMetaEl.textContent = `Due ${dueCount} / Total ${visibleCards.length} / Goal ${dailyGoalEl.value}`;
}

function renderStats() {
  const words = Number(state.todayReviewed || 0);
  const right = Number(state.todayCorrect || 0);
  const wrong = Number(state.todayWrong || 0);
  const accuracy = words ? Math.round((right / words) * 100) : 0;

  statWordsEl.textContent = String(words);
  statRightEl.textContent = String(right);
  statWrongEl.textContent = String(wrong);
  statAccuracyEl.textContent = `${accuracy}%`;
}

function intervalForGrade(card, grade) {
  const current = Number(card.intervalDays || 0);

  if (grade === "again") {
    return 0;
  }
  if (grade === "hard") {
    return Math.max(1, Math.round(current * 1.2) || 1);
  }
  if (grade === "good") {
    return Math.max(1, Math.round(current * 2.2) || 2);
  }
  return Math.max(2, Math.round(current * 3.2) || 4);
}

function normalizeAnswer(value) {
  return (value || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9/]/g, "");
}

function expectedAnswers(card) {
  const base = normalizeAnswer(card.answer || card.english);
  const set = new Set(base.split("/").filter(Boolean));

  const aliases = {
    shi: ["si"],
    si: ["shi"],
    chi: ["ti"],
    ti: ["chi"],
    tsu: ["tu"],
    tu: ["tsu"],
    fu: ["hu"],
    hu: ["fu"],
    ji: ["zi", "di"],
    zi: ["ji"],
    di: ["ji"],
  };

  const expanded = new Set(set);
  set.forEach((entry) => {
    (aliases[entry] || []).forEach((alt) => expanded.add(alt));
  });

  return expanded;
}

async function submitTypingAnswer() {
  if (!state.current) {
    return;
  }
  if (typingSubmissionLocked) {
    return;
  }

  typingSubmissionLocked = true;

  const answer = normalizeAnswer(typingAnswerInputEl.value);
  const accepted = expectedAnswers(state.current);
  const correct = accepted.has(answer);

  if (correct) {
    typingFeedbackEl.textContent = `Correct: ${state.current.japanese} ${state.current.english}`;
    await speakWithEngine(state.current.japanese, "");
    applyGrade("good");
  } else {
    typingFeedbackEl.textContent = `Wrong. Correct is: ${state.current.english}`;
    applyGrade("again");
  }

  typingSubmissionLocked = false;
}

function scheduleTypingAutoCheck() {
  if (!state.current || !(practiceStyleSelectEl && practiceStyleSelectEl.value === "typing")) {
    return;
  }

  const currentText = normalizeAnswer(typingAnswerInputEl.value);
  if (!currentText) {
    typingFeedbackEl.textContent = "";
    return;
  }

  if (typingAutoCheckTimer) {
    clearTimeout(typingAutoCheckTimer);
  }

  typingAutoCheckTimer = setTimeout(() => {
    if (!state.current) {
      return;
    }
    const accepted = expectedAnswers(state.current);
    if (accepted.has(normalizeAnswer(typingAnswerInputEl.value))) {
      submitTypingAnswer();
    }
  }, 220);
}

function skipTypingCard() {
  typingSubmissionLocked = false;
  typingFeedbackEl.textContent = `Skipped. Correct is: ${state.current ? state.current.english : ""}`;
  pickCard();
}

async function playCurrentWordAudio() {
  if (!state.current) {
    return;
  }

  const ok = await speakWithEngine(state.current.japanese, "");
  if (!ok) {
    typingFeedbackEl.textContent = "Could not play sound. Try again.";
  }
}

function applyGrade(grade) {
  if (!state.current) {
    return;
  }

  const card = state.current;
  const isCorrect = grade !== "again";

  card.intervalDays = intervalForGrade(card, grade);
  card.reviewedAt = nowDateIso();

  if (isCorrect) {
    card.correct = Number(card.correct || 0) + 1;
    card.box = Math.min(5, Number(card.box || 0) + (grade === "easy" ? 2 : 1));
    state.todayCorrect += 1;
  } else {
    card.wrong = Number(card.wrong || 0) + 1;
    card.box = 0;
    state.todayWrong += 1;
  }

  if (grade === "again") {
    card.dueAt = nowDateIso();
    state.queue.unshift(card);
  } else if (grade === "hard") {
    card.dueAt = addDays(new Date(), 1).toISOString();
  } else if (grade === "good") {
    card.dueAt = addDays(new Date(), card.intervalDays).toISOString();
  } else {
    card.dueAt = addDays(new Date(), card.intervalDays + 1).toISOString();
  }

  logVocabularyResult(card, isCorrect);
  state.todayReviewed += 1;
  saveDeck();
  saveSettings();
  pickCard();
}

function importCards(cards) {
  if (!cards.length) {
    importStatusEl.textContent = "No valid cards detected.";
    return;
  }

  const existing = new Set(state.cards.map((c) => `${c.japanese}__${c.english}`));
  let added = 0;

  for (const card of cards) {
    if (!card.category) {
      card.category = "custom";
    }
    card.answer = card.answer || card.english;
    card.meaning = card.meaning || card.english || "";
    card.difficulty = effectiveDifficulty(card);
    card.jlptLevel = card.jlptLevel || selectedJlptLevel();
    const k = `${card.japanese}__${card.english}`;
    if (existing.has(k)) {
      continue;
    }
    existing.add(k);
    state.cards.push(card);
    added += 1;
  }

  saveDeck();
  buildQueue();
  pickCard();

  importStatusEl.textContent = `Imported ${added} new cards. Deck size: ${state.cards.length}.`;
}

function onCsvFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const text = typeof reader.result === "string" ? reader.result : "";
    importCards(parseCsv(text));
  };
  reader.readAsText(file);
}

function parseLineToPair(line) {
  const normalized = line.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return null;
  }

  const commaParts = normalized.split(",");
  if (commaParts.length >= 2) {
    const japanese = commaParts[0].trim();
    const english = commaParts.slice(1).join(",").trim();
    if (japanese && english) {
      return { japanese, english };
    }
  }

  const hyphenParts = normalized.split(/\s+-\s+|\s+–\s+|\s+—\s+/);
  if (hyphenParts.length >= 2) {
    const japanese = hyphenParts[0].trim();
    const english = hyphenParts.slice(1).join(" - ").trim();
    if (japanese && english) {
      return { japanese, english };
    }
  }

  return null;
}

function parseOcrTextToCsvLines(text) {
  const rawLines = text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const pairs = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    const inlinePair = parseLineToPair(line);
    if (inlinePair) {
      pairs.push(inlinePair);
      continue;
    }

    const next = rawLines[i + 1];
    if (!next) {
      continue;
    }

    if (JAPANESE_REGEX.test(line) && ENGLISH_REGEX.test(next)) {
      pairs.push({ japanese: line, english: next });
      i += 1;
    }
  }

  return pairs.map((p) => `${p.japanese},${p.english}`);
}

async function handleOcrFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) {
    return;
  }

  if (typeof Tesseract === "undefined") {
    importStatusEl.textContent = "OCR library failed to load. Please refresh and try again.";
    return;
  }

  importStatusEl.textContent = `Scanning ${files.length} image(s)...`;
  const allCsvLines = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    importStatusEl.textContent = `Scanning image ${i + 1}/${files.length}: ${file.name}`;

    try {
      const result = await Tesseract.recognize(file, "jpn+eng");
      const lines = parseOcrTextToCsvLines(result.data.text || "");
      allCsvLines.push(...lines);
    } catch (e) {
      importStatusEl.textContent = `OCR failed for ${file.name}. Try a clearer image.`;
    }
  }

  if (!allCsvLines.length) {
    importStatusEl.textContent = "OCR completed but no card pairs were detected. Try higher contrast photos.";
    return;
  }

  const existingText = csvPasteEl.value.trim();
  csvPasteEl.value = existingText ? `${existingText}\n${allCsvLines.join("\n")}` : allCsvLines.join("\n");
  importStatusEl.textContent = `OCR extracted ${allCsvLines.length} candidate lines. Review text, then click Import Pasted CSV.`;
}

function exportProgress() {
  const payload = {
    exportedAt: nowDateIso(),
    cards: state.cards,
    settings: {
      direction: directionSelectEl.value,
      filter: sessionFilterEl.value,
      dailyGoal: Number(dailyGoalEl.value || 80),
      dayKey: toDateOnlyKey(),
      todayReviewed: state.todayReviewed,
      todayCorrect: state.todayCorrect,
      todayWrong: state.todayWrong,
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jp-trainer-progress-${toDateOnlyKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importProgressFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(typeof reader.result === "string" ? reader.result : "{}");
      if (!Array.isArray(data.cards)) {
        importStatusEl.textContent = "Invalid progress file format.";
        return;
      }

      state.cards = data.cards;
      if (data.settings) {
        directionSelectEl.value = data.settings.direction || directionSelectEl.value;
        sessionFilterEl.value = data.settings.filter || sessionFilterEl.value;
        dailyGoalEl.value = Number(data.settings.dailyGoal || dailyGoalEl.value);
      }

      saveDeck();
      saveSettings();
      initAudioQueue();
      buildQueue();
      pickCard();
      importStatusEl.textContent = `Progress loaded. Deck size: ${state.cards.length}.`;
    } catch (e) {
      importStatusEl.textContent = "Could not read progress file.";
    }
  };
  reader.readAsText(file);
}

function initAudioQueue() {
  state.audioQueue = shuffle(cardsByDifficulty(cardsByJlptLevel(cardsByDeckFilter(state.cards))));
}

function createPresetCards(pairs, category) {
  return pairs.map(([japanese, english]) => ({
    id: `${category}_${japanese}_${english}_${Math.random().toString(36).slice(2, 10)}`,
    japanese,
    english,
    answer: english,
    meaning: english,
    category,
    difficulty: inferDifficulty(japanese),
    jlptLevel: selectedJlptLevel(),
    box: 0,
    dueAt: nowDateIso(),
    intervalDays: 0,
    correct: 0,
    wrong: 0,
    reviewedAt: null,
    createdAt: nowDateIso(),
  }));
}

function createWordCards(pairs, category) {
  return pairs.map(([japanese, answer, meaning]) => ({
    id: `${category}_${japanese}_${answer}_${Math.random().toString(36).slice(2, 10)}`,
    japanese,
    english: answer,
    answer,
    meaning: meaning || "",
    category,
    difficulty: "hard",
    jlptLevel: selectedJlptLevel(),
    box: 0,
    dueAt: nowDateIso(),
    intervalDays: 0,
    correct: 0,
    wrong: 0,
    reviewedAt: null,
    createdAt: nowDateIso(),
  }));
}

async function fetchTextWithFallback(url) {
  const fallbackUrls = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    `https://r.jina.ai/http://${url.replace(/^https?:\/\//, "")}`,
    url,
  ];

  for (const currentUrl of fallbackUrls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(currentUrl, { signal: controller.signal });
      clearTimeout(timeout);
      if (!response.ok) {
        continue;
      }
      const text = await response.text();
      if (text && text.length > 20) {
        return text;
      }
    } catch (e) {
      // Try next fallback URL.
    }
  }

  return "";
}

function extractScriptPairsFromText(text, category) {
  const out = [];
  const seen = new Set();

  const regexByCategory = {
    hiragana: /([ぁ-んー]+)\s+([a-z]{1,6})/gi,
    katakana: /([ァ-ヶー]+)\s+([a-z]{1,6})/gi,
  };

  const regex = regexByCategory[category];
  if (!regex) {
    return out;
  }

  let match;
  while ((match = regex.exec(text)) !== null) {
    const japanese = (match[1] || "").trim();
    const english = (match[2] || "").trim().toLowerCase();
    if (!japanese || !english || english === "premium") {
      continue;
    }

    const key = `${japanese}__${english}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push([japanese, english]);
  }

  return out;
}

async function loadDeckFromInternet(category) {
  // Hiragana, Katakana, and Kanji use hardcoded built-in decks
  if (category === "hiragana" || category === "katakana" || category === "kanji") {
    addPresetDeck(category);
    importStatusEl.textContent = `Loaded built-in ${category} deck.`;
    return;
  }

  // Vocab loads from backend dictionary
  importStatusEl.textContent = `Loading ${category} from backend...`;
  
  if (isBackendEnabled()) {
    const res = await apiCall("getDictionary");
    if (res.ok && res.dictionary && res.dictionary.length > 0) {
      const level = selectedJlptLevel();
      const dictCards = res.dictionary.filter(c => c.category === "vocab" && (c.jlptLevel || "n5") === level);
      if (dictCards.length > 0) {
        importCards(dictCards);
        importStatusEl.textContent = `Loaded ${dictCards.length} vocab cards from Google Sheet Dictionary.`;
        return;
      }
    }
  }

  importStatusEl.textContent = "No vocabulary found in dictionary. Add vocab cards to your Google Sheet.";
}

function addPresetDeck(category) {
  const level = selectedJlptLevel();
  const mapping = {
    hiragana: HIRAGANA_DECK,
    katakana: KATAKANA_DECK,
    kanji: level === "n4" ? KANJI_DECK_N4 : KANJI_DECK_N5,
  };

  const pairs = mapping[category] || [];
  importCards(createPresetCards(pairs, category));

  const hardWordMapping = {
    hiragana: level === "n4" ? HIRAGANA_HARD_WORDS_N4 : HIRAGANA_HARD_WORDS,
    katakana: level === "n4" ? KATAKANA_HARD_WORDS_N4 : KATAKANA_HARD_WORDS,
    kanji: level === "n4" ? KANJI_HARD_WORDS_N4 : KANJI_HARD_WORDS,
  };
  const hardWords = hardWordMapping[category] || [];
  if (hardWords.length) {
    importCards(createWordCards(hardWords, category));
  }
}

function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function resolvePreferredVoice(voices) {
  if (!Array.isArray(voices) || !voices.length) {
    return null;
  }

  const exactJa = voices.find((v) => (v.lang || "").toLowerCase() === "ja-jp");
  if (exactJa) {
    return exactJa;
  }

  const anyJa = voices.find((v) => (v.lang || "").toLowerCase().startsWith("ja"));
  if (anyJa) {
    return anyJa;
  }

  return voices[0] || null;
}

function refreshVoices() {
  if (!speechSupported()) {
    state.audioReady = false;
    state.voices = [];
    state.preferredVoice = null;
    state.jaVoiceAvailable = false;
    if (audioEngineSelectEl.value === "browser") {
      bgAudioStatusEl.textContent = "This browser does not support Browser Voice. Use Online TTS.";
    }
    return;
  }

  const voices = window.speechSynthesis.getVoices();
  state.voices = Array.isArray(voices) ? voices : [];
  state.preferredVoice = resolvePreferredVoice(state.voices);
  state.audioReady = state.voices.length > 0;
  state.jaVoiceAvailable = state.voices.some(function (v) {
    return (v.lang || "").toLowerCase().startsWith("ja");
  });
}

function ensureVoicesLoaded() {
  return new Promise(function (resolve) {
    if (state.voices.length > 0) { resolve(); return; }
    refreshVoices();
    if (state.voices.length > 0) { resolve(); return; }
    // Voices load async in Chromium; listen for the event
    var resolved = false;
    function done() { if (!resolved) { resolved = true; refreshVoices(); resolve(); } }
    if (speechSupported()) {
      window.speechSynthesis.onvoiceschanged = done;
    }
    // Safety: don't wait forever
    setTimeout(done, 1500);
  });
}

function onlineTtsUrl(text, lang = "ja") {
  const q = encodeURIComponent(text);
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${q}`;
}

function playAudioUrl(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }

    let resolved = false;
    function done(val) {
      if (resolved) return;
      resolved = true;
      resolve(val);
    }

    try {
      if (state.activeAudio) {
        try { state.activeAudio.pause(); } catch (_) {}
        state.activeAudio = null;
      }
      const audio = new Audio();
      // Do NOT set crossOrigin - Google TTS doesn't send CORS headers
      audio.preload = "auto";
      audio.volume = 1;
      state.activeAudio = audio;

      // Safety timeout in case nothing fires
      const timeout = setTimeout(() => {
        bgAudioStatusEl.textContent = "Audio timed out.";
        done(false);
      }, 8000);

      audio.onended = () => { clearTimeout(timeout); done(true); };
      audio.onerror = () => {
        clearTimeout(timeout);
        bgAudioStatusEl.textContent = "Online TTS failed. Using Browser Voice.";
        done(false);
      };

      // Wait for enough data before playing
      audio.oncanplaythrough = () => {
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            clearTimeout(timeout);
            bgAudioStatusEl.textContent = "Browser blocked autoplay. Tap Test Sound first.";
            done(false);
          });
        }
      };

      // Set src last to start loading
      audio.src = url;
      audio.load();
    } catch (e) {
      bgAudioStatusEl.textContent = "Unable to initialize audio.";
      done(false);
    }
  });
}

async function speakOnlineTts(japaneseText, englishText) {
  if (!japaneseText) {
    return false;
  }

  const firstOk = await playAudioUrl(onlineTtsUrl(japaneseText, "ja"));
  if (!firstOk) {
    return false;
  }

  if (!englishText) {
    return true;
  }

  const secondText = `${englishText}`;
  return playAudioUrl(onlineTtsUrl(secondText, "en"));
}

function getNextAudioCard() {
  if (!state.audioQueue.length) {
    initAudioQueue();
  }
  return state.audioQueue.pop() || null;
}

async function speakJapaneseWithMeaning(japaneseText, englishText) {
  if (!japaneseText) {
    return false;
  }

  if (!speechSupported()) {
    bgAudioStatusEl.textContent = "Speech is not supported in this browser.";
    return false;
  }

  // Ensure voices are loaded (handles async Chromium loading)
  await ensureVoicesLoaded();

  window.speechSynthesis.cancel();

  const englishVoice = resolvePreferredVoice(
    state.voices.filter((v) => (v.lang || "").toLowerCase().startsWith("en"))
  );

  return new Promise((resolve) => {
    const utteranceJa = new SpeechSynthesisUtterance(japaneseText);
    utteranceJa.lang = "ja-JP";
    utteranceJa.rate = 1.1;
    utteranceJa.pitch = 1;
    utteranceJa.volume = 1;
    if (state.preferredVoice) {
      utteranceJa.voice = state.preferredVoice;
      utteranceJa.lang = state.preferredVoice.lang || utteranceJa.lang;
    }

    // Safety timeout: resolve after 5s if events never fire (some browsers)
    const safetyTimer = setTimeout(() => resolve(false), 5000);

    utteranceJa.onerror = (event) => {
      clearTimeout(safetyTimer);
      bgAudioStatusEl.textContent = `Audio error: ${event.error || "unknown"}. Check browser sound permissions.`;
      resolve(false);
    };

    utteranceJa.onend = () => {
      clearTimeout(safetyTimer);
      if (!englishText) {
        resolve(true);
        return;
      }

      const utteranceEn = new SpeechSynthesisUtterance(`${englishText}`);
      utteranceEn.lang = "en-US";
      utteranceEn.rate = 1.12;
      utteranceEn.pitch = 1;
      utteranceEn.volume = 1;
      if (englishVoice) {
        utteranceEn.voice = englishVoice;
        utteranceEn.lang = englishVoice.lang || utteranceEn.lang;
      }

      utteranceEn.onerror = () => resolve(true);
      utteranceEn.onend = () => resolve(true);
      window.speechSynthesis.speak(utteranceEn);
    };

    window.speechSynthesis.speak(utteranceJa);
  });
}

async function speakWithEngine(japaneseText, englishText) {
  const engine = audioEngineSelectEl.value;

  // Make sure voices are loaded so we know if Japanese voice is available
  if (speechSupported()) {
    await ensureVoicesLoaded();
  }

  // If user chose "browser" and we have a Japanese voice, use browser speech
  if (engine === "browser" && state.jaVoiceAvailable) {
    const spoken = await speakJapaneseWithMeaning(japaneseText, englishText);
    if (spoken) return true;
  }

  // Try online TTS (Google Translate) — best for Japanese pronunciation
  const onlineOk = await speakOnlineTts(japaneseText, englishText);
  if (onlineOk) return true;

  // Fallback: browser speech even without Japanese voice
  if (speechSupported()) {
    return speakJapaneseWithMeaning(japaneseText, englishText);
  }

  return false;
}

async function playNextAudioWord() {
  if (!state.cards.length) {
    bgAudioStatusEl.textContent = "Add cards first to start audio.";
    return;
  }
  const card = getNextAudioCard();
  if (!card) {
    return;
  }
  const started = await speakWithEngine(card.japanese, card.english);
  if (started) {
    bgAudioStatusEl.textContent = `Playing: ${card.japanese} (${card.english})`;
  }
}

function stopBackgroundAudio() {
  state.audioRunning = false;
  if (state.audioTimer) {
    clearInterval(state.audioTimer);
    state.audioTimer = null;
  }
  window.speechSynthesis.cancel();
  if (state.activeAudio) {
    state.activeAudio.pause();
    state.activeAudio = null;
  }
  bgAudioToggleBtnEl.textContent = "Start Background Audio";
  bgAudioStatusEl.textContent = "Audio is stopped";
}

function startBackgroundAudio() {
  if (!state.cards.length) {
    bgAudioStatusEl.textContent = "Import cards first.";
    return;
  }

  if (audioEngineSelectEl.value === "browser" && !speechSupported()) {
    bgAudioStatusEl.textContent = "Speech synthesis not available in this browser.";
    return;
  }

  refreshVoices();

  const intervalSec = Math.max(3, Number(bgAudioIntervalEl.value || 20));
  bgAudioIntervalEl.value = intervalSec;
  state.audioRunning = true;
  bgAudioToggleBtnEl.textContent = "Stop Background Audio";

  playNextAudioWord();

  if (state.audioTimer) {
    clearInterval(state.audioTimer);
  }
  state.audioTimer = setInterval(playNextAudioWord, intervalSec * 1000);
  saveSettings();
}

function toggleBackgroundAudio() {
  if (state.audioRunning) {
    stopBackgroundAudio();
  } else {
    startBackgroundAudio();
  }
}

async function testSound() {
  const sampleJp = state.current ? state.current.japanese : "ねこ";
  const sampleEn = state.current ? state.current.english : "cat";
  const ok = await speakWithEngine(sampleJp, sampleEn);
  if (ok) {
    bgAudioStatusEl.textContent = `Test sound played: ${sampleJp} ${sampleEn}`;
  } else {
    bgAudioStatusEl.textContent = "Test failed. Try Online TTS and click Test Sound again.";
  }
}

function clearDeck() {
  const ok = window.confirm("Clear all cards and progress?");
  if (!ok) {
    return;
  }

  stopBackgroundAudio();
  state.cards = [];
  state.queue = [];
  state.current = null;
  state.mastery = {};
  state.records = [];
  state.todayReviewed = 0;
  state.todayCorrect = 0;
  state.todayWrong = 0;
  saveDeck();
  saveSettings();
  renderCard();
  renderVocabProgress();
  importStatusEl.textContent = "Deck cleared.";
}

function switchAccount(username) {
  const normalized = normalizeUsername(username) || "guest";
  state.currentUser = normalized;
  accountStore.lastUser = normalized;
  getAccountData(normalized, true);
  writeAccountStore();

  loadDeck();
  loadSettings();
  applySimpleModeDefaults();
  applyStudyMode();
  applyPracticeStyle();
  updateJlptVisibility();
  updateSimpleLoadButtonLabel();
  initAudioQueue();
  renderStats();
  renderVocabProgress();
  renderAccountStatus();
  if (accountNameInputEl) {
    accountNameInputEl.value = normalized;
  }
  saveSettings();
  blockPractice();
}

flashcardEl.addEventListener("click", (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.id === "cardSpeakBtn") {
    event.preventDefault();
    playCurrentWordAudio();
    return;
  }
  if (!state.current) {
    return;
  }
  if (practiceStyleSelectEl && practiceStyleSelectEl.value === "typing") {
    return;
  }
  state.revealed = !state.revealed;
  renderCard();
});

answerZoneEl.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }
  const grade = target.dataset.grade;
  if (!grade) {
    return;
  }
  applyGrade(grade);
});

directionSelectEl.addEventListener("change", () => {
  saveSettings();
  renderCard();
});

sessionFilterEl.addEventListener("change", () => {
  saveSettings();
  blockPractice();
});

deckFilterSelectEl.addEventListener("change", () => {
  updateJlptVisibility();
  updateSimpleLoadButtonLabel();
  updateRowPickerLabels();
  saveSettings();
  blockPractice();
});

jlptLevelSelectEl.addEventListener("change", () => {
  updateSimpleLoadButtonLabel();
  saveSettings();
  blockPractice();
});

dailyGoalEl.addEventListener("change", saveSettings);

difficultySelectEl.addEventListener("change", () => {
  saveSettings();
  blockPractice();
});

/* ========== Load Deck Gate ========== */
const loadDeckBtnEl = document.getElementById("loadDeckBtn");
let _deckLoaded = false;

function blockPractice() {
  _deckLoaded = false;
  document.body.classList.add("practice-blocked");
  if (loadDeckBtnEl) loadDeckBtnEl.classList.remove("hidden");
  // Update flashcard to prompt user
  cardFrontEl.textContent = "Select filters & click Load";
  cardHintEl.textContent = "";
  flashcardEl.disabled = true;
  answerZoneEl.classList.add("hidden");
  typingQuizZoneEl.classList.add("hidden");
}

function unblockPractice() {
  _deckLoaded = true;
  document.body.classList.remove("practice-blocked");
  if (loadDeckBtnEl) loadDeckBtnEl.classList.add("hidden");
}

if (loadDeckBtnEl) {
  loadDeckBtnEl.addEventListener("click", async () => {
    loadDeckBtnEl.classList.add("btn-loading");
    loadDeckBtnEl.disabled = true;
    try {
      await ensureSelectedDeckLoaded();
      buildQueue();
      initAudioQueue();
      pickCard();
      renderStats();
      unblockPractice();
    } finally {
      loadDeckBtnEl.classList.remove("btn-loading");
      loadDeckBtnEl.disabled = false;
    }
  });
}

if (accountLoginBtnEl) {
  accountLoginBtnEl.addEventListener("click", () => {
    const requested = normalizeUsername(accountNameInputEl ? accountNameInputEl.value : "") || "guest";
    switchAccount(requested);
  });
}

if (accountLogoutBtnEl) {
  accountLogoutBtnEl.addEventListener("click", () => {
    switchAccount("guest");
  });
}

if (accountNameInputEl) {
  accountNameInputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const requested = normalizeUsername(accountNameInputEl.value) || "guest";
      switchAccount(requested);
    }
  });
}

studyModeSelectEl.addEventListener("change", () => {
  applyStudyMode();
  saveSettings();
});

practiceStyleSelectEl.addEventListener("change", () => {
  applyPracticeStyle();
  renderCard();
  saveSettings();
});

csvFileEl.addEventListener("change", () => {
  const file = csvFileEl.files && csvFileEl.files[0];
  if (file) {
    onCsvFile(file);
  }
});

ocrImageFilesEl.addEventListener("change", () => {
  handleOcrFiles(ocrImageFilesEl.files);
});

importPasteBtnEl.addEventListener("click", () => {
  importCards(parseCsv(csvPasteEl.value));
});

typingSkipBtnEl.addEventListener("click", skipTypingCard);
typingAnswerInputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    submitTypingAnswer();
  }
});
typingAnswerInputEl.addEventListener("input", scheduleTypingAutoCheck);

addHiraganaDeckBtnEl.addEventListener("click", () => {
  loadDeckFromInternet("hiragana");
});
addKatakanaDeckBtnEl.addEventListener("click", () => {
  loadDeckFromInternet("katakana");
});
addKanjiDeckBtnEl.addEventListener("click", () => {
  loadDeckFromInternet("kanji");
});
if (topLoadHiraganaBtnEl) {
  topLoadHiraganaBtnEl.addEventListener("click", () => {
    loadDeckFromInternet(selectedScriptCategory());
  });
}

clearCardsBtnEl.addEventListener("click", clearDeck);

exportDataBtnEl.addEventListener("click", exportProgress);

importProgressFileEl.addEventListener("change", () => {
  const file = importProgressFileEl.files && importProgressFileEl.files[0];
  if (file) {
    importProgressFile(file);
  }
});

bgAudioToggleBtnEl.addEventListener("click", toggleBackgroundAudio);
bgAudioNextBtnEl.addEventListener("click", playNextAudioWord);
bgAudioTestBtnEl.addEventListener("click", testSound);
bgAudioIntervalEl.addEventListener("change", () => {
  saveSettings();
  if (state.audioRunning) {
    startBackgroundAudio();
  }
});

audioEngineSelectEl.addEventListener("change", () => {
  saveSettings();
});

function init() {
  accountStore = readAccountStore();
  migrateLegacyDataIfNeeded();
  state.currentUser = normalizeUsername(accountStore.lastUser) || "guest";
  getAccountData(state.currentUser, true);

  loadDeck();
  loadSettings();
  applySimpleModeDefaults();
  applyStudyMode();
  applyPracticeStyle();
  updateJlptVisibility();
  updateSimpleLoadButtonLabel();
  initAudioQueue();
  refreshVoices();
  // Block practice until user clicks Load Deck
  blockPractice();
  if (speechSupported()) {
    window.speechSynthesis.onvoiceschanged = () => {
      refreshVoices();
    };
  }
  renderStats();
  renderVocabProgress();
  renderAccountStatus();
  if (accountNameInputEl) {
    accountNameInputEl.value = state.currentUser;
  }
  saveSettings();
  initSubscription();
  initAuth();
  initRowPicker();
  updateRowPickerLabels();
  updateBodyDeckAttr();
}

/* ========== Backend API (Google Sheets) ========== */
// Replace with your deployed Google Apps Script URL
const BACKEND_URL = "https://script.google.com/macros/s/AKfycbwS2LxhLA-U7SjgeCor6BgCahT6WRq3L0--MxskhSEg6dFUuV1sCHPlM7uKYv1wQMwz/exec";

// Replace with your Razorpay Key ID (starts with rzp_test_ or rzp_live_)
const RAZORPAY_KEY_ID = "rzp_live_SycuALBwX8PxFw";

async function apiCall(action, data = {}) {
  if (!BACKEND_URL) return { ok: false, error: "Backend not configured" };
  try {
    const payload = JSON.stringify({ action, ...data });
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      body: payload,
      redirect: "follow",
    });
    return await res.json();
  } catch (e) {
    // Google Apps Script sometimes needs GET fallback for CORS
    try {
      const payload = encodeURIComponent(JSON.stringify({ action, ...data }));
      const res = await fetch(BACKEND_URL + "?payload=" + payload, {
        method: "GET",
        redirect: "follow",
      });
      return await res.json();
    } catch (e2) {
      return { ok: false, error: "Cannot reach server. Check your deployment URL and access settings (must be 'Anyone')." };
    }
  }
}

function isBackendEnabled() {
  return !!BACKEND_URL;
}

/* ========== Razorpay Payment ========== */
function openRazorpayCheckout() {
  const store = getAuthStore();
  const email = store.currentUser || "";
  const userName = (store.users && store.users[email] && store.users[email].name) || "User";

  if (!RAZORPAY_KEY_ID) {
    alert("Payment not configured yet. Contact support.");
    return;
  }

  if (!email) {
    alert("Please sign in first to upgrade.");
    return;
  }

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: 9900, // ₹99 in paise
    currency: "INR",
    name: "Kaizen Kana",
    description: "Pro Plan - Monthly",
    prefill: { email: email, name: userName },
    theme: { color: "#6c63ff" },
    handler: async function (response) {
      // Payment successful - activate Pro
      const paymentId = response.razorpay_payment_id;

      // Save locally immediately
      setSubscription("pro");
      applySubscriptionGating();
      refreshSubscriptionUI();

      // Sync to cloud
      if (isBackendEnabled()) {
        const syncRes = await apiCall("subscribe", { email, plan: "pro", paymentId });
        if (!syncRes.ok) {
          console.error("Failed to sync subscription to cloud:", syncRes.error);
          // Retry once
          await apiCall("subscribe", { email, plan: "pro", paymentId });
        }
      }

      // Close modal
      const modal = document.getElementById("subscriptionModal");
      if (modal) modal.classList.add("hidden");

      alert("Welcome to Pro! All features unlocked. 🎉");
    },
    modal: { ondismiss: function () { /* user closed popup */ } }
  };

  const rzp = new Razorpay(options);
  rzp.open();
}

// Sync progress to cloud after saving locally (debounced to prevent duplicate rows)
let _syncTimer = null;
let _syncInFlight = false;

async function syncProgressToCloud() {
  if (!isBackendEnabled()) return;
  const store = getAuthStore();
  if (!store.currentUser) return;

  // Debounce: wait 3s after last call, and don't overlap requests
  if (_syncTimer) clearTimeout(_syncTimer);
  _syncTimer = setTimeout(async () => {
    if (_syncInFlight) return;
    _syncInFlight = true;
    try {
      await apiCall("saveProgress", {
        email: getAuthStore().currentUser,
        mastery: state.mastery,
        records: state.records.slice(-200),
        cards: state.cards,
        settings: null
      });
    } finally {
      _syncInFlight = false;
    }
  }, 3000);
}

// Load progress from cloud
async function loadProgressFromCloud(email) {
  if (!isBackendEnabled()) return null;
  const res = await apiCall("loadProgress", { email });
  if (res.ok && res.data) return res.data;
  return null;
}

/* ========== Auth System ========== */
const AUTH_STORAGE_KEY = "jp_vocab_auth_v1";

function getAuthStore() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { users: {}, currentUser: null };
    return JSON.parse(raw) || { users: {}, currentUser: null };
  } catch (e) {
    return { users: {}, currentUser: null };
  }
}

function saveAuthStore(store) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(store));
}

function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const c = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + c;
    hash |= 0;
  }
  return hash.toString(36);
}

function initAuth() {
  const authModal = document.getElementById("authModal");
  const authOpenBtn = document.getElementById("authOpenBtn");
  const authLoggedIn = document.getElementById("authLoggedIn");
  const authAvatarEl = document.getElementById("authAvatar");
  const authDisplayNameEl = document.getElementById("authDisplayName");
  const authLogoutBtn = document.getElementById("authLogoutBtn");
  const authErrorEl = document.getElementById("authError");
  const loginForm = document.getElementById("authLoginForm");
  const signupForm = document.getElementById("authSignupForm");
  const step1 = document.getElementById("authStep1");
  const step2 = document.getElementById("authStep2");
  const step3 = document.getElementById("authStep3");
  const step2EmailEl = document.getElementById("authStep2Email");
  const otpSentMsg = document.getElementById("otpSentMsg");
  const otpInput = document.getElementById("authOtpInput");
  const verifyOtpBtn = document.getElementById("authVerifyOtpBtn");
  const passwordBtn = document.getElementById("authPasswordBtn");
  const sendOtpBtn = document.getElementById("authSendOtpBtn");
  const backBtn2 = document.getElementById("authBackBtn2");
  const backBtn3 = document.getElementById("authBackBtn3");
  const loginPasswordInput = document.getElementById("authLoginPassword");
  const tabs = authModal ? authModal.querySelectorAll(".auth-tab") : [];
  const closeEls = authModal ? authModal.querySelectorAll("[data-close-auth]") : [];

  let pendingEmail = "";
  let pendingSignup = null;
  let generatedOtp = "";

  function generateOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function openAuthModal() {
    if (authModal) authModal.classList.remove("hidden");
    showStep(1);
  }
  function closeAuthModal() {
    if (authModal) authModal.classList.add("hidden");
    clearError();
  }
  function showError(msg) { if (authErrorEl) authErrorEl.textContent = msg; }
  function clearError() { if (authErrorEl) authErrorEl.textContent = ""; }

  function setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.classList.add("btn-loading");
      btn.disabled = true;
      btn._origText = btn.textContent;
    } else {
      btn.classList.remove("btn-loading");
      btn.disabled = false;
      if (btn._origText) btn.textContent = btn._origText;
    }
  }

  function showStep(n) {
    if (step1) step1.classList.toggle("hidden", n !== 1);
    if (step2) step2.classList.toggle("hidden", n !== 2);
    if (step3) step3.classList.toggle("hidden", n !== 3);
    clearError();
  }

  function completeLogin(email) {
    const store = getAuthStore();
    if (!store.users[email]) {
      store.users[email] = { name: email.split("@")[0], email, hash: "", createdAt: new Date().toISOString() };
    }
    store.currentUser = email;
    saveAuthStore(store);
    updateAuthUI();
    closeAuthModal();
  }

  function updateAuthUI() {
    const store = getAuthStore();
    const loggedIn = !!store.currentUser;
    if (authOpenBtn) authOpenBtn.style.display = loggedIn ? "none" : "";
    if (authLoggedIn) authLoggedIn.style.display = loggedIn ? "flex" : "none";
    if (loggedIn && store.users[store.currentUser]) {
      const u = store.users[store.currentUser];
      if (authAvatarEl) authAvatarEl.textContent = (u.name || u.email || "U").charAt(0).toUpperCase();
      if (authDisplayNameEl) authDisplayNameEl.textContent = u.name || u.email.split("@")[0];
      if (accountNameInputEl) accountNameInputEl.value = u.name || u.email.split("@")[0];
      const legacyName = normalizeUsername(u.name || u.email.split("@")[0]);
      if (legacyName && state.currentUser !== legacyName) {
        switchAccount(legacyName);
      }
    } else {
      if (authAvatarEl) authAvatarEl.textContent = "G";
      if (authDisplayNameEl) authDisplayNameEl.textContent = "Guest";
    }
  }

  // Tab switching
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.dataset.tab;
      if (loginForm) loginForm.classList.toggle("hidden", target !== "login");
      if (signupForm) signupForm.classList.toggle("hidden", target !== "signup");
      clearError();
    });
  });

  // Close modal
  closeEls.forEach((el) => el.addEventListener("click", closeAuthModal));

  // Sign In Step 1: enter email → go to Step 2 (choose method)
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("authEmail").value.trim().toLowerCase();
      if (!email) { showError("Please enter your email"); return; }
      const submitBtn = loginForm.querySelector("button[type=submit]");
      setLoading(submitBtn, true);

      try {
        if (isBackendEnabled()) {
          const res = await apiCall("checkSubscription", { email });
          if (!res.ok) {
            showError(res.error || "Account not found. Please create one first."); return;
          }
        } else {
          const store = getAuthStore();
          if (!store.users[email]) { showError("Account not found. Please create one first."); return; }
        }

        pendingEmail = email;
        pendingSignup = null;
        if (step2EmailEl) step2EmailEl.textContent = email;
        if (loginPasswordInput) loginPasswordInput.value = "";
        showStep(2);
      } finally { setLoading(submitBtn, false); }
    });
  }

  // Sign Up Step 1: fill details → go to Step 3 (OTP verify)
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("authSignupName").value.trim();
      const email = document.getElementById("authSignupEmail").value.trim().toLowerCase();
      const password = document.getElementById("authSignupPassword").value;
      if (!name || !email || !password) { showError("Please fill in all fields"); return; }
      if (password.length < 6) { showError("Password must be at least 6 characters"); return; }
      const submitBtn = signupForm.querySelector("button[type=submit]");
      setLoading(submitBtn, true);

      try {
        if (isBackendEnabled()) {
          const res = await apiCall("signup", { email, name, passwordHash: hashPassword(password) });
          if (!res.ok) { showError(res.error || "Signup failed"); return; }
        } else {
          const store = getAuthStore();
          if (store.users[email]) { showError("Account already exists. Please sign in."); return; }
        }

        pendingSignup = { name, email, hash: hashPassword(password) };
        pendingEmail = email;

        if (isBackendEnabled()) {
          const otpRes = await apiCall("sendOtp", { email });
          if (!otpRes.ok && !otpRes.demo_code) {
            showError(otpRes.error || "Failed to send OTP. Please try again.");
            return;
          }
          if (otpRes.demo_code) {
            generatedOtp = otpRes.demo_code;
            if (otpSentMsg) otpSentMsg.textContent = `Your OTP code is: ${otpRes.demo_code}`;
          } else {
            if (otpSentMsg) otpSentMsg.textContent = `Enter the 6-digit code sent to ${email}`;
          }
        } else {
          generatedOtp = generateOtp();
          alert(`Your OTP code is: ${generatedOtp}`);
        }

        if (otpInput) otpInput.value = "";
        showStep(3);
      } finally { setLoading(submitBtn, false); }
    });
  }

  // Step 2: Sign in with password
  if (passwordBtn) {
    passwordBtn.addEventListener("click", async () => {
      const password = loginPasswordInput ? loginPasswordInput.value : "";
      if (!password) { showError("Please enter your password"); return; }
      setLoading(passwordBtn, true);

      try {
      if (isBackendEnabled()) {
        const res = await apiCall("login", { email: pendingEmail, passwordHash: hashPassword(password) });
        if (!res.ok) { showError(res.error || "Login failed"); return; }
        // Save user info locally
        const store = getAuthStore();
        store.users[pendingEmail] = { name: res.user.name, email: res.user.email, hash: hashPassword(password), createdAt: "" };
        store.currentUser = pendingEmail;
        saveAuthStore(store);
        // Sync subscription from backend
        if (res.user.subscription) {
          setSubscription(res.user.subscription, false);
        }
        // Load cloud progress
        const progress = await loadProgressFromCloud(pendingEmail);
        if (progress && progress.mastery) {
          state.mastery = progress.mastery;
          state.records = progress.records || [];
        }
        updateAuthUI();
        closeAuthModal();
        if (window._refreshSubscriptionUI) window._refreshSubscriptionUI();
      } else {
        const store = getAuthStore();
        const user = store.users[pendingEmail];
        if (!user) { showError("Account not found"); return; }
        if (user.hash !== hashPassword(password)) { showError("Incorrect password"); return; }
        completeLogin(pendingEmail);
      }
      } finally { setLoading(passwordBtn, false); }
    });
  }

  // Step 2: Send OTP instead
  if (sendOtpBtn) {
    sendOtpBtn.addEventListener("click", async () => {
      setLoading(sendOtpBtn, true);
      try {
        if (isBackendEnabled()) {
          const res = await apiCall("sendOtp", { email: pendingEmail });
          if (!res.ok && !res.demo_code) {
            showError(res.error || "Failed to send OTP. Please try again.");
            return;
          }
          if (res.demo_code) {
            generatedOtp = res.demo_code;
            if (otpSentMsg) otpSentMsg.textContent = `Your OTP code is: ${res.demo_code}`;
          } else {
            if (otpSentMsg) otpSentMsg.textContent = `Enter the 6-digit code sent to ${pendingEmail}`;
          }
        } else {
          generatedOtp = generateOtp();
          alert(`Your OTP code is: ${generatedOtp}`);
        }
        if (otpInput) otpInput.value = "";
        showStep(3);
      } finally { setLoading(sendOtpBtn, false); }
    });
  }

  // Step 3: Verify OTP
  if (verifyOtpBtn) {
    verifyOtpBtn.addEventListener("click", async () => {
      const code = (otpInput ? otpInput.value : "").trim();
      if (!code) { showError("Please enter the OTP code"); return; }
      setLoading(verifyOtpBtn, true);

      try {
      if (isBackendEnabled()) {
        const res = await apiCall("verifyOtp", { email: pendingEmail, code });
        if (!res.ok) { showError(res.error || "Invalid OTP"); return; }
        // Save locally and complete
        const store = getAuthStore();
        store.users[pendingEmail] = { name: res.user.name, email: res.user.email, hash: pendingSignup ? pendingSignup.hash : "", createdAt: "" };
        saveAuthStore(store);
        pendingSignup = null;
        // Sync subscription from backend
        if (res.user.subscription) {
          setSubscription(res.user.subscription, false);
        }
        const progress = await loadProgressFromCloud(pendingEmail);
        if (progress && progress.mastery) {
          state.mastery = progress.mastery;
          state.records = progress.records || [];
        }
        completeLogin(pendingEmail);
        if (window._refreshSubscriptionUI) window._refreshSubscriptionUI();
      } else {
        if (code !== generatedOtp) { showError("Invalid OTP. Please try again."); return; }
        if (pendingSignup && pendingSignup.email === pendingEmail) {
          const store = getAuthStore();
          store.users[pendingSignup.email] = {
            name: pendingSignup.name,
            email: pendingSignup.email,
            hash: pendingSignup.hash,
            createdAt: new Date().toISOString()
          };
          saveAuthStore(store);
          pendingSignup = null;
        }
        completeLogin(pendingEmail);
      }
      } finally { setLoading(verifyOtpBtn, false); }
    });
  }

  // Back buttons
  if (backBtn2) backBtn2.addEventListener("click", () => showStep(1));
  if (backBtn3) backBtn3.addEventListener("click", () => {
    if (pendingSignup) { showStep(1); } else { showStep(2); }
  });

  // Logout
  if (authLogoutBtn) {
    authLogoutBtn.addEventListener("click", () => {
      const store = getAuthStore();
      store.currentUser = null;
      saveAuthStore(store);
      setSubscription("free", false);
      switchAccount("guest");
      updateAuthUI();
      if (window._refreshSubscriptionUI) window._refreshSubscriptionUI();
    });
  }

  // Open modal
  if (authOpenBtn) authOpenBtn.addEventListener("click", openAuthModal);

  // Initial state
  updateAuthUI();

  // Auto-sync subscription state with backend
  const store = getAuthStore();
  if (isBackendEnabled() && store.currentUser) {
    apiCall("checkSubscription", { email: store.currentUser }).then(res => {
      if (res.ok && res.subscription) {
        setSubscription(res.subscription, false);
        if (window._refreshSubscriptionUI) window._refreshSubscriptionUI();
      }
    });
  }
}

/* ========== Row Picker ========== */
const ROW_MAP = {
  a:  { hiragana: ["あ","い","う","え","お"], katakana: ["ア","イ","ウ","エ","オ"] },
  ka: { hiragana: ["か","き","く","け","こ"], katakana: ["カ","キ","ク","ケ","コ"] },
  sa: { hiragana: ["さ","し","す","せ","そ"], katakana: ["サ","シ","ス","セ","ソ"] },
  ta: { hiragana: ["た","ち","つ","て","と"], katakana: ["タ","チ","ツ","テ","ト"] },
  na: { hiragana: ["な","に","ぬ","ね","の"], katakana: ["ナ","ニ","ヌ","ネ","ノ"] },
  ha: { hiragana: ["は","ひ","ふ","へ","ほ"], katakana: ["ハ","ヒ","フ","ヘ","ホ"] },
  ma: { hiragana: ["ま","み","む","め","も"], katakana: ["マ","ミ","ム","メ","モ"] },
  ya: { hiragana: ["や","ゆ","よ"], katakana: ["ヤ","ユ","ヨ"] },
  ra: { hiragana: ["ら","り","る","れ","ろ"], katakana: ["ラ","リ","ル","レ","ロ"] },
  wa: { hiragana: ["わ","を","ん"], katakana: ["ワ","ヲ","ン"] },
  dakuten: {
    hiragana: ["が","ぎ","ぐ","げ","ご","ざ","じ","ず","ぜ","ぞ","だ","ぢ","づ","で","ど","ば","び","ぶ","べ","ぼ","ぱ","ぴ","ぷ","ぺ","ぽ"],
    katakana: ["ガ","ギ","グ","ゲ","ゴ","ザ","ジ","ズ","ゼ","ゾ","ダ","ヂ","ヅ","デ","ド","バ","ビ","ブ","ベ","ボ","パ","ピ","プ","ペ","ポ"]
  },
  combo: {
    hiragana: ["きゃ","きゅ","きょ","ぎゃ","ぎゅ","ぎょ","しゃ","しゅ","しょ","じゃ","じゅ","じょ","ちゃ","ちゅ","ちょ","にゃ","にゅ","にょ","ひゃ","ひゅ","ひょ","びゃ","びゅ","びょ","ぴゃ","ぴゅ","ぴょ","みゃ","みゅ","みょ","りゃ","りゅ","りょ"],
    katakana: ["キャ","キュ","キョ","ギャ","ギュ","ギョ","シャ","シュ","ショ","ジャ","ジュ","ジョ","チャ","チュ","チョ","ニャ","ニュ","ニョ","ヒャ","ヒュ","ヒョ","ビャ","ビュ","ビョ","ピャ","ピュ","ピョ","ミャ","ミュ","ミョ","リャ","リュ","リョ"]
  }
};

const FREE_ROWS = ["a", "ka"];
let selectedRows = ["a", "ka"];

const ROW_LABELS = {
  a:       { hiragana: "あ a",       katakana: "ア a" },
  ka:      { hiragana: "か ka",      katakana: "カ ka" },
  sa:      { hiragana: "さ sa",      katakana: "サ sa" },
  ta:      { hiragana: "た ta",      katakana: "タ ta" },
  na:      { hiragana: "な na",      katakana: "ナ na" },
  ha:      { hiragana: "は ha",      katakana: "ハ ha" },
  ma:      { hiragana: "ま ma",      katakana: "マ ma" },
  ya:      { hiragana: "や ya",      katakana: "ヤ ya" },
  ra:      { hiragana: "ら ra",      katakana: "ラ ra" },
  wa:      { hiragana: "わ wa",      katakana: "ワ wa" },
  dakuten: { hiragana: "゛ Dakuten", katakana: "゛ Dakuten" },
  combo:   { hiragana: "きゃ Combos", katakana: "キャ Combos" },
};

function updateRowPickerLabels() {
  const picker = document.getElementById("rowPicker");
  if (!picker) return;
  const script = selectedScriptCategory() === "katakana" ? "katakana" : "hiragana";
  const chips = picker.querySelectorAll(".row-chip");
  chips.forEach((chip) => {
    const row = chip.dataset.row;
    if (ROW_LABELS[row] && ROW_LABELS[row][script]) {
      chip.textContent = ROW_LABELS[row][script];
    }
  });
  // Update hint text
  const hint = document.querySelector(".row-picker-hint");
  if (hint) {
    const freeChar = script === "katakana" ? "ア" : "あ";
    const freeChar2 = script === "katakana" ? "カ" : "か";
    hint.innerHTML = `<span class="free-badge">Free</span> = ${freeChar} &amp; ${freeChar2} rows &nbsp;|&nbsp; <span class="pro-badge-sm">Pro</span> = All rows`;
  }
}

function initRowPicker() {
  const picker = document.getElementById("rowPicker");
  if (!picker) return;

  const chips = picker.querySelectorAll(".row-chip");

  function applyRowGating() {
    const pro = isPro();
    chips.forEach((chip) => {
      const row = chip.dataset.row;
      const isFree = FREE_ROWS.includes(row);
      if (!pro && !isFree) {
        chip.classList.add("locked");
        chip.classList.remove("active");
        // Remove from selected
        selectedRows = selectedRows.filter((r) => FREE_ROWS.includes(r));
      } else {
        chip.classList.remove("locked");
      }
    });
  }

  function refreshCards() {
    blockPractice();
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const row = chip.dataset.row;
      const pro = isPro();
      const isFree = FREE_ROWS.includes(row);

      if (!pro && !isFree) {
        // Show subscription modal
        const subModal = document.getElementById("subscriptionModal");
        if (subModal) subModal.classList.remove("hidden");
        return;
      }

      // Toggle selection
      if (selectedRows.includes(row)) {
        if (selectedRows.length <= 1) return; // must have at least one
        selectedRows = selectedRows.filter((r) => r !== row);
        chip.classList.remove("active");
      } else {
        selectedRows.push(row);
        chip.classList.add("active");
      }
      refreshCards();
    });
  });

  // Expose for subscription refresh
  window._applyRowGating = applyRowGating;
  applyRowGating();
}

function getSelectedRowChars() {
  const script = deckFilterSelectEl ? deckFilterSelectEl.value : "hiragana";
  if (script === "kanji" || script === "vocab") return null; // Row picker doesn't apply
  const key = script === "katakana" ? "katakana" : "hiragana";
  const chars = [];
  selectedRows.forEach((row) => {
    if (ROW_MAP[row] && ROW_MAP[row][key]) {
      chars.push(...ROW_MAP[row][key]);
    }
  });
  return chars.length > 0 ? chars : null;
}

/* ========== Subscription System ========== */
const SUBSCRIPTION_KEY = "jp_vocab_subscription_v1";

function getSubscription() {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_KEY);
    if (!raw) return { plan: "free", activatedAt: null };
    const parsed = JSON.parse(raw);
    return parsed && parsed.plan ? parsed : { plan: "free", activatedAt: null };
  } catch (e) {
    return { plan: "free", activatedAt: null };
  }
}

function setSubscription(plan, syncCloud = true) {
  const sub = { plan, activatedAt: new Date().toISOString() };
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(sub));
  // Sync to cloud
  const store = getAuthStore();
  if (syncCloud && isBackendEnabled() && store.currentUser) {
    apiCall("subscribe", { email: store.currentUser, plan });
  }
  return sub;
}

function isPro() {
  const plan = getSubscription().plan;
  if (plan !== "pro") return false;
  if (isBackendEnabled()) {
    return !!getAuthStore().currentUser;
  }
  return true;
}

function initSubscription() {
  const subscriptionBtnEl = document.getElementById("subscriptionBtn");
  const subscriptionModalEl = document.getElementById("subscriptionModal");
  const closeModalBtnEl = document.getElementById("closeModalBtn");
  const upgradePlanBtnEl = document.getElementById("upgradePlanBtn");
  const proBannerEl = document.getElementById("proBanner");
  const proBannerBtnEl = document.getElementById("proBannerBtn");
  const modalBackdropEl = subscriptionModalEl ? subscriptionModalEl.querySelector(".modal-backdrop") : null;

  function openModal() {
    if (subscriptionModalEl) subscriptionModalEl.classList.remove("hidden");
  }

  function closeModal() {
    if (subscriptionModalEl) subscriptionModalEl.classList.add("hidden");
  }

  function refreshSubscriptionUI() {
    const pro = isPro();

    if (subscriptionBtnEl) {
      subscriptionBtnEl.textContent = pro ? "★ ACTIVE" : "★ PRO";
      subscriptionBtnEl.classList.toggle("badge-pro-active", pro);
    }

    if (proBannerEl) {
      proBannerEl.classList.toggle("hidden", pro);
    }

    if (upgradePlanBtnEl) {
      if (pro) {
        upgradePlanBtnEl.textContent = "Current Plan";
        upgradePlanBtnEl.classList.remove("btn-primary");
        upgradePlanBtnEl.classList.add("btn-outline");
      } else {
        upgradePlanBtnEl.textContent = "Upgrade to Pro";
        upgradePlanBtnEl.classList.add("btn-primary");
        upgradePlanBtnEl.classList.remove("btn-outline");
      }
    }

    applySubscriptionGating();
    if (window._applyRowGating) window._applyRowGating();
  }

  window._refreshSubscriptionUI = refreshSubscriptionUI;

  function applySubscriptionGating() {
    const pro = isPro();
    const deckSelect = document.getElementById("deckFilterSelect");
    if (deckSelect) {
      Array.from(deckSelect.options).forEach((opt) => {
        if (opt.value === "katakana" || opt.value === "kanji" || opt.value === "vocab") {
          opt.disabled = !pro;
          const label = opt.value === "vocab" ? "Vocabulary" : opt.value.charAt(0).toUpperCase() + opt.value.slice(1);
          opt.textContent = label + (!pro ? " (Pro)" : "");
        }
      });
      if (!pro && (deckSelect.value === "katakana" || deckSelect.value === "kanji" || deckSelect.value === "vocab")) {
        deckSelect.value = "hiragana";
        deckSelect.dispatchEvent(new Event("change"));
      }
    }

    const diffSelect = document.getElementById("difficultySelect");
    if (diffSelect) {
      Array.from(diffSelect.options).forEach((opt) => {
        if (opt.value === "medium" || opt.value === "hard") {
          opt.disabled = !pro;
          if (!pro) {
            opt.textContent = opt.value.charAt(0).toUpperCase() + opt.value.slice(1) + " (Pro)";
          } else {
            opt.textContent = opt.value.charAt(0).toUpperCase() + opt.value.slice(1);
          }
        }
      });
      if (!pro && (diffSelect.value === "medium" || diffSelect.value === "hard")) {
        diffSelect.value = "easy";
        diffSelect.dispatchEvent(new Event("change"));
      }
    }

    const jlptSelect = document.getElementById("jlptLevelSelect");
    if (jlptSelect) {
      Array.from(jlptSelect.options).forEach((opt) => {
        if (opt.value === "n4") {
          opt.disabled = !pro;
          opt.textContent = "N4" + (!pro ? " (Pro)" : "");
        }
      });
    }
  }

  function handleUpgrade() {
    if (RAZORPAY_KEY_ID) {
      // Real payment flow
      closeModal();
      openRazorpayCheckout();
    } else {
      // No payment configured - activate directly (for testing)
      setSubscription("pro");
      refreshSubscriptionUI();
      closeModal();
      buildQueue();
      pickCard();
      renderStats();
    }
  }

  if (subscriptionBtnEl) subscriptionBtnEl.addEventListener("click", openModal);
  if (proBannerBtnEl) proBannerBtnEl.addEventListener("click", openModal);
  if (closeModalBtnEl) closeModalBtnEl.addEventListener("click", closeModal);
  if (modalBackdropEl) modalBackdropEl.addEventListener("click", closeModal);
  if (upgradePlanBtnEl) upgradePlanBtnEl.addEventListener("click", handleUpgrade);

  refreshSubscriptionUI();
}

/* ========== Body data-deck attribute for JLPT visibility ========== */
function updateBodyDeckAttr() {
  const deck = deckFilterSelectEl ? deckFilterSelectEl.value : "hiragana";
  document.body.setAttribute("data-deck", deck);
  // Show/hide row picker for kanji and vocab (not applicable)
  const rowSection = document.getElementById("rowPickerSection");
  if (rowSection) {
    rowSection.style.display = (deck === "kanji" || deck === "vocab") ? "none" : "";
  }
}

if (deckFilterSelectEl) {
  deckFilterSelectEl.addEventListener("change", updateBodyDeckAttr);
}

init();
