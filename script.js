const STORAGE_KEYS = {
  stats: "anatomyQuizStats",
  wrongBook: "anatomyQuizWrongBook",
  importantBook: "anatomyQuizImportantBook",
  examResults: "examResults",
  lastPracticeState: "lastPracticeState",
  practiceRecords: "practiceRecords",
  memorizeDisplaySettings: "memorizeDisplaySettings",
  memorizeProgress: "memorizeProgress"
};

const CHAPTER_OPTIONS = [
  "全部",
  "绪论",
  "运动系统",
  "消化系统",
  "呼吸系统",
  "泌尿系统",
  "男性生殖系统",
  "女性生殖系统",
  "腹膜",
  "循环系统",
  "内分泌系统",
  "感觉器官",
  "中枢神经系统",
  "周围神经系统"
];

const SUBTYPE_OPTIONS = [
  "全部",
  "A1型题",
  "A2型题",
  "A3型题",
  "B型题",
  "X型题",
  "待核对"
];

const QUESTION_TYPE_OPTIONS = [
  "选择题",
  "综合分析题"
];

const QUESTION_LOOKUP = new Map(QUESTIONS.map((question) => [String(question.id), question]));
const QUESTION_ID_SET = new Set(QUESTION_LOOKUP.keys());
const EXAM_AUTO_SAVE_INTERVAL_MS = 10000;
let lastExamAutoSaveAt = 0;

const state = {
  filteredQuestions: [],
  currentIndex: 0,
  selectedAnswer: "",
  hasSubmitted: false,
  practiceMode: "normal",
  wrongBookFilter: "all",
  wrongRedo: {
    active: false,
    filter: "all",
    total: 0,
    correct: 0,
    wrong: 0,
    removed: 0
  },
  sessionAnswers: {},
  exam: {
    paper: null,
    currentIndex: 0,
    answers: {},
    startedAt: null,
    elapsedSeconds: 0,
    timerId: null,
    submitted: false
  },
  sprint: {
    pool: [],
    currentIndex: 0,
    answers: {},
    submitted: {},
    results: {},
    active: false
  },
  memorize: {
    pool: [],
    currentIndex: 0,
    source: "chapter",
    chapter: "全部",
    revealed: {
      answer: false,
      explanation: false,
      memoryTip: false
    }
  },
  memorizeDisplaySettings: loadMemorizeDisplaySettings(),
  memorizeProgress: loadMemorizeProgress(),
  stats: loadStats(),
  wrongBook: loadWrongBook(),
  importantBook: loadImportantBook(),
  practiceRecords: loadPracticeRecords()
};

const elements = {
  views: {
    home: document.getElementById("homeView"),
    practice: document.getElementById("practiceView"),
    wrongbook: document.getElementById("wrongbookView"),
    important: document.getElementById("importantView"),
    examList: document.getElementById("examListView"),
    examPractice: document.getElementById("examPracticeView"),
    examResult: document.getElementById("examResultView"),
    sprint: document.getElementById("sprintView"),
    memorize: document.getElementById("memorizeView"),
    mastery: document.getElementById("masteryView"),
    frequentWrong: document.getElementById("frequentWrongView")
  },
  startPracticeBtn: document.getElementById("startPracticeBtn"),
  openExamBtn: document.getElementById("openExamBtn"),
  openWrongBookBtn: document.getElementById("openWrongBookBtn"),
  openImportantBookBtn: document.getElementById("openImportantBookBtn"),
  openSprintBtn: document.getElementById("openSprintBtn"),
  openMemorizeBtn: document.getElementById("openMemorizeBtn"),
  openMasteryBtn: document.getElementById("openMasteryBtn"),
  openFrequentWrongBtn: document.getElementById("openFrequentWrongBtn"),
  resumePracticeCard: document.getElementById("resumePracticeCard"),
  resumePracticeTitle: document.getElementById("resumePracticeTitle"),
  resumePracticeSummary: document.getElementById("resumePracticeSummary"),
  resumePracticeBtn: document.getElementById("resumePracticeBtn"),
  clearResumeBtn: document.getElementById("clearResumeBtn"),
  backHomeButtons: document.querySelectorAll(".back-home-btn"),
  totalAnswered: document.getElementById("totalAnswered"),
  totalCorrect: document.getElementById("totalCorrect"),
  accuracyRate: document.getElementById("accuracyRate"),
  wrongCount: document.getElementById("wrongCount"),
  chapterFilter: document.getElementById("chapterFilter"),
  questionTypeFilter: document.getElementById("questionTypeFilter"),
  subtypeFilter: document.getElementById("subtypeFilter"),
  subtypeFilterLabel: document.getElementById("subtypeFilterLabel"),
  resetFilterBtn: document.getElementById("resetFilterBtn"),
  redoChapterBtn: document.getElementById("redoChapterBtn"),
  redoWeakChapterBtn: document.getElementById("redoWeakChapterBtn"),
  questionSearchInput: document.getElementById("questionSearchInput"),
  searchResults: document.getElementById("searchResults"),
  questionProgress: document.getElementById("questionProgress"),
  questionInfo: document.getElementById("questionInfo"),
  practiceRecordStatus: document.getElementById("practiceRecordStatus"),
  questionText: document.getElementById("questionText"),
  answerForm: document.getElementById("answerForm"),
  prevQuestionBtn: document.getElementById("prevQuestionBtn"),
  redoCurrentQuestionBtn: document.getElementById("redoCurrentQuestionBtn"),
  markImportantBtn: document.getElementById("markImportantBtn"),
  importantStatus: document.getElementById("importantStatus"),
  submitAnswerBtn: document.getElementById("submitAnswerBtn"),
  nextQuestionBtn: document.getElementById("nextQuestionBtn"),
  resultPanel: document.getElementById("resultPanel"),
  resultStatus: document.getElementById("resultStatus"),
  correctAnswerText: document.getElementById("correctAnswerText"),
  explanationText: document.getElementById("explanationText"),
  memoryTipText: document.getElementById("memoryTipText"),
  wrongBookFilter: document.getElementById("wrongBookFilter"),
  redoWrongBookBtn: document.getElementById("redoWrongBookBtn"),
  wrongRedoSummary: document.getElementById("wrongRedoSummary"),
  wrongBookList: document.getElementById("wrongBookList"),
  importantBookList: document.getElementById("importantBookList"),
  clearWrongBookBtn: document.getElementById("clearWrongBookBtn"),
  clearImportantBookBtn: document.getElementById("clearImportantBookBtn"),
  practiceImportantBtn: document.getElementById("practiceImportantBtn"),
  exportDataBtn: document.getElementById("exportDataBtn"),
  importDataInput: document.getElementById("importDataInput"),
  clearAllDataBtn: document.getElementById("clearAllDataBtn"),
  examPaperList: document.getElementById("examPaperList"),
  backToExamListBtn: document.getElementById("backToExamListBtn"),
  backToExamListFromResultBtn: document.getElementById("backToExamListFromResultBtn"),
  examTimer: document.getElementById("examTimer"),
  examQuestionProgress: document.getElementById("examQuestionProgress"),
  examPaperTitle: document.getElementById("examPaperTitle"),
  examQuestionInfo: document.getElementById("examQuestionInfo"),
  examQuestionText: document.getElementById("examQuestionText"),
  examAnswerForm: document.getElementById("examAnswerForm"),
  examPrevQuestionBtn: document.getElementById("examPrevQuestionBtn"),
  examNextQuestionBtn: document.getElementById("examNextQuestionBtn"),
  submitExamBtn: document.getElementById("submitExamBtn"),
  examResultContent: document.getElementById("examResultContent"),
  sprintSetupPanel: document.getElementById("sprintSetupPanel"),
  sprintSizeSelect: document.getElementById("sprintSizeSelect"),
  startSprintBtn: document.getElementById("startSprintBtn"),
  sprintNotice: document.getElementById("sprintNotice"),
  sprintPracticePanel: document.getElementById("sprintPracticePanel"),
  sprintQuestionProgress: document.getElementById("sprintQuestionProgress"),
  sprintQuestionInfo: document.getElementById("sprintQuestionInfo"),
  sprintQuestionText: document.getElementById("sprintQuestionText"),
  sprintAnswerForm: document.getElementById("sprintAnswerForm"),
  sprintPrevQuestionBtn: document.getElementById("sprintPrevQuestionBtn"),
  sprintSubmitAnswerBtn: document.getElementById("sprintSubmitAnswerBtn"),
  sprintNextQuestionBtn: document.getElementById("sprintNextQuestionBtn"),
  sprintFinishBtn: document.getElementById("sprintFinishBtn"),
  sprintAnswerResultPanel: document.getElementById("sprintAnswerResultPanel"),
  sprintResultStatus: document.getElementById("sprintResultStatus"),
  sprintCorrectAnswerText: document.getElementById("sprintCorrectAnswerText"),
  sprintExplanationText: document.getElementById("sprintExplanationText"),
  sprintMemoryTipText: document.getElementById("sprintMemoryTipText"),
  sprintResultContent: document.getElementById("sprintResultContent"),
  memorizeSourceSelect: document.getElementById("memorizeSourceSelect"),
  memorizeChapterSelect: document.getElementById("memorizeChapterSelect"),
  memorizeChapterLabel: document.getElementById("memorizeChapterLabel"),
  startMemorizeBtn: document.getElementById("startMemorizeBtn"),
  memorizeNotice: document.getElementById("memorizeNotice"),
  memorizeProgressPrompt: document.getElementById("memorizeProgressPrompt"),
  memorizeProgressSummary: document.getElementById("memorizeProgressSummary"),
  continueMemorizeBtn: document.getElementById("continueMemorizeBtn"),
  restartMemorizeBtn: document.getElementById("restartMemorizeBtn"),
  clearMemorizeProgressBtn: document.getElementById("clearMemorizeProgressBtn"),
  memorizeQuestionPanel: document.getElementById("memorizeQuestionPanel"),
  memorizeProgress: document.getElementById("memorizeProgress"),
  memorizeInfo: document.getElementById("memorizeInfo"),
  memorizeText: document.getElementById("memorizeText"),
  memorizeOptions: document.getElementById("memorizeOptions"),
  memorizeToggleAnswerDefault: document.getElementById("memorizeToggleAnswerDefault"),
  memorizeToggleExplanationDefault: document.getElementById("memorizeToggleExplanationDefault"),
  memorizeToggleMemoryDefault: document.getElementById("memorizeToggleMemoryDefault"),
  memorizePrevBtn: document.getElementById("memorizePrevBtn"),
  memorizeShowAnswerBtn: document.getElementById("memorizeShowAnswerBtn"),
  memorizeShowExplanationBtn: document.getElementById("memorizeShowExplanationBtn"),
  memorizeShowMemoryBtn: document.getElementById("memorizeShowMemoryBtn"),
  memorizeMarkImportantBtn: document.getElementById("memorizeMarkImportantBtn"),
  memorizeNextBtn: document.getElementById("memorizeNextBtn"),
  memorizeExitBtn: document.getElementById("memorizeExitBtn"),
  memorizeRevealPanel: document.getElementById("memorizeRevealPanel"),
  memorizeAnswerBlock: document.getElementById("memorizeAnswerBlock"),
  memorizeExplanationBlock: document.getElementById("memorizeExplanationBlock"),
  memorizeMemoryTipBlock: document.getElementById("memorizeMemoryTipBlock"),
  masteryOverview: document.getElementById("masteryOverview"),
  masteryChapterList: document.getElementById("masteryChapterList"),
  frequentWrongList: document.getElementById("frequentWrongList")
};

init();

function init() {
  populateFilters();
  populateMemorizeChapters();
  applyFilters({ persist: false });
  updateStatsUI();
  renderWrongBook();
  renderImportantBook();
  bindEvents();
  renderResumePracticeCard();
}

function bindEvents() {
  elements.startPracticeBtn.addEventListener("click", startNormalPractice);
  elements.openExamBtn.addEventListener("click", openExamList);
  elements.openWrongBookBtn.addEventListener("click", () => showView("wrongbook"));
  elements.openImportantBookBtn.addEventListener("click", () => showView("important"));
  elements.openSprintBtn.addEventListener("click", openSprintMode);
  elements.openMemorizeBtn.addEventListener("click", openMemorizeMode);
  elements.openMasteryBtn.addEventListener("click", () => showView("mastery"));
  elements.openFrequentWrongBtn.addEventListener("click", () => showView("frequentWrong"));
  elements.resumePracticeBtn.addEventListener("click", resumeLastPractice);
  elements.clearResumeBtn.addEventListener("click", () => clearLastPracticeState());
  elements.backHomeButtons.forEach((button) => {
    button.addEventListener("click", () => showView("home"));
  });
  elements.chapterFilter.addEventListener("change", applyFilters);
  elements.questionTypeFilter.addEventListener("change", handleQuestionTypeChange);
  elements.subtypeFilter.addEventListener("change", applyFilters);
  elements.resetFilterBtn.addEventListener("click", resetFilters);
  elements.redoChapterBtn.addEventListener("click", redoCurrentChapter);
  elements.redoWeakChapterBtn.addEventListener("click", redoWeakCurrentChapter);
  elements.questionSearchInput.addEventListener("input", handleQuestionSearch);
  elements.prevQuestionBtn.addEventListener("click", goToPrevQuestion);
  elements.redoCurrentQuestionBtn.addEventListener("click", redoCurrentQuestion);
  elements.markImportantBtn.addEventListener("click", toggleImportantQuestion);
  elements.submitAnswerBtn.addEventListener("click", submitAnswer);
  elements.nextQuestionBtn.addEventListener("click", goToNextQuestion);
  elements.wrongBookFilter.addEventListener("change", () => {
    state.wrongBookFilter = elements.wrongBookFilter.value;
    renderWrongBook();
  });
  elements.redoWrongBookBtn.addEventListener("click", startWrongRedoPractice);
  elements.clearWrongBookBtn.addEventListener("click", clearWrongBook);
  elements.clearImportantBookBtn.addEventListener("click", clearImportantBook);
  elements.practiceImportantBtn.addEventListener("click", startImportantPractice);
  elements.exportDataBtn.addEventListener("click", exportBackupData);
  elements.importDataInput.addEventListener("change", importBackupData);
  elements.clearAllDataBtn.addEventListener("click", clearAllData);
  elements.backToExamListBtn.addEventListener("click", openExamList);
  elements.backToExamListFromResultBtn.addEventListener("click", openExamList);
  elements.examPrevQuestionBtn.addEventListener("click", goToPrevExamQuestion);
  elements.examNextQuestionBtn.addEventListener("click", goToNextExamQuestion);
  elements.submitExamBtn.addEventListener("click", confirmSubmitExam);
  elements.startSprintBtn.addEventListener("click", startSprintPractice);
  elements.sprintPrevQuestionBtn.addEventListener("click", () => goToSprintQuestion(state.sprint.currentIndex - 1));
  elements.sprintNextQuestionBtn.addEventListener("click", () => goToSprintQuestion(state.sprint.currentIndex + 1));
  elements.sprintSubmitAnswerBtn.addEventListener("click", submitSprintAnswer);
  elements.sprintFinishBtn.addEventListener("click", renderSprintFinalResult);
  elements.memorizeSourceSelect.addEventListener("change", handleMemorizeSourceChange);
  elements.startMemorizeBtn.addEventListener("click", startMemorizeMode);
  elements.memorizePrevBtn.addEventListener("click", () => goToMemorizeQuestion(state.memorize.currentIndex - 1));
  elements.memorizeNextBtn.addEventListener("click", () => goToMemorizeQuestion(state.memorize.currentIndex + 1));
  elements.memorizeExitBtn.addEventListener("click", exitMemorizeMode);
  elements.continueMemorizeBtn.addEventListener("click", continueMemorizeProgress);
  elements.restartMemorizeBtn.addEventListener("click", () => {
    elements.memorizeProgressPrompt.classList.add("hidden");
    startMemorizeMode();
  });
  elements.clearMemorizeProgressBtn.addEventListener("click", clearMemorizeProgress);
  elements.memorizeToggleAnswerDefault.addEventListener("click", () => toggleMemorizeDefault("showAnswerByDefault"));
  elements.memorizeToggleExplanationDefault.addEventListener("click", () => toggleMemorizeDefault("showExplanationByDefault"));
  elements.memorizeToggleMemoryDefault.addEventListener("click", () => toggleMemorizeDefault("showMemoryTipByDefault"));
  elements.memorizeShowAnswerBtn.addEventListener("click", () => toggleMemorizeBlock("answer"));
  elements.memorizeShowExplanationBtn.addEventListener("click", () => toggleMemorizeBlock("explanation"));
  elements.memorizeShowMemoryBtn.addEventListener("click", () => toggleMemorizeBlock("memoryTip"));
  elements.memorizeMarkImportantBtn.addEventListener("click", toggleMemorizeImportant);
}

function showView(viewName) {
  if (viewName !== "examPractice" && state.exam.timerId && !state.exam.submitted) {
    saveExamPracticeState({ render: false });
    stopExamTimer();
  }

  Object.entries(elements.views).forEach(([name, view]) => {
    view.classList.toggle("active", name === viewName);
  });

  if (viewName === "wrongbook") {
    renderWrongBook();
  }

  if (viewName === "important") {
    renderImportantBook();
  }

  if (viewName === "examList") {
    renderExamPaperList();
  }

  if (viewName === "home") {
    renderResumePracticeCard();
  }

  if (viewName === "mastery") {
    renderMasteryDashboard();
  }

  if (viewName === "frequentWrong") {
    renderFrequentWrongList();
  }
}

function isViewActive(viewName) {
  const view = elements.views[viewName];
  return Boolean(view && view.classList.contains("active"));
}

function renderWrongBookIfVisible() {
  if (isViewActive("wrongbook")) {
    renderWrongBook();
  }
}

function openExamList() {
  stopExamTimer();
  showView("examList");
}

function getExamPapers() {
  return Array.isArray(window.examPapers)
    ? window.examPapers
    : (typeof examPapers !== "undefined" && Array.isArray(examPapers) ? examPapers : []);
}

function renderExamPaperList() {
  const papers = getExamPapers();

  if (papers.length === 0) {
    elements.examPaperList.innerHTML = '<div class="empty-state">暂无真题套卷</div>';
    return;
  }

  elements.examPaperList.innerHTML = papers
    .map((paper) => `
      <article class="exam-paper-card">
        <div>
          <h3>${escapeHtml(paper.title || "未命名真题")}</h3>
          <p>年份：${escapeHtml(paper.year || "未知")}</p>
          <p>题目数量：${countExamQuestionItems(paper.questions)} 题</p>
        </div>
        <button class="primary-btn start-exam-btn" type="button" data-paper-id="${escapeHtml(paper.id)}">开始模拟</button>
      </article>
    `)
    .join("");

  elements.examPaperList.querySelectorAll(".start-exam-btn").forEach((button) => {
    button.addEventListener("click", () => {
      startExam(button.dataset.paperId);
    });
  });
}

function countExamQuestionItems(questions) {
  if (!Array.isArray(questions)) {
    return 0;
  }

  return questions.reduce((total, question) => {
    if ((isA3Group(question) || isBGroup(question)) && Array.isArray(question.subQuestions)) {
      return total + question.subQuestions.length;
    }
    return total + 1;
  }, 0);
}

function startExam(paperId) {
  const paper = getExamPapers().find((item) => item.id === paperId);

  if (!paper) {
    alert("未找到这套真题。");
    return;
  }

  if (!Array.isArray(paper.questions) || paper.questions.length === 0) {
    alert("该套真题暂未导入题目。");
    return;
  }

  stopExamTimer();
  state.exam = {
    paper,
    currentIndex: 0,
    answers: {},
    startedAt: Date.now(),
    elapsedSeconds: 0,
    timerId: null,
    submitted: false
  };
  elements.examTimer.textContent = "00:00";
  startExamTimer();
  renderExamQuestion();
  showView("examPractice");
  saveExamPracticeState();
}

function startExamTimer() {
  stopExamTimer();
  state.exam.timerId = window.setInterval(() => {
    if (!state.exam.startedAt) {
      return;
    }
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
    elements.examTimer.textContent = formatExamTime(state.exam.elapsedSeconds);
    const now = Date.now();
    if (now - lastExamAutoSaveAt >= EXAM_AUTO_SAVE_INTERVAL_MS) {
      saveExamPracticeState({ render: false });
    }
  }, 1000);
}

function stopExamTimer() {
  if (state.exam.timerId) {
    window.clearInterval(state.exam.timerId);
    state.exam.timerId = null;
  }
}

function formatExamTime(totalSeconds) {
  const seconds = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const restSeconds = seconds % 60;
  const two = (value) => String(value).padStart(2, "0");

  if (hours > 0) {
    return `${two(hours)}:${two(minutes)}:${two(restSeconds)}`;
  }

  return `${two(minutes)}:${two(restSeconds)}`;
}

function safeSetLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn(`保存本地数据失败：${key}`, error);
    return false;
  }
}

function safeRemoveLocalStorage(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`删除本地数据失败：${key}`, error);
    return false;
  }
}

function loadLastPracticeState() {
  const saved = localStorage.getItem(STORAGE_KEYS.lastPracticeState);
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return { invalid: true };
  }
}

function saveChapterPracticeState(options = {}) {
  if (state.practiceMode !== "normal" || state.wrongRedo.active || state.filteredQuestions.length === 0) {
    return;
  }

  const payload = {
    mode: "chapter",
    chapter: elements.chapterFilter.value || "全部",
    questionType: elements.questionTypeFilter.value || "选择题",
    subtype: elements.subtypeFilter.value || "全部",
    currentIndex: state.currentIndex,
    questionIds: state.filteredQuestions.map((question) => question.id),
    userAnswers: state.sessionAnswers,
    updatedAt: new Date().toISOString(),
    completed: false
  };
  safeSetLocalStorage(STORAGE_KEYS.lastPracticeState, JSON.stringify(payload));
  if (options.render === true || (options.render !== false && isViewActive("home"))) {
    renderResumePracticeCard();
  }
}

function saveExamPracticeState(options = {}) {
  if (!state.exam.paper || state.exam.submitted) {
    return;
  }

  const questions = Array.isArray(state.exam.paper.questions) ? state.exam.paper.questions : [];
  if (questions.length === 0) {
    return;
  }

  if (state.exam.startedAt) {
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
  }

  const payload = {
    mode: "exam",
    examId: state.exam.paper.id,
    examTitle: state.exam.paper.title || "未命名真题",
    currentIndex: state.exam.currentIndex,
    questionIds: questions.map((question) => question.id),
    userAnswers: state.exam.answers,
    elapsedSeconds: state.exam.elapsedSeconds,
    updatedAt: new Date().toISOString(),
    completed: false
  };
  safeSetLocalStorage(STORAGE_KEYS.lastPracticeState, JSON.stringify(payload));
  lastExamAutoSaveAt = Date.now();

  if (options.render !== false && isViewActive("home")) {
    renderResumePracticeCard();
  }
}

function clearLastPracticeState(options = {}) {
  safeRemoveLocalStorage(STORAGE_KEYS.lastPracticeState);
  renderResumePracticeCard();
  if (!options.silent) {
    alert("已清除上次练习记录。");
  }
}

function renderResumePracticeCard() {
  const record = loadLastPracticeState();
  if (!elements.resumePracticeCard) {
    return;
  }

  if (!record || record.completed) {
    elements.resumePracticeCard.classList.add("hidden");
    return;
  }

  const validation = validateLastPracticeState(record);
  elements.resumePracticeCard.classList.remove("hidden");
  elements.resumePracticeBtn.disabled = !validation.valid;

  if (!validation.valid) {
    elements.resumePracticeTitle.textContent = "上次练习记录已失效";
    elements.resumePracticeSummary.textContent = validation.message;
    return;
  }

  const total = Array.isArray(record.questionIds) ? record.questionIds.length : 0;
  const current = Math.min(Math.max(Number(record.currentIndex) || 0, 0), Math.max(total - 1, 0)) + 1;

  if (record.mode === "exam") {
    elements.resumePracticeTitle.textContent = "继续上次真题";
    elements.resumePracticeSummary.textContent = `${record.examTitle || "未命名真题"}｜第 ${current} / ${total} 题｜已用时 ${formatExamTime(record.elapsedSeconds)}`;
    return;
  }

  elements.resumePracticeTitle.textContent = "继续上次练习";
  elements.resumePracticeSummary.textContent = `${record.chapter || "全部"}｜第 ${current} / ${total} 题`;
}

function validateLastPracticeState(record) {
  if (!record || record.invalid || !record.mode) {
    return { valid: false, message: "上次练习记录已失效，可清除后重新开始。" };
  }

  if (record.completed) {
    return { valid: false, message: "上次练习已经完成，可清除记录。" };
  }

  if (!Array.isArray(record.questionIds) || record.questionIds.length === 0 || !Number.isFinite(Number(record.currentIndex))) {
    return { valid: false, message: "上次练习记录字段不完整，可清除后重新开始。" };
  }

  if (record.mode === "chapter") {
    const hasMissingQuestion = record.questionIds.some((id) => !QUESTION_ID_SET.has(String(id)));
    if (hasMissingQuestion) {
      return { valid: false, message: "题库已变化，上次练习记录已失效。" };
    }
    return { valid: true };
  }

  if (record.mode === "exam") {
    const paper = getExamPapers().find((item) => item.id === record.examId);
    if (!paper) {
      return { valid: false, message: "上次真题记录已失效，未找到对应套卷。" };
    }
    const questions = Array.isArray(paper.questions) ? paper.questions : [];
    const questionMap = new Map(questions.map((question) => [String(question.id), question]));
    const hasMissingQuestion = record.questionIds.some((id) => !questionMap.has(String(id)));
    if (hasMissingQuestion) {
      return { valid: false, message: "真题套卷内容已变化，上次真题记录已失效。" };
    }
    return { valid: true };
  }

  return { valid: false, message: "无法识别上次练习类型，可清除后重新开始。" };
}

function resumeLastPractice() {
  const record = loadLastPracticeState();
  const validation = validateLastPracticeState(record);
  if (!validation.valid) {
    alert(validation.message);
    renderResumePracticeCard();
    return;
  }

  if (record.mode === "exam") {
    resumeExamPractice(record);
    return;
  }

  resumeChapterPractice(record);
}

function resumeChapterPractice(record) {
  state.filteredQuestions = record.questionIds.map((id) => QUESTION_LOOKUP.get(String(id))).filter(Boolean);
  state.currentIndex = Math.min(Math.max(Number(record.currentIndex) || 0, 0), state.filteredQuestions.length - 1);
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  state.sessionAnswers = record.userAnswers && typeof record.userAnswers === "object" ? record.userAnswers : {};

  setSelectValue(elements.chapterFilter, record.chapter || "全部");
  setSelectValue(elements.questionTypeFilter, record.questionType || "选择题");
  updateSubtypeFilterState();
  setSelectValue(elements.subtypeFilter, record.subtype || "全部");
  updateSubtypeFilterState();

  renderQuestion();
  showView("practice");
  saveChapterPracticeState();
}

function resumeExamPractice(record) {
  const paper = getExamPapers().find((item) => item.id === record.examId);
  const questions = Array.isArray(paper.questions) ? paper.questions : [];
  const elapsedSeconds = Math.max(0, Number(record.elapsedSeconds) || 0);

  stopExamTimer();
  state.exam = {
    paper,
    currentIndex: Math.min(Math.max(Number(record.currentIndex) || 0, 0), questions.length - 1),
    answers: record.userAnswers && typeof record.userAnswers === "object" ? record.userAnswers : {},
    startedAt: Date.now() - elapsedSeconds * 1000,
    elapsedSeconds,
    timerId: null,
    submitted: false
  };
  elements.examTimer.textContent = formatExamTime(elapsedSeconds);
  startExamTimer();
  renderExamQuestion();
  showView("examPractice");
  saveExamPracticeState();
}

function setSelectValue(select, value) {
  const hasValue = [...select.options].some((option) => option.value === value);
  select.value = hasValue ? value : "全部";
}

function renderExamQuestion() {
  const paper = state.exam.paper;
  const questions = paper && Array.isArray(paper.questions) ? paper.questions : [];
  const question = questions[state.exam.currentIndex];

  if (!paper || !question) {
    elements.examQuestionProgress.textContent = "第 0 / 0 题";
    elements.examPaperTitle.textContent = "";
    elements.examQuestionInfo.innerHTML = "";
    elements.examQuestionText.textContent = "暂无题目";
    elements.examAnswerForm.innerHTML = "";
    elements.examPrevQuestionBtn.disabled = true;
    elements.examNextQuestionBtn.disabled = true;
    elements.submitExamBtn.disabled = true;
    return;
  }

  elements.examQuestionProgress.textContent = `第 ${state.exam.currentIndex + 1} / ${questions.length} 题`;
  elements.examPaperTitle.textContent = paper.title || "";
  elements.examQuestionInfo.innerHTML = renderQuestionInfo(question);
  elements.examPrevQuestionBtn.disabled = state.exam.currentIndex === 0;
  elements.examNextQuestionBtn.disabled = state.exam.currentIndex >= questions.length - 1;
  elements.submitExamBtn.disabled = false;

  if (isA3Group(question)) {
    renderExamA3Question(question);
    return;
  }

  if (isBGroup(question)) {
    renderExamBQuestion(question);
    return;
  }

  renderExamSingleQuestion(question);
}

function renderExamSingleQuestion(question) {
  const key = getExamAnswerKey(state.exam.currentIndex);
  const savedAnswer = state.exam.answers[key] || "";
  const isMultiple = isMultipleChoiceQuestion(question);
  const options = normalizeOptionsForStorage(question.options || []);

  elements.examQuestionText.textContent = question.question || "未命名题目";
  elements.examAnswerForm.innerHTML = options.length > 0
    ? options.map((option, index) => {
        const letter = String.fromCharCode(65 + index);
        const checked = isMultiple ? savedAnswer.includes(letter) : savedAnswer === letter;
        return `
          <label class="option-item">
            <input type="${isMultiple ? "checkbox" : "radio"}" name="exam-answer" value="${letter}" ${checked ? "checked" : ""}>
            <span class="option-letter">${letter}</span>
            <span>${escapeHtml(option)}</span>
          </label>
        `;
      }).join("")
    : '<div class="empty-state">本题暂无选项</div>';

  elements.examAnswerForm.querySelectorAll("input[name='exam-answer']").forEach((input) => {
    input.addEventListener("change", () => {
      state.exam.answers[key] = getSelectedExamAnswer("exam-answer");
      saveExamPracticeState();
    });
  });
}

function renderExamA3Question(question) {
  elements.examQuestionText.textContent = `共用题干：${question.stem || ""}`;
  elements.examAnswerForm.innerHTML = question.subQuestions
    .map((subQuestion) => renderExamSubQuestion(question, subQuestion, "a3"))
    .join("");
  bindExamSubQuestionInputs(question);
}

function renderExamBQuestion(question) {
  elements.examQuestionText.textContent = "共用备选答案";
  elements.examAnswerForm.innerHTML = `
    <section class="shared-options">
      <h3>共用备选答案</h3>
      <div class="shared-options-list">
        ${question.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
    </section>
    ${question.subQuestions.map((subQuestion) => renderExamSubQuestion(question, subQuestion, "b")).join("")}
  `;
  bindExamSubQuestionInputs(question);
}

function renderExamSubQuestion(groupQuestion, subQuestion, groupType) {
  const key = getExamAnswerKey(state.exam.currentIndex, subQuestion.subId);
  const savedAnswer = state.exam.answers[key] || "";
  const inputName = `exam-answer-${state.exam.currentIndex}-${subQuestion.subId}`;
  const options = groupType === "b"
    ? normalizeSharedOptions(groupQuestion.sharedOptions || [])
    : normalizeOptionsForStorage(subQuestion.options || []);
  const isMultiple = subQuestion.subtype === "X型题" || /^[A-Z]{2,}$/.test(String(subQuestion.answer || ""));

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question || "")}</p>
      <div class="${groupType === "b" ? "b-answer-row" : "options-list"}">
        ${options.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = isMultiple ? savedAnswer.includes(letter) : savedAnswer === letter;
          return groupType === "b"
            ? `
              <label class="b-answer-choice">
                <input type="${isMultiple ? "checkbox" : "radio"}" name="${inputName}" value="${letter}" ${checked ? "checked" : ""}>
                <span>${letter}</span>
              </label>
            `
            : `
              <label class="option-item">
                <input type="${isMultiple ? "checkbox" : "radio"}" name="${inputName}" value="${letter}" ${checked ? "checked" : ""}>
                <span class="option-letter">${letter}</span>
                <span>${escapeHtml(option)}</span>
              </label>
            `;
        }).join("")}
      </div>
    </article>
  `;
}

function bindExamSubQuestionInputs(groupQuestion) {
  groupQuestion.subQuestions.forEach((subQuestion) => {
    const inputName = `exam-answer-${state.exam.currentIndex}-${subQuestion.subId}`;
    const key = getExamAnswerKey(state.exam.currentIndex, subQuestion.subId);
    elements.examAnswerForm.querySelectorAll(`input[name="${inputName}"]`).forEach((input) => {
      input.addEventListener("change", () => {
        state.exam.answers[key] = getSelectedExamAnswer(inputName);
        saveExamPracticeState();
      });
    });
  });
}

function getSelectedExamAnswer(inputName) {
  return [...elements.examAnswerForm.querySelectorAll(`input[name="${inputName}"]:checked`)]
    .map((input) => input.value)
    .sort()
    .join("");
}

function getExamAnswerKey(questionIndex, subId = "") {
  return subId === "" ? `q-${questionIndex}` : `q-${questionIndex}-${subId}`;
}

function goToPrevExamQuestion() {
  if (state.exam.currentIndex <= 0) {
    return;
  }

  state.exam.currentIndex -= 1;
  renderExamQuestion();
  saveExamPracticeState();
}

function goToNextExamQuestion() {
  const questions = state.exam.paper && Array.isArray(state.exam.paper.questions)
    ? state.exam.paper.questions
    : [];

  if (state.exam.currentIndex >= questions.length - 1) {
    return;
  }

  state.exam.currentIndex += 1;
  renderExamQuestion();
  saveExamPracticeState();
}

function confirmSubmitExam() {
  if (!state.exam.paper) {
    return;
  }

  if (!confirm("确定要交卷吗？交卷后将显示答案和解析。")) {
    return;
  }

  submitExam();
}

function submitExam() {
  saveExamPracticeState();
  state.exam.submitted = true;
  if (state.exam.startedAt) {
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
  }
  stopExamTimer();
  const result = buildExamResult();
  addExamAnswersToPracticeRecords(result);
  addExamWrongAnswersToWrongBook(result);
  saveExamResult(result);
  savePracticeRecords();
  saveWrongBook();
  updateStatsUI();
  renderWrongBookIfVisible();
  renderExamResult(result);
  clearLastPracticeState({ silent: true });
  showView("examResult");
}

function buildExamResult() {
  const paper = state.exam.paper;
  const details = collectExamResultDetails();
  const answeredCount = details.filter((item) => item.userAnswer).length;
  const correctCount = details.filter((item) => item.isCorrect).length;
  const totalCount = details.length;
  const wrongCount = totalCount - correctCount;
  const accuracy = totalCount === 0 ? 0 : Math.round((correctCount / totalCount) * 100);

  return {
    paperId: paper.id,
    title: paper.title || "未命名真题",
    submittedAt: new Date().toISOString(),
    elapsedSeconds: state.exam.elapsedSeconds,
    elapsedText: formatExamTime(state.exam.elapsedSeconds),
    totalCount,
    answeredCount,
    correctCount,
    wrongCount,
    accuracy,
    details
  };
}

function collectExamResultDetails() {
  const questions = state.exam.paper && Array.isArray(state.exam.paper.questions)
    ? state.exam.paper.questions
    : [];

  return questions.flatMap((question, questionIndex) => {
    if (isA3Group(question)) {
      return question.subQuestions.map((subQuestion) => createExamDetail(question, subQuestion, questionIndex));
    }

    if (isBGroup(question)) {
      return question.subQuestions.map((subQuestion) => createExamDetail(question, subQuestion, questionIndex));
    }

    return [createExamDetail(question, null, questionIndex)];
  });
}

function createExamDetail(question, subQuestion, questionIndex) {
  const key = getExamAnswerKey(questionIndex, subQuestion ? subQuestion.subId : "");
  const userAnswer = state.exam.answers[key] || "";
  const answerOwner = subQuestion || question;
  const correctAnswer = answerOwner.answer || "";
  const optionOwner = isBGroup(question) ? question : answerOwner;
  const sourceQuestionId = question.id || `exam-question-${questionIndex + 1}`;
  const wrongBookId = getExamWrongId(state.exam.paper.id, sourceQuestionId, subQuestion ? subQuestion.subId : "");
  const displayNumber = subQuestion
    ? `${questionIndex + 1}-${subQuestion.subId}`
    : `${questionIndex + 1}`;
  const questionText = subQuestion
    ? `${isA3Group(question) ? `${question.stem || ""} ` : ""}小题${subQuestion.subId}：${subQuestion.question || ""}`
    : getQuestionTitle(question);

  return {
    number: displayNumber,
    question: subQuestion ? `${subQuestion.question || ""}` : getQuestionTitle(question),
    userAnswer,
    userAnswerText: userAnswer ? getAnswerText(optionOwner, userAnswer) : "未作答",
    correctAnswer,
    correctAnswerText: correctAnswer ? getAnswerText(optionOwner, correctAnswer) : "暂无答案",
    isCorrect: normalizeAnswer(userAnswer) === normalizeAnswer(correctAnswer),
    explanation: answerOwner.explanation || "暂无解析",
    memoryTip: answerOwner.memoryTip || "暂无记忆提示",
    wrongBookItem: {
      id: wrongBookId,
      originalId: sourceQuestionId,
      parentId: subQuestion ? sourceQuestionId : "",
      subId: subQuestion ? subQuestion.subId : "",
      sourceType: "exam",
      sourceName: state.exam.paper.title || "未命名真题",
      examId: state.exam.paper.id,
      subject: question.subject || state.exam.paper.subject || "系统解剖学",
      chapter: question.chapter || "真题模拟",
      questionType: question.questionType || "选择题",
      subtype: question.subtype || "",
      topic: question.topic || "综合",
      difficulty: question.difficulty || "真题",
      question: questionText,
      options: normalizeOptionsForStorage(optionOwner.options || optionOwner.sharedOptions || []),
      answer: correctAnswer,
      explanation: answerOwner.explanation || "暂无解析",
      memoryTip: answerOwner.memoryTip || "暂无记忆提示"
    }
  };
}

function addExamWrongAnswersToWrongBook(result) {
  result.details
    .filter((detail) => !detail.isCorrect)
    .forEach((detail) => {
      upsertWrongBookItem({
        ...detail.wrongBookItem,
        selectedAnswer: detail.userAnswer,
        wrongAt: result.submittedAt
      });
    });
}

function addExamAnswersToPracticeRecords(result) {
  result.details.forEach((detail) => {
    const item = detail.wrongBookItem || {};
    updatePracticeRecord({
      key: item.id,
      sourceType: "exam",
      sourceName: result.title || item.sourceName || "未命名真题",
      questionId: item.originalId || item.id,
      examId: result.paperId || item.examId || "",
      chapter: item.chapter || "真题模拟",
      lastAnswer: detail.userAnswer || "",
      correctAnswer: detail.correctAnswer || item.answer || "",
      lastResult: detail.isCorrect ? "correct" : "wrong"
    });
  });
}

function saveExamResult(result) {
  safeSetLocalStorage(STORAGE_KEYS.examResults, JSON.stringify(result));
}

function renderExamResult(result) {
  elements.examResultContent.innerHTML = `
    <section class="wrong-list">
      <div class="section-heading">
        <div>
          <p class="section-kicker">Result</p>
          <h2>${escapeHtml(result.title)}</h2>
        </div>
      </div>
      <div class="exam-summary-grid">
        <article class="stat-card"><span>总题数</span><strong>${result.totalCount}</strong></article>
        <article class="stat-card"><span>已答题数</span><strong>${result.answeredCount}</strong></article>
        <article class="stat-card"><span>正确题数</span><strong>${result.correctCount}</strong></article>
        <article class="stat-card"><span>错误题数</span><strong>${result.wrongCount}</strong></article>
        <article class="stat-card"><span>正确率</span><strong>${result.accuracy}%</strong></article>
        <article class="stat-card"><span>本次用时</span><strong>${escapeHtml(result.elapsedText)}</strong></article>
      </div>
      <p class="exam-time-line">本次用时：${escapeHtml(result.elapsedText)}</p>
      <div class="exam-detail-list">
        ${result.details.map((item) => `
          <article class="wrong-card">
            <h3>第 ${escapeHtml(item.number)} 题：${escapeHtml(item.question)}</h3>
            <p><strong>你的答案：</strong>${escapeHtml(item.userAnswerText)}</p>
            <p><strong>正确答案：</strong>${escapeHtml(item.correctAnswerText)}</p>
            <p><strong>正误：</strong><span class="${item.isCorrect ? "result-status correct" : "result-status wrong"}">${item.isCorrect ? "正确" : "错误"}</span></p>
            <p><strong>解析：</strong>${escapeHtml(item.explanation)}</p>
            <p><strong>记忆提示：</strong>${escapeHtml(item.memoryTip)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function populateFilters() {
  fillSelect(elements.chapterFilter, CHAPTER_OPTIONS);
  fillSelect(elements.questionTypeFilter, QUESTION_TYPE_OPTIONS);
  fillSelect(elements.subtypeFilter, SUBTYPE_OPTIONS);
  updateSubtypeFilterState();
}

function fillSelect(select, values) {
  select.innerHTML = values
    .map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");
}

function applyFilters(options = {}) {
  const shouldSave = options.persist !== false;
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  const selectedChapter = elements.chapterFilter.value;
  const selectedQuestionType = elements.questionTypeFilter.value || "选择题";
  const selectedSubtype = elements.subtypeFilter.value;
  updateSubtypeFilterState();

  state.filteredQuestions = QUESTIONS.filter((item) => {
    const chapterMatched = selectedChapter === "全部" || item.chapter === selectedChapter;
    const questionTypeMatched = item.questionType === selectedQuestionType;
    const subtypeMatched = selectedQuestionType !== "选择题"
      || selectedSubtype === "全部"
      || item.subtype === selectedSubtype;
    return chapterMatched && questionTypeMatched && subtypeMatched;
  });

  state.currentIndex = 0;
  renderQuestion();
  if (shouldSave) {
    saveChapterPracticeState();
  }
}

function startNormalPractice() {
  state.wrongRedo.active = false;
  applyFilters();
  showView("practice");
  saveChapterPracticeState();
}

function startImportantPractice() {
  const importantIds = new Set(state.importantBook);
  state.filteredQuestions = QUESTIONS.filter((item) => importantIds.has(item.id));
  state.currentIndex = 0;
  state.practiceMode = "important";
  state.wrongRedo.active = false;
  renderQuestion();
  showView("practice");
}

function handleQuestionTypeChange() {
  updateSubtypeFilterState();
  applyFilters();
}

function updateSubtypeFilterState() {
  const isChoiceMode = elements.questionTypeFilter.value !== "综合分析题";
  elements.subtypeFilter.disabled = !isChoiceMode;
  elements.subtypeFilterLabel.classList.toggle("hidden", !isChoiceMode);
  if (!isChoiceMode) {
    elements.subtypeFilter.value = "全部";
  }
}

function resetFilters() {
  elements.chapterFilter.value = "全部";
  elements.questionTypeFilter.value = "选择题";
  elements.subtypeFilter.value = "全部";
  updateSubtypeFilterState();
  applyFilters();
}

function handleQuestionSearch() {
  const keyword = elements.questionSearchInput.value.trim();

  if (!keyword) {
    elements.searchResults.innerHTML = '<p class="search-message">请输入关键词</p>';
    return;
  }

  const results = searchQuestions(keyword).slice(0, 30);

  if (results.length === 0) {
    elements.searchResults.innerHTML = '<p class="search-message">未找到相关题目</p>';
    return;
  }

  elements.searchResults.innerHTML = results
    .map((result) => `
      <button class="search-result-item" type="button" data-question-id="${result.questionId}">
        <span class="search-result-main">${escapeHtml(result.displayId)}｜${escapeHtml(truncateText(result.title, 42))}</span>
        <span class="search-result-meta">${escapeHtml(result.questionType || "待核对")}｜${escapeHtml(result.subtype || "-")}｜${escapeHtml(result.topic || "综合")}｜${escapeHtml(result.answer || "")}</span>
      </button>
    `)
    .join("");

  elements.searchResults.querySelectorAll(".search-result-item").forEach((button) => {
    button.addEventListener("click", () => {
      jumpToQuestionFromSearch(Number(button.dataset.questionId));
    });
  });
}

function searchQuestions(keyword) {
  const normalizedKeyword = normalizeSearchText(keyword);
  const results = [];

  QUESTIONS.forEach((question) => {
    if (isA3Group(question)) {
      const groupText = [
        question.id,
        ...(question.originalIds || []),
        question.stem,
        question.topic,
        question.answer,
        question.explanation,
        question.memoryTip
      ];

      if (matchesSearch(groupText, normalizedKeyword)) {
        results.push(createSearchResult(question, question.id, question.stem, collectGroupAnswers(question)));
      }

      question.subQuestions.forEach((subQuestion) => {
        const subText = [
          subQuestion.originalId,
          subQuestion.subId,
          subQuestion.question,
          subQuestion.answer,
          subQuestion.explanation,
          subQuestion.memoryTip,
          question.stem,
          question.topic
        ];

        if (matchesSearch(subText, normalizedKeyword)) {
          results.push(createSearchResult(question, subQuestion.originalId || question.id, subQuestion.question, subQuestion.answer));
        }
      });
      return;
    }

    if (isBGroup(question)) {
      const groupText = [
        question.id,
        ...(question.originalIds || []),
        question.topic,
        question.sharedOptions,
        question.answer,
        question.explanation,
        question.memoryTip
      ];

      if (matchesSearch(groupText, normalizedKeyword)) {
        results.push(createSearchResult(question, question.id, getQuestionTitle(question), collectGroupAnswers(question)));
      }

      question.subQuestions.forEach((subQuestion) => {
        const subText = [
          subQuestion.originalId,
          subQuestion.subId,
          subQuestion.question,
          subQuestion.answer,
          subQuestion.explanation,
          subQuestion.memoryTip,
          question.topic,
          question.sharedOptions
        ];

        if (matchesSearch(subText, normalizedKeyword)) {
          results.push(createSearchResult(question, subQuestion.originalId || question.id, subQuestion.question, subQuestion.answer));
        }
      });
      return;
    }

    const questionText = [
      question.id,
      question.question,
      question.topic,
      question.answer,
      question.explanation,
      question.memoryTip
    ];

    if (matchesSearch(questionText, normalizedKeyword)) {
      results.push(createSearchResult(question, question.id, getQuestionTitle(question), question.answer));
    }
  });

  return dedupeSearchResults(results);
}

function matchesSearch(values, keyword) {
  return normalizeSearchText(flattenSearchValues(values)).includes(keyword);
}

function flattenSearchValues(value) {
  if (Array.isArray(value)) {
    return value.map(flattenSearchValues).join(" ");
  }

  return String(value || "");
}

function normalizeSearchText(value) {
  return String(value || "").toLowerCase();
}

function createSearchResult(question, displayId, title, answer) {
  return {
    questionId: question.id,
    displayId,
    title: title || getQuestionTitle(question),
    questionType: question.questionType,
    subtype: question.subtype,
    topic: question.topic,
    answer
  };
}

function dedupeSearchResults(results) {
  const seen = new Set();
  return results.filter((result) => {
    const key = `${result.questionId}-${result.displayId}-${result.title}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function collectGroupAnswers(question) {
  if (!Array.isArray(question.subQuestions)) {
    return question.answer || "";
  }

  return question.subQuestions
    .map((subQuestion) => subQuestion.answer)
    .filter(Boolean)
    .join("/");
}

function jumpToQuestionFromSearch(questionId) {
  const index = QUESTIONS.findIndex((question) => question.id === questionId);
  if (index === -1) {
    return;
  }

  state.filteredQuestions = [...QUESTIONS];
  state.currentIndex = index;
  state.practiceMode = "search";
  state.wrongRedo.active = false;
  renderQuestion();
  showView("practice");
}

function renderQuestion() {
  const question = state.filteredQuestions[state.currentIndex];
  elements.resultPanel.classList.add("hidden");
  elements.submitAnswerBtn.classList.remove("hidden");
  elements.submitAnswerBtn.textContent = "提交答案";
  elements.submitAnswerBtn.disabled = false;

  if (!question) {
    state.selectedAnswer = "";
    state.hasSubmitted = false;
    elements.questionProgress.textContent = "第 0 / 0 题";
    elements.questionInfo.innerHTML = "";
    elements.practiceRecordStatus.innerHTML = "";
    elements.questionText.textContent = "当前筛选条件下没有题目。";
    elements.answerForm.innerHTML = "";
    elements.prevQuestionBtn.disabled = true;
    elements.nextQuestionBtn.disabled = true;
    elements.redoCurrentQuestionBtn.disabled = true;
    elements.markImportantBtn.disabled = true;
    elements.importantStatus.textContent = "";
    elements.submitAnswerBtn.classList.remove("hidden");
    elements.submitAnswerBtn.disabled = true;
    return;
  }

  if (isA3Group(question)) {
    renderA3GroupQuestion(question);
    return;
  }

  if (isBGroup(question)) {
    renderBGroupQuestion(question);
    return;
  }

  if (isComprehensiveQuestion(question)) {
    renderComprehensiveQuestion(question);
    return;
  }

  const saved = state.sessionAnswers[question.id];
  state.selectedAnswer = saved ? saved.selectedAnswer : "";
  state.hasSubmitted = Boolean(saved && saved.hasSubmitted);
  const options = normalizeOptionsForStorage(question.options || []);

  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">大题型：<strong>${escapeHtml(question.questionType || "待核对")}</strong></span>
    ${question.subtype ? `<span class="info-chip">选择题亚型：<strong>${escapeHtml(question.subtype)}</strong></span>` : ""}
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
  renderPracticeRecordStatus(question);
  elements.questionText.textContent = question.question;
  const isMultiple = isMultipleChoiceQuestion(question);
  elements.answerForm.innerHTML = options
    .map((option, index) => {
      const letter = String.fromCharCode(65 + index);
      const checked = isMultiple
        ? state.selectedAnswer.includes(letter)
        : state.selectedAnswer === letter;
      const disabled = state.hasSubmitted ? "disabled" : "";
      return `
        <label class="option-item">
          <input type="${isMultiple ? "checkbox" : "radio"}" name="answer" value="${letter}" ${checked ? "checked" : ""} ${disabled}>
          <span class="option-letter">${letter}</span>
          <span>${escapeHtml(option)}</span>
        </label>
      `;
    })
    .join("");

  elements.answerForm.querySelectorAll("input[name='answer']").forEach((input) => {
    input.addEventListener("change", () => {
      state.selectedAnswer = getSelectedAnswerFromForm();
      if (state.practiceMode === "normal") {
        state.sessionAnswers[question.id] = {
          selectedAnswer: state.selectedAnswer,
          hasSubmitted: false,
          isCorrect: null
        };
        saveChapterPracticeState();
      }
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.redoCurrentQuestionBtn.disabled = false;
  elements.markImportantBtn.disabled = state.practiceMode === "wrongRedo";
  updateImportantButton(question.id);
  elements.importantStatus.textContent = getWrongRedoStatusText();
  elements.submitAnswerBtn.disabled = state.hasSubmitted;

  if (state.hasSubmitted) {
    showResult(question, saved.isCorrect);
    renderWrongRedoAction(question, saved.isCorrect);
  }
}

function renderA3GroupQuestion(question) {
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = renderQuestionInfo(question);
  renderPracticeRecordStatus(question);
  elements.questionText.textContent = `共用题干：${question.stem}`;
  elements.answerForm.innerHTML = question.subQuestions
    .map((subQuestion) => renderSubQuestion(question, subQuestion))
    .join("");

  elements.answerForm.querySelectorAll(".submit-sub-question-btn").forEach((button) => {
    button.addEventListener("click", () => {
      submitSubQuestion(question, button.dataset.subId);
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.redoCurrentQuestionBtn.disabled = false;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.classList.add("hidden");
  elements.submitAnswerBtn.disabled = true;
}

function renderQuestionInfo(question) {
  return `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">大题型：<strong>${escapeHtml(question.questionType || "待核对")}</strong></span>
    ${question.subtype ? `<span class="info-chip">选择题亚型：<strong>${escapeHtml(question.subtype)}</strong></span>` : ""}
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
}

function renderComprehensiveQuestion(question) {
  const saved = state.sessionAnswers[question.id];
  state.selectedAnswer = saved ? saved.selectedAnswer : "";
  state.hasSubmitted = Boolean(saved && saved.hasSubmitted);

  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">题型：<strong>综合分析题</strong></span>
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
  renderPracticeRecordStatus(question);
  elements.questionText.textContent = question.question;
  elements.answerForm.innerHTML = `
    <label class="analysis-answer-label" for="analysisAnswerInput">
      <span>我的答案：</span>
      <textarea id="analysisAnswerInput" placeholder="可以写下自己的思路，不会自动判分。" ${state.hasSubmitted ? "disabled" : ""}>${escapeHtml(state.selectedAnswer)}</textarea>
    </label>
  `;

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.redoCurrentQuestionBtn.disabled = false;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.textContent = "显示参考答案";
  elements.submitAnswerBtn.disabled = state.hasSubmitted;

  if (state.hasSubmitted) {
    showComprehensiveResult(question);
  }
}

function renderBGroupQuestion(question) {
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = renderQuestionInfo(question);
  renderPracticeRecordStatus(question);
  elements.questionText.textContent = "共用备选答案";
  elements.answerForm.innerHTML = `
    <section class="shared-options">
      <h3>共用备选答案</h3>
      <div class="shared-options-list">
        ${question.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
    </section>
    ${question.subQuestions.map((subQuestion) => renderBSubQuestion(question, subQuestion)).join("")}
  `;

  elements.answerForm.querySelectorAll(".submit-b-sub-question-btn").forEach((button) => {
    button.addEventListener("click", () => {
      submitBSubQuestion(question, button.dataset.subId);
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.redoCurrentQuestionBtn.disabled = false;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.classList.add("hidden");
  elements.submitAnswerBtn.disabled = true;
}

function renderBSubQuestion(groupQuestion, subQuestion) {
  const key = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  const saved = state.sessionAnswers[key];
  const selectedAnswer = saved ? saved.selectedAnswer : "";
  const submitted = Boolean(saved && saved.hasSubmitted);
  const inputName = `answer-${groupQuestion.id}-${subQuestion.subId}`;
  const options = normalizeOptionsForStorage(subQuestion.options || []);

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question)}</p>
      <div class="sub-record">${renderPracticeRecordSummary(getChapterPracticeRecordKey(groupQuestion.id, subQuestion.subId))}</div>
      <div class="b-answer-row" role="group" aria-label="小题${escapeHtml(subQuestion.subId)}选项">
        ${groupQuestion.sharedOptions.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = selectedAnswer === letter ? "checked" : "";
          const disabled = submitted ? "disabled" : "";
          return `
            <label class="b-answer-choice">
              <input type="radio" name="${inputName}" value="${letter}" ${checked} ${disabled}>
              <span>${letter}</span>
            </label>
          `;
        }).join("")}
      </div>
      <button class="primary-btn compact submit-b-sub-question-btn" type="button" data-sub-id="${escapeHtml(subQuestion.subId)}" ${submitted ? "disabled" : ""}>提交第${escapeHtml(subQuestion.subId)}小题</button>
      ${submitted ? renderBSubQuestionResult(groupQuestion, subQuestion, saved.isCorrect) : ""}
    </article>
  `;
}

function submitBSubQuestion(groupQuestion, subId) {
  const subQuestion = groupQuestion.subQuestions.find((item) => item.subId === subId);
  const key = getSubQuestionKey(groupQuestion.id, subId);

  if (!subQuestion || state.sessionAnswers[key]) {
    return;
  }

  const checked = elements.answerForm.querySelector(`input[name="answer-${groupQuestion.id}-${subId}"]:checked`);
  if (!checked) {
    alert(`请先选择第${subId}小题的答案。`);
    return;
  }

  const selectedAnswer = checked.value;
  const isCorrect = selectedAnswer === subQuestion.answer;
  state.sessionAnswers[key] = {
    selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  state.stats.totalAnswered += 1;
  if (isCorrect) {
    state.stats.totalCorrect += 1;
  } else {
    addBSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer);
  }
  updateChapterSubQuestionPracticeRecord(groupQuestion, subQuestion, selectedAnswer, isCorrect);

  saveStats();
  saveWrongBook();
  savePracticeRecords();
  updateStatsUI();
  renderWrongBookIfVisible();
  renderQuestion();
  saveChapterPracticeState();
}

function renderBSubQuestionResult(groupQuestion, subQuestion, isCorrect) {
  return `
    <section class="result-panel sub-result">
      <p class="result-status ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "回答正确" : "回答错误"}</p>
      <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(groupQuestion, subQuestion.answer))}</p>
      <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
      <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
    </section>
  `;
}

function renderSubQuestion(groupQuestion, subQuestion) {
  const key = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  const saved = state.sessionAnswers[key];
  const selectedAnswer = saved ? saved.selectedAnswer : "";
  const submitted = Boolean(saved && saved.hasSubmitted);
  const inputName = `answer-${groupQuestion.id}-${subQuestion.subId}`;
  const options = normalizeOptionsForStorage(subQuestion.options || []);

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question)}</p>
      <div class="sub-record">${renderPracticeRecordSummary(getChapterPracticeRecordKey(groupQuestion.id, subQuestion.subId))}</div>
      <div class="options-list">
        ${options.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = selectedAnswer === letter ? "checked" : "";
          const disabled = submitted ? "disabled" : "";
          return `
            <label class="option-item">
              <input type="radio" name="${inputName}" value="${letter}" ${checked} ${disabled}>
              <span class="option-letter">${letter}</span>
              <span>${escapeHtml(option)}</span>
            </label>
          `;
        }).join("")}
      </div>
      <button class="primary-btn compact submit-sub-question-btn" type="button" data-sub-id="${escapeHtml(subQuestion.subId)}" ${submitted ? "disabled" : ""}>提交第${escapeHtml(subQuestion.subId)}小题</button>
      ${submitted ? renderSubQuestionResult(subQuestion, saved.isCorrect) : ""}
    </article>
  `;
}

function submitSubQuestion(groupQuestion, subId) {
  const subQuestion = groupQuestion.subQuestions.find((item) => item.subId === subId);
  const key = getSubQuestionKey(groupQuestion.id, subId);

  if (!subQuestion || state.sessionAnswers[key]) {
    return;
  }

  const checked = elements.answerForm.querySelector(`input[name="answer-${groupQuestion.id}-${subId}"]:checked`);
  if (!checked) {
    alert(`请先选择第${subId}小题的答案。`);
    return;
  }

  const selectedAnswer = checked.value;
  const isCorrect = normalizeAnswer(selectedAnswer) === normalizeAnswer(subQuestion.answer);
  state.sessionAnswers[key] = {
    selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  state.stats.totalAnswered += 1;
  if (isCorrect) {
    state.stats.totalCorrect += 1;
  } else {
    addSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer);
  }
  updateChapterSubQuestionPracticeRecord(groupQuestion, subQuestion, selectedAnswer, isCorrect);

  saveStats();
  saveWrongBook();
  savePracticeRecords();
  updateStatsUI();
  renderWrongBookIfVisible();
  renderQuestion();
  saveChapterPracticeState();
}

function renderSubQuestionResult(subQuestion, isCorrect) {
  return `
    <section class="result-panel sub-result">
      <p class="result-status ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "回答正确" : "回答错误"}</p>
      <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(subQuestion, subQuestion.answer))}</p>
      <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
      <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
    </section>
  `;
}

function submitAnswer() {
  const question = state.filteredQuestions[state.currentIndex];

  if (!question || state.hasSubmitted) {
    return;
  }

  if (state.practiceMode === "wrongRedo") {
    submitWrongRedoAnswer(question);
    return;
  }

  if (isComprehensiveQuestion(question)) {
    showReferenceAnswer(question);
    return;
  }

  if (!state.selectedAnswer) {
    alert("请先选择一个答案。");
    return;
  }

  const isCorrect = normalizeAnswer(state.selectedAnswer) === normalizeAnswer(question.answer);
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true,
    isCorrect: isCheckableChoiceAnswer(question.answer) ? isCorrect : null
  };

  if (isCheckableChoiceAnswer(question.answer)) {
    state.stats.totalAnswered += 1;
    if (isCorrect) {
      state.stats.totalCorrect += 1;
    } else {
      addToWrongBook(question, state.selectedAnswer);
    }
    updateChapterQuestionPracticeRecord(question, state.selectedAnswer, isCorrect);
  }

  saveStats();
  saveWrongBook();
  savePracticeRecords();
  updateStatsUI();
  renderWrongBookIfVisible();
  renderQuestion();
  saveChapterPracticeState();
}

function showReferenceAnswer(question) {
  const answerInput = document.getElementById("analysisAnswerInput");
  state.selectedAnswer = answerInput ? answerInput.value.trim() : "";
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true
  };
  updateChapterQuestionPracticeRecord(question, state.selectedAnswer, true);
  savePracticeRecords();

  renderQuestion();
  saveChapterPracticeState();
}

function toggleImportantQuestion() {
  const question = state.filteredQuestions[state.currentIndex];
  if (!question) {
    return;
  }

  if (isImportant(question.id)) {
    removeFromImportantBook(question.id);
    elements.importantStatus.textContent = "已取消重点";
  } else {
    addToImportantBook(question.id);
    elements.importantStatus.textContent = "已加入重点题";
  }

  saveImportantBook();
  updateImportantButton(question.id);
  renderImportantBook();
}

function updateImportantButton(questionId) {
  const important = isImportant(questionId);
  elements.markImportantBtn.textContent = important ? "取消重点" : "标记重点";
  elements.markImportantBtn.classList.toggle("active", important);
}

function isImportant(questionId) {
  return state.importantBook.includes(questionId);
}

function addToImportantBook(questionId) {
  if (!state.importantBook.includes(questionId)) {
    state.importantBook.unshift(questionId);
  }
}

function removeFromImportantBook(questionId) {
  state.importantBook = state.importantBook.filter((id) => id !== questionId);
}

function showResult(question, isCorrect) {
  elements.resultPanel.classList.remove("hidden");
  if (isCorrect === null) {
    elements.resultStatus.textContent = "答案待核对";
    elements.resultStatus.className = "result-status";
  } else {
    elements.resultStatus.textContent = isCorrect ? "回答正确" : "回答错误";
    elements.resultStatus.className = `result-status ${isCorrect ? "correct" : "wrong"}`;
  }
  elements.resultPanel.querySelector("p:nth-child(2) strong").textContent = "正确答案：";
  elements.resultPanel.querySelector("p:nth-child(4) strong").textContent = "怎么记：";
  elements.correctAnswerText.textContent = getAnswerText(question, question.answer);
  elements.explanationText.textContent = question.explanation;
  elements.memoryTipText.textContent = question.memoryTip;
}

function showComprehensiveResult(question) {
  elements.resultPanel.classList.remove("hidden");
  elements.resultStatus.textContent = "已显示参考答案";
  elements.resultStatus.className = "result-status correct";
  elements.correctAnswerText.textContent = question.answer || "暂无参考答案";
  elements.explanationText.textContent = question.explanation || "暂无解析";
  elements.memoryTipText.textContent = question.memoryTip || "暂无记忆提示";
  elements.resultPanel.querySelector("p:nth-child(2) strong").textContent = "参考答案：";
  elements.resultPanel.querySelector("p:nth-child(4) strong").textContent = "答题抓点/怎么记：";
}

function renderPracticeRecordStatus(question) {
  if (!elements.practiceRecordStatus) {
    return;
  }

  if (!question) {
    elements.practiceRecordStatus.innerHTML = "";
    return;
  }

  if (isA3Group(question) || isBGroup(question)) {
    const subQuestions = Array.isArray(question.subQuestions) ? question.subQuestions : [];
    const answered = subQuestions.filter((subQuestion) => state.practiceRecords[getChapterPracticeRecordKey(question.id, subQuestion.subId)]).length;
    elements.practiceRecordStatus.innerHTML = `
      <div class="record-chip ${answered ? "" : "empty"}">
        <span>${answered ? `本题组已有 ${answered} / ${subQuestions.length} 个小题记录` : "本题组小题未做"}</span>
      </div>
    `;
    return;
  }

  const key = state.practiceMode === "wrongRedo"
    ? getPracticeRecordKeyFromWrongRedoQuestion(question)
    : getChapterPracticeRecordKey(question.id);
  elements.practiceRecordStatus.innerHTML = renderPracticeRecordSummary(key);
}

function renderPracticeRecordSummary(key) {
  const record = state.practiceRecords[key];
  if (!record) {
    return '<div class="record-chip empty"><span>未做</span></div>';
  }

  const isCorrect = record.lastResult === "correct";
  const statusText = isCorrect ? "上次做对" : "上次做错";
  return `
    <div class="record-chip ${isCorrect ? "correct" : "wrong"}">
      <span>${statusText}</span>
      <span>已做 ${escapeHtml(record.attemptCount || 0)} 次</span>
      <span>正确 ${escapeHtml(record.correctCount || 0)} 次</span>
      <span>错误 ${escapeHtml(record.wrongCount || 0)} 次</span>
      <span>上次答案：${escapeHtml(record.lastAnswer || "未作答")}</span>
      <span>正确答案：${escapeHtml(record.correctAnswer || "暂无")}</span>
    </div>
  `;
}

function goToPrevQuestion() {
  if (state.currentIndex <= 0) {
    return;
  }

  state.currentIndex -= 1;
  renderQuestion();
  saveChapterPracticeState();
}

function goToNextQuestion() {
  if (state.currentIndex >= state.filteredQuestions.length - 1) {
    return;
  }

  state.currentIndex += 1;
  renderQuestion();
  saveChapterPracticeState();
}

function redoCurrentQuestion() {
  const question = state.filteredQuestions[state.currentIndex];
  if (!question) {
    return;
  }

  if (isA3Group(question) || isBGroup(question)) {
    (question.subQuestions || []).forEach((subQuestion) => {
      delete state.sessionAnswers[getSubQuestionKey(question.id, subQuestion.subId)];
    });
  } else {
    delete state.sessionAnswers[question.id];
  }

  state.selectedAnswer = "";
  state.hasSubmitted = false;
  renderQuestion();
  elements.importantStatus.textContent = "已清空本次选择，可重新作答；历史记录不会删除。";
  saveChapterPracticeState();
}

function redoCurrentChapter() {
  const chapter = getSelectedSpecificChapter();
  if (!chapter) {
    alert("请先选择一个具体章节，再重做本章节。");
    return;
  }

  if (!confirm("重做本章节不会删除历史做题记录和错题本，只会重新开始本章节练习。是否继续？")) {
    return;
  }

  state.filteredQuestions = getChapterQuestions(chapter);
  state.currentIndex = 0;
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  state.sessionAnswers = {};
  renderQuestion();
  showView("practice");
  saveChapterPracticeState();
}

function redoWeakCurrentChapter() {
  const chapter = getSelectedSpecificChapter();
  if (!chapter) {
    alert("请先选择一个具体章节，再重做本章节错题/未掌握题。");
    return;
  }

  const weakQuestions = getChapterQuestions(chapter).filter(isWeakChapterQuestion);
  if (weakQuestions.length === 0) {
    alert("本章节暂无未掌握题。");
    return;
  }

  state.filteredQuestions = weakQuestions;
  state.currentIndex = 0;
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  state.sessionAnswers = {};
  renderQuestion();
  showView("practice");
  saveChapterPracticeState();
}

function getSelectedSpecificChapter() {
  const selected = elements.chapterFilter.value;
  if (selected && selected !== "全部") {
    return selected;
  }
  const currentQuestion = state.filteredQuestions[state.currentIndex];
  if (currentQuestion && currentQuestion.chapter && currentQuestion.chapter !== "全部") {
    return currentQuestion.chapter;
  }
  return "";
}

function getChapterQuestions(chapter) {
  const questionType = elements.questionTypeFilter.value || "选择题";
  const subtype = elements.subtypeFilter.value || "全部";
  return QUESTIONS.filter((question) => {
    if (question.chapter !== chapter) {
      return false;
    }
    if (questionType !== "全部" && question.questionType !== questionType) {
      return false;
    }
    if (questionType === "选择题" && subtype !== "全部" && question.subtype !== subtype) {
      return false;
    }
    return true;
  });
}

function isWeakChapterQuestion(question) {
  if (isA3Group(question) || isBGroup(question)) {
    return (question.subQuestions || []).some((subQuestion) => {
      const key = getChapterPracticeRecordKey(question.id, subQuestion.subId);
      return isWeakPracticeKey(key);
    });
  }
  return isWeakPracticeKey(getChapterPracticeRecordKey(question.id));
}

function isWeakPracticeKey(key) {
  const record = state.practiceRecords[key];
  if (record && record.lastResult === "wrong") {
    return true;
  }
  return state.wrongBook.some((item) => String(item.id) === String(getChapterWrongId(key)));
}

function addToWrongBook(question, selectedAnswer) {
  upsertWrongBookItem({
    ...question,
    id: getChapterWrongId(question.id),
    originalId: question.id,
    sourceType: "chapter",
    sourceName: question.chapter || "未分类章节",
    options: normalizeOptionsForStorage(question.options || []),
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function addSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer) {
  const wrongId = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  upsertWrongBookItem({
    id: getChapterWrongId(wrongId),
    originalId: wrongId,
    parentId: groupQuestion.id,
    subId: subQuestion.subId,
    sourceType: "chapter",
    sourceName: groupQuestion.chapter || "未分类章节",
    subject: groupQuestion.subject,
    chapter: groupQuestion.chapter,
    questionType: groupQuestion.questionType,
    subtype: groupQuestion.subtype,
    topic: groupQuestion.topic,
    difficulty: groupQuestion.difficulty,
    question: `${groupQuestion.stem} 小题${subQuestion.subId}：${subQuestion.question}`,
    options: normalizeOptionsForStorage(subQuestion.options || []),
    answer: subQuestion.answer,
    explanation: subQuestion.explanation,
    memoryTip: subQuestion.memoryTip,
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function addBSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer) {
  const wrongId = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  upsertWrongBookItem({
    id: getChapterWrongId(wrongId),
    groupId: groupQuestion.id,
    originalId: subQuestion.originalId || wrongId,
    subId: subQuestion.subId,
    sourceType: "chapter",
    sourceName: groupQuestion.chapter || "未分类章节",
    sharedOptions: groupQuestion.sharedOptions,
    options: normalizeSharedOptions(groupQuestion.sharedOptions),
    subject: groupQuestion.subject,
    chapter: groupQuestion.chapter,
    questionType: groupQuestion.questionType,
    subtype: groupQuestion.subtype,
    topic: groupQuestion.topic,
    difficulty: groupQuestion.difficulty,
    question: `小题${subQuestion.subId}（原id ${subQuestion.originalId}）：${subQuestion.question}`,
    answer: subQuestion.answer,
    explanation: subQuestion.explanation,
    memoryTip: subQuestion.memoryTip,
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function removeFromWrongBook(questionId) {
  const ids = getWrongBookRemovalIds(questionId);
  state.wrongBook = state.wrongBook.filter((item) => !ids.has(String(item.id)));
}

function upsertWrongBookItem(item) {
  const normalized = normalizeWrongBookItem(item);
  const existing = state.wrongBook.find((wrongItem) => String(wrongItem.id) === String(normalized.id));
  const errorCount = existing ? (Number(existing.errorCount) || 1) + 1 : (Number(normalized.errorCount) || 1);
  state.wrongBook = state.wrongBook.filter((wrongItem) => String(wrongItem.id) !== String(normalized.id));
  state.wrongBook.unshift({
    ...existing,
    ...normalized,
    errorCount,
    selectedAnswer: normalized.selectedAnswer || "",
    wrongAt: normalized.wrongAt || new Date().toISOString()
  });
}

function getChapterWrongId(questionId) {
  const rawId = String(questionId || "");
  return rawId.startsWith("chapter_") ? rawId : `chapter_${rawId}`;
}

function getExamWrongId(examId, questionId, subId = "") {
  return ["exam", examId, questionId, subId].filter(Boolean).join("_");
}

function getWrongBookRemovalIds(questionId) {
  const rawId = String(questionId || "");
  return new Set([
    rawId,
    getChapterWrongId(rawId)
  ]);
}

function clearWrongBook() {
  if (state.wrongBook.length === 0) {
    return;
  }

  if (confirm("确定要清空错题本吗？统计记录不会被清空。")) {
    state.wrongBook = [];
    saveWrongBook();
    updateStatsUI();
    renderWrongBook();
  }
}

function clearImportantBook() {
  if (state.importantBook.length === 0) {
    return;
  }

  const firstConfirm = confirm("确定要清空重点题本吗？错题和统计不会被清空。");
  if (!firstConfirm) {
    return;
  }

  const secondConfirm = confirm("请再次确认：所有重点题都会被清空。");
  if (!secondConfirm) {
    return;
  }

  state.importantBook = [];
  refreshImportantPracticeList();
  saveImportantBook();
  renderImportantBook();
  renderQuestion();
}

function exportBackupData() {
  const backup = {
    app: "system-anatomy-quiz",
    version: 4,
    exportedAt: new Date().toISOString(),
    stats: state.stats,
    wrongBook: state.wrongBook,
    importantBook: state.importantBook,
    practiceRecords: state.practiceRecords
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `系统解剖学刷题备份-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function importBackupData(event) {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);
      const normalized = normalizeBackupData(backup);

      if (!normalized) {
        alert("导入失败：这个 JSON 文件不是有效的刷题备份。");
        return;
      }

      if (!confirm("导入备份会覆盖当前错题本、重点题、统计数据和做题记录，确定继续吗？")) {
        return;
      }

      state.stats = normalized.stats;
      state.wrongBook = normalized.wrongBook;
      state.importantBook = normalized.importantBook;
      state.practiceRecords = normalized.practiceRecords;
      saveStats();
      saveWrongBook();
      saveImportantBook();
      savePracticeRecords();
      updateStatsUI();
      renderWrongBook();
      renderImportantBook();
      alert("备份数据已恢复。");
    } catch {
      alert("导入失败：无法读取这个 JSON 文件。");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function clearAllData() {
  const firstConfirm = confirm("确定要清空错题本、重点题和统计数据吗？这个操作不能撤销。");
  if (!firstConfirm) {
    return;
  }

  const secondConfirm = confirm("请再次确认：所有错题、重点题和正确率统计都会被清空。");
  if (!secondConfirm) {
    return;
  }

  state.stats = { totalAnswered: 0, totalCorrect: 0 };
  state.wrongBook = [];
  state.importantBook = [];
  refreshImportantPracticeList();
  saveStats();
  saveWrongBook();
  saveImportantBook();
  updateStatsUI();
  renderWrongBook();
  renderImportantBook();
  renderQuestion();
}

function refreshImportantPracticeList() {
  if (state.practiceMode !== "important") {
    return;
  }

  const importantIds = new Set(state.importantBook);
  state.filteredQuestions = QUESTIONS.filter((item) => importantIds.has(item.id));
  state.currentIndex = Math.min(state.currentIndex, Math.max(state.filteredQuestions.length - 1, 0));
}

function normalizeBackupData(backup) {
  if (!backup || typeof backup !== "object") {
    return null;
  }

  const stats = backup.stats;
  const wrongBook = backup.wrongBook;
  const importantBook = backup.importantBook || [];
  const practiceRecords = backup.practiceRecords || {};
  const hasValidStats = stats
    && Number.isFinite(stats.totalAnswered)
    && Number.isFinite(stats.totalCorrect)
    && stats.totalAnswered >= 0
    && stats.totalCorrect >= 0
    && stats.totalCorrect <= stats.totalAnswered;

  if (!hasValidStats || !Array.isArray(wrongBook) || !Array.isArray(importantBook)) {
    return null;
  }

  return {
    stats: {
      totalAnswered: Math.floor(stats.totalAnswered),
      totalCorrect: Math.floor(stats.totalCorrect)
    },
    wrongBook: wrongBook.filter(isValidWrongBookItem).map(normalizeWrongBookItem),
    importantBook: normalizeImportantBook(importantBook),
    practiceRecords: normalizePracticeRecords(practiceRecords)
  };
}

function normalizeImportantBook(items) {
  return uniqueValues(items.map((item) => {
    if (typeof item === "number") {
      return item;
    }

    if (item && typeof item === "object" && Number.isFinite(item.id)) {
      return item.id;
    }

    return Number(item);
  })).filter((id) => QUESTIONS.some((question) => question.id === id));
}

function isValidWrongBookItem(item) {
  const required = [
    "id",
    "question",
    "options",
    "answer"
  ];

  return item
    && typeof item === "object"
    && required.every((key) => Object.prototype.hasOwnProperty.call(item, key))
    && (Object.prototype.hasOwnProperty.call(item, "questionType") || Object.prototype.hasOwnProperty.call(item, "type"))
    && normalizeOptionsForStorage(item.options).length >= 4
    && /^[A-Z]+$/.test(String(item.answer || ""))
    && /^[A-Z]*$/.test(String(item.selectedAnswer || ""));
}

function normalizeWrongBookItem(item) {
  const oldType = item.type || "";
  const isOldChoiceSubtype = ["A1型题", "A2型题", "A3型题", "B型题", "X型题"].includes(oldType);
  const isOldQuestionType = ["选择题", "名词解释", "简答题", "病例讨论", "待核对"].includes(oldType);
  const questionType = item.questionType
    || (isOldChoiceSubtype ? "选择题" : "")
    || (isOldQuestionType ? oldType : "")
    || "待核对";
  const subtype = Object.prototype.hasOwnProperty.call(item, "subtype")
    ? item.subtype
    : (isOldChoiceSubtype ? oldType : "");
  const { type, ...rest } = item;
  const sourceType = rest.sourceType || "chapter";
  const originalId = rest.originalId || rest.id;
  const normalizedId = sourceType === "exam"
    ? String(rest.id)
    : getChapterWrongId(rest.id);

  return {
    ...rest,
    id: normalizedId,
    originalId,
    sourceType,
    sourceName: rest.sourceName || rest.chapter || "未分类章节",
    examId: rest.examId || "",
    subject: rest.subject || "系统解剖学",
    chapter: rest.chapter || (sourceType === "exam" ? "真题模拟" : "未分类章节"),
    topic: rest.topic || "综合",
    difficulty: rest.difficulty || (sourceType === "exam" ? "真题" : "待核对"),
    options: normalizeOptionsForStorage(rest.options || []),
    selectedAnswer: rest.selectedAnswer || "",
    explanation: rest.explanation || "暂无解析",
    memoryTip: rest.memoryTip || "暂无记忆提示",
    errorCount: Math.max(1, Math.floor(Number(rest.errorCount) || 1)),
    wrongAt: rest.wrongAt || new Date().toISOString(),
    questionType,
    subtype: questionType === "选择题" ? subtype : ""
  };
}

function renderWrongBook() {
  elements.wrongCount.textContent = state.wrongBook.length;
  renderWrongBookFilterOptions();
  const filteredItems = getFilteredWrongBookItems();
  elements.redoWrongBookBtn.disabled = filteredItems.length === 0;
  elements.wrongRedoSummary.textContent = filteredItems.length === state.wrongBook.length
    ? `当前共 ${filteredItems.length} 道错题`
    : `当前筛选 ${filteredItems.length} / ${state.wrongBook.length} 道错题`;

  if (state.wrongBook.length === 0) {
    elements.wrongBookList.innerHTML = '<div class="empty-state">暂时没有错题，继续保持。</div>';
    return;
  }

  if (filteredItems.length === 0) {
    elements.wrongBookList.innerHTML = '<div class="empty-state">当前分类下暂无错题。</div>';
    return;
  }

  elements.wrongBookList.innerHTML = filteredItems
    .map((item) => `
      <article class="wrong-card">
        <div class="wrong-source-row">
          <span class="source-badge ${item.sourceType === "exam" ? "exam" : ""}">来源：${item.sourceType === "exam" ? "真题" : "章节"}</span>
          <span class="source-badge ${item.sourceType === "exam" ? "exam" : ""}">${escapeHtml(item.sourceName || item.chapter || "未分类")}</span>
          <span class="source-badge">错误次数：${escapeHtml(item.errorCount || 1)}</span>
        </div>
        <h3>${escapeHtml(item.question)}</h3>
        <p><strong>题型：</strong>${escapeHtml(item.questionType || "待核对")}${item.subtype ? ` · ${escapeHtml(item.subtype)}` : ""} · ${escapeHtml(item.topic || "综合")} · ${escapeHtml(item.difficulty || "")}</p>
        <p><strong>用户上次答案：</strong>${escapeHtml(item.selectedAnswer ? getAnswerText(item, item.selectedAnswer) : "未作答")}</p>
        <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, item.answer))}</p>
        <p><strong>解析：</strong>${escapeHtml(item.explanation || "暂无解析")}</p>
        <p><strong>怎么记：</strong>${escapeHtml(item.memoryTip || "暂无记忆提示")}</p>
      </article>
    `)
    .join("");
}

function renderWrongBookFilterOptions() {
  const filterOptions = getWrongBookFilterOptions();
  if (!filterOptions.some((option) => option.value === state.wrongBookFilter)) {
    state.wrongBookFilter = "all";
  }

  elements.wrongBookFilter.innerHTML = filterOptions
    .map((option) => `<option value="${escapeHtml(option.value)}" ${option.value === state.wrongBookFilter ? "selected" : ""}>${escapeHtml(option.label)}</option>`)
    .join("");
}

function getWrongBookFilterOptions() {
  const options = [
    { value: "all", label: "全部错题" },
    { value: "source:chapter", label: "章节错题" },
    { value: "source:exam", label: "真题错题" }
  ];
  const chapterNames = CHAPTER_OPTIONS.filter((chapter) => chapter !== "全部");
  chapterNames.forEach((chapter) => {
    if (state.wrongBook.some((item) => (item.sourceType || "chapter") === "chapter" && item.sourceName === chapter)) {
      options.push({ value: `chapter:${chapter}`, label: chapter });
    }
  });
  getExamPapers().forEach((paper) => {
    const sourceName = paper.title || paper.id || "未命名真题";
    if (state.wrongBook.some((item) => item.sourceType === "exam" && (item.examId === paper.id || item.sourceName === sourceName))) {
      options.push({ value: `exam:${paper.id}`, label: sourceName });
    }
  });
  const extraExamNames = uniqueValues(state.wrongBook
    .filter((item) => item.sourceType === "exam" && item.sourceName && !options.some((option) => option.label === item.sourceName))
    .map((item) => item.sourceName));
  extraExamNames.forEach((name) => {
    options.push({ value: `examName:${name}`, label: name });
  });
  return options;
}

function getFilteredWrongBookItems() {
  const filter = state.wrongBookFilter || "all";
  if (filter === "all") {
    return state.wrongBook;
  }
  if (filter === "source:chapter") {
    return state.wrongBook.filter((item) => (item.sourceType || "chapter") === "chapter");
  }
  if (filter === "source:exam") {
    return state.wrongBook.filter((item) => item.sourceType === "exam");
  }
  if (filter.startsWith("chapter:")) {
    const chapter = filter.slice("chapter:".length);
    return state.wrongBook.filter((item) => (item.sourceType || "chapter") === "chapter" && item.sourceName === chapter);
  }
  if (filter.startsWith("exam:")) {
    const examId = filter.slice("exam:".length);
    return state.wrongBook.filter((item) => item.sourceType === "exam" && item.examId === examId);
  }
  if (filter.startsWith("examName:")) {
    const sourceName = filter.slice("examName:".length);
    return state.wrongBook.filter((item) => item.sourceType === "exam" && item.sourceName === sourceName);
  }
  return state.wrongBook;
}

function startWrongRedoPractice() {
  const wrongItems = getFilteredWrongBookItems();
  if (wrongItems.length === 0) {
    alert("当前筛选下没有可重做的错题。");
    return;
  }

  state.filteredQuestions = wrongItems.map(createWrongRedoQuestion);
  state.currentIndex = 0;
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  state.practiceMode = "wrongRedo";
  state.sessionAnswers = {};
  state.wrongRedo = {
    active: true,
    filter: state.wrongBookFilter || "all",
    total: wrongItems.length,
    correct: 0,
    wrong: 0,
    removed: 0
  };
  renderQuestion();
  showView("practice");
}

function createWrongRedoQuestion(item) {
  return {
    ...item,
    id: item.id,
    wrongBookId: item.id,
    practiceRecordKey: getPracticeRecordKeyFromWrongBookItem(item),
    questionType: item.questionType || "选择题",
    subtype: item.subtype || "A1型题",
    options: normalizeOptionsForStorage(item.options || []),
    difficulty: item.difficulty || "错题重做"
  };
}

function submitWrongRedoAnswer(question) {
  if (!state.selectedAnswer) {
    alert("请先选择一个答案。");
    return;
  }

  const isCorrect = normalizeAnswer(state.selectedAnswer) === normalizeAnswer(question.answer);
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  if (isCorrect) {
    state.wrongRedo.correct += 1;
  } else {
    state.wrongRedo.wrong += 1;
    incrementWrongBookError(question.wrongBookId, state.selectedAnswer);
    saveWrongBook();
    updateStatsUI();
    renderWrongBookIfVisible();
  }
  updateWrongRedoPracticeRecord(question, state.selectedAnswer, isCorrect);
  savePracticeRecords();

  renderQuestion();
}

function updateWrongRedoPracticeRecord(question, selectedAnswer, isCorrect) {
  updatePracticeRecord({
    key: getPracticeRecordKeyFromWrongRedoQuestion(question),
    sourceType: question.sourceType === "exam" ? "exam" : "chapter",
    sourceName: question.sourceName || question.chapter || "未分类",
    questionId: question.originalId || question.id,
    examId: question.examId || "",
    chapter: question.chapter || (question.sourceType === "exam" ? "真题模拟" : "未分类章节"),
    lastAnswer: selectedAnswer || "",
    correctAnswer: question.answer || "",
    lastResult: isCorrect ? "correct" : "wrong"
  });
}

function getPracticeRecordKeyFromWrongBookItem(item) {
  if (!item) {
    return "";
  }
  if (item.sourceType === "exam") {
    return String(item.id || getExamWrongId(item.examId || "", item.originalId || "", item.subId || ""));
  }
  return getChapterPracticeRecordKey(item.originalId || item.id);
}

function incrementWrongBookError(wrongBookId, selectedAnswer) {
  state.wrongBook = state.wrongBook.map((item) => {
    if (String(item.id) !== String(wrongBookId)) {
      return item;
    }
    return {
      ...item,
      selectedAnswer,
      errorCount: (Number(item.errorCount) || 1) + 1,
      wrongAt: new Date().toISOString()
    };
  });
}

function renderWrongRedoAction(question, isCorrect) {
  if (state.practiceMode !== "wrongRedo") {
    return;
  }

  const existingAction = elements.resultPanel.querySelector(".wrong-redo-action");
  if (existingAction) {
    existingAction.remove();
  }

  const removed = !state.wrongBook.some((item) => String(item.id) === String(question.wrongBookId));
  const actionHtml = isCorrect
    ? `
      <div class="wrong-redo-action">
        <button class="secondary-btn compact danger" type="button" id="removeWrongRedoBtn" ${removed ? "disabled" : ""}>${removed ? "已移出错题本" : "移出错题本"}</button>
      </div>
    `
    : '<div class="wrong-redo-action"><span class="source-badge">已保留在错题本，错误次数已累加</span></div>';

  elements.resultPanel.insertAdjacentHTML("beforeend", actionHtml);
  const removeButton = document.getElementById("removeWrongRedoBtn");
  if (removeButton && !removed) {
    removeButton.addEventListener("click", () => {
      removeFromWrongBook(question.wrongBookId);
      state.wrongRedo.removed += 1;
      saveWrongBook();
      updateStatsUI();
      renderWrongBook();
      removeButton.textContent = "已移出错题本";
      removeButton.disabled = true;
      elements.importantStatus.textContent = getWrongRedoStatusText();
    });
  }
}

function getWrongRedoStatusText() {
  if (state.practiceMode !== "wrongRedo" || !state.wrongRedo.active) {
    return "";
  }

  const done = state.wrongRedo.correct + state.wrongRedo.wrong;
  const base = `错题重做：${done} / ${state.wrongRedo.total}，做对 ${state.wrongRedo.correct}，做错 ${state.wrongRedo.wrong}，已移出 ${state.wrongRedo.removed}`;
  return done >= state.wrongRedo.total ? `本次重做题数 ${state.wrongRedo.total}；做对 ${state.wrongRedo.correct}；做错 ${state.wrongRedo.wrong}；已移出错题数 ${state.wrongRedo.removed}` : base;
}

function renderImportantBook() {
  const questions = getImportantQuestions();
  elements.practiceImportantBtn.disabled = questions.length === 0;

  if (questions.length === 0) {
    elements.importantBookList.innerHTML = '<div class="empty-state">暂无重点题</div>';
    return;
  }

  elements.importantBookList.innerHTML = questions
    .map((item) => `
      <article class="wrong-card">
        <div class="card-head">
          <h3>${escapeHtml(getQuestionTitle(item))}</h3>
          <button class="secondary-btn compact danger remove-important-btn" type="button" data-id="${item.id}">取消重点</button>
        </div>
        <p><strong>所属章节：</strong>${escapeHtml(item.chapter)}</p>
        <p><strong>大题型：</strong>${escapeHtml(item.questionType || "待核对")}</p>
        ${item.subtype ? `<p><strong>选择题亚型：</strong>${escapeHtml(item.subtype)}</p>` : ""}
        <p><strong>具体考点：</strong>${escapeHtml(item.topic || "综合")}</p>
        <p><strong>难度：</strong>${escapeHtml(item.difficulty)}</p>
        ${renderImportantQuestionDetails(item)}
      </article>
    `)
    .join("");

  elements.importantBookList.querySelectorAll(".remove-important-btn").forEach((button) => {
    button.addEventListener("click", () => {
      removeFromImportantBook(Number(button.dataset.id));
      saveImportantBook();
      renderImportantBook();
      renderQuestion();
    });
  });
}

function renderImportantQuestionDetails(item) {
  if (isComprehensiveQuestion(item)) {
    return `
      <p><strong>参考答案：</strong>${escapeHtml(item.answer || "暂无参考答案")}</p>
      <p><strong>解析：</strong>${escapeHtml(item.explanation || "暂无解析")}</p>
      <p><strong>答题抓点/怎么记：</strong>${escapeHtml(item.memoryTip || "暂无记忆提示")}</p>
    `;
  }

  if (isBGroup(item)) {
    return `
      <div class="important-sub-question">
        <p><strong>共用备选答案：</strong></p>
        ${item.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
      ${item.subQuestions.map((subQuestion) => `
        <div class="important-sub-question">
          <p><strong>小题${escapeHtml(subQuestion.subId)}：</strong>${escapeHtml(subQuestion.question)}</p>
          <p><strong>原小题 id：</strong>${escapeHtml(subQuestion.originalId)}</p>
          <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, subQuestion.answer))}</p>
          <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
          <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
        </div>
      `).join("")}
    `;
  }

  if (isA3Group(item)) {
    return item.subQuestions.map((subQuestion) => `
      <div class="important-sub-question">
        <p><strong>小题${escapeHtml(subQuestion.subId)}：</strong>${escapeHtml(subQuestion.question)}</p>
        <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(subQuestion, subQuestion.answer))}</p>
        <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
        <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
      </div>
    `).join("");
  }

  return `
    <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, item.answer))}</p>
    <p><strong>解析：</strong>${escapeHtml(item.explanation)}</p>
    <p><strong>怎么记：</strong>${escapeHtml(item.memoryTip)}</p>
  `;
}

function getImportantQuestions() {
  const byId = new Map(QUESTIONS.map((question) => [question.id, question]));
  return state.importantBook.map((id) => byId.get(id)).filter(Boolean);
}

function updateStatsUI() {
  const total = state.stats.totalAnswered;
  const correct = state.stats.totalCorrect;
  const rate = total === 0 ? 0 : Math.round((correct / total) * 100);

  elements.totalAnswered.textContent = total;
  elements.totalCorrect.textContent = correct;
  elements.accuracyRate.textContent = `${rate}%`;
  elements.wrongCount.textContent = state.wrongBook.length;
}

function updateChapterQuestionPracticeRecord(question, selectedAnswer, isCorrect) {
  updatePracticeRecord({
    key: getChapterPracticeRecordKey(question.id),
    sourceType: "chapter",
    sourceName: question.chapter || "未分类章节",
    questionId: question.id,
    examId: "",
    chapter: question.chapter || "未分类章节",
    lastAnswer: selectedAnswer || "",
    correctAnswer: question.answer || "",
    lastResult: isCorrect ? "correct" : "wrong"
  });
}

function updateChapterSubQuestionPracticeRecord(groupQuestion, subQuestion, selectedAnswer, isCorrect) {
  const key = getChapterPracticeRecordKey(groupQuestion.id, subQuestion.subId);
  updatePracticeRecord({
    key,
    sourceType: "chapter",
    sourceName: groupQuestion.chapter || "未分类章节",
    questionId: subQuestion.originalId || key,
    examId: "",
    chapter: groupQuestion.chapter || "未分类章节",
    lastAnswer: selectedAnswer || "",
    correctAnswer: subQuestion.answer || "",
    lastResult: isCorrect ? "correct" : "wrong"
  });
}

function updatePracticeRecord(input) {
  const key = String(input.key || "");
  if (!key) {
    return;
  }

  const existing = state.practiceRecords[key] || {};
  const lastResult = input.lastResult === "correct" ? "correct" : "wrong";
  const attemptCount = Math.max(0, Number(existing.attemptCount) || 0) + 1;
  const correctCount = Math.max(0, Number(existing.correctCount) || 0) + (lastResult === "correct" ? 1 : 0);
  const wrongCount = Math.max(0, Number(existing.wrongCount) || 0) + (lastResult === "wrong" ? 1 : 0);

  state.practiceRecords[key] = normalizePracticeRecord({
    ...existing,
    ...input,
    key,
    lastResult,
    attemptCount,
    correctCount,
    wrongCount,
    lastAnsweredAt: new Date().toISOString()
  }, key);
}

function getChapterPracticeRecordKey(questionId, subId = "") {
  const base = String(questionId || "");
  const raw = subId ? getSubQuestionKey(base, subId) : base;
  return raw.startsWith("chapter_") ? raw : `chapter_${raw}`;
}

function getPracticeRecordKeyFromWrongRedoQuestion(question) {
  if (question.practiceRecordKey) {
    return question.practiceRecordKey;
  }
  if (question.sourceType === "exam") {
    return getExamWrongId(question.examId || "", question.originalId || question.id, question.subId || "");
  }
  return getChapterPracticeRecordKey(question.originalId || question.id);
}

function populateMemorizeChapters() {
  const chapters = uniqueValues(QUESTIONS.map((question) => question.chapter)).filter(Boolean);
  elements.memorizeChapterSelect.innerHTML = ["全部", ...chapters]
    .map((chapter) => `<option value="${escapeHtml(chapter)}">${escapeHtml(chapter)}</option>`)
    .join("");
}

function openSprintMode() {
  state.sprint = {
    pool: [],
    currentIndex: 0,
    answers: {},
    submitted: {},
    results: {},
    active: false
  };
  elements.sprintSetupPanel.classList.remove("hidden");
  elements.sprintPracticePanel.classList.add("hidden");
  elements.sprintResultContent.classList.add("hidden");
  elements.sprintResultContent.innerHTML = "";
  elements.sprintNotice.textContent = "";
  showView("sprint");
}

function buildSprintQuestionPool() {
  const items = [];

  state.wrongBook.forEach((item) => {
    const reviewItem = createReviewItemFromWrongBookItem(item);
    if (reviewItem) {
      items.push(reviewItem);
    }
  });

  getImportantQuestions().forEach((question) => {
    items.push(...createReviewItemsFromQuestion(question, {
      sourceType: "chapter",
      sourceName: question.chapter || "未分类章节"
    }));
  });

  Object.values(state.practiceRecords).forEach((record) => {
    if (record && record.lastResult === "wrong") {
      const reviewItem = createReviewItemFromPracticeRecord(record);
      if (reviewItem) {
        items.push(reviewItem);
      }
    }
  });

  return dedupeReviewItems(items).filter((item) => item && item.answer);
}

function startSprintPractice() {
  const pool = shuffleArray(buildSprintQuestionPool());
  if (pool.length === 0) {
    elements.sprintNotice.textContent = "暂无可用于冲刺的题目，请先完成一些练习或标记重点题。";
    return;
  }

  const requested = elements.sprintSizeSelect.value;
  const target = requested === "all" ? pool.length : Number(requested);
  const selected = pool.slice(0, Math.min(target, pool.length));
  elements.sprintNotice.textContent = pool.length < target
    ? `当前可用冲刺题不足 ${target} 题，已为你生成 ${pool.length} 题。`
    : `已生成 ${selected.length} 道冲刺题。`;

  state.sprint.pool = selected;
  state.sprint.currentIndex = 0;
  state.sprint.answers = {};
  state.sprint.submitted = {};
  state.sprint.results = {};
  state.sprint.active = true;
  elements.sprintSetupPanel.classList.add("hidden");
  elements.sprintPracticePanel.classList.remove("hidden");
  elements.sprintResultContent.classList.add("hidden");
  renderSprintQuestion();
}

function renderSprintQuestion() {
  const item = state.sprint.pool[state.sprint.currentIndex];
  if (!item) {
    return;
  }

  const key = item.key;
  const selectedAnswer = state.sprint.answers[key] || "";
  const submitted = Boolean(state.sprint.submitted[key]);
  const isMultiple = isReviewMultipleChoice(item);

  elements.sprintQuestionProgress.textContent = `第 ${state.sprint.currentIndex + 1} / ${state.sprint.pool.length} 题`;
  elements.sprintQuestionInfo.innerHTML = renderReviewItemInfo(item);
  elements.sprintQuestionText.textContent = item.stem
    ? `${item.stem} 小题：${item.question}`
    : item.question;
  elements.sprintAnswerForm.innerHTML = renderReviewOptionInputs(item, selectedAnswer, submitted, "sprintAnswer");
  elements.sprintAnswerForm.querySelectorAll("input[name='sprintAnswer']").forEach((input) => {
    input.addEventListener("change", () => {
      state.sprint.answers[key] = getSelectedAnswerFromContainer(elements.sprintAnswerForm, "sprintAnswer", isMultiple);
    });
  });

  elements.sprintPrevQuestionBtn.disabled = state.sprint.currentIndex === 0;
  elements.sprintNextQuestionBtn.disabled = state.sprint.currentIndex >= state.sprint.pool.length - 1;
  elements.sprintSubmitAnswerBtn.disabled = submitted || item.options.length === 0;

  if (submitted) {
    renderSprintAnswerResult(item);
  } else {
    elements.sprintAnswerResultPanel.classList.add("hidden");
  }
}

function submitSprintAnswer() {
  const item = state.sprint.pool[state.sprint.currentIndex];
  if (!item) {
    return;
  }

  const selectedAnswer = state.sprint.answers[item.key] || getSelectedAnswerFromContainer(elements.sprintAnswerForm, "sprintAnswer", isReviewMultipleChoice(item));
  if (!selectedAnswer) {
    alert("请先选择答案。");
    return;
  }

  const isCorrect = normalizeAnswer(selectedAnswer) === normalizeAnswer(item.answer);
  state.sprint.answers[item.key] = selectedAnswer;
  state.sprint.submitted[item.key] = true;
  state.sprint.results[item.key] = {
    isCorrect,
    selectedAnswer
  };

  updateReviewPracticeRecord(item, selectedAnswer, isCorrect);
  if (!isCorrect) {
    upsertWrongBookItem(createWrongBookItemFromReviewItem(item, selectedAnswer));
    saveWrongBook();
    updateStatsUI();
  }
  savePracticeRecords();
  renderSprintQuestion();
}

function goToSprintQuestion(index) {
  if (index < 0 || index >= state.sprint.pool.length) {
    return;
  }
  state.sprint.currentIndex = index;
  renderSprintQuestion();
}

function renderSprintAnswerResult(item) {
  const result = state.sprint.results[item.key];
  if (!result) {
    return;
  }

  elements.sprintAnswerResultPanel.classList.remove("hidden");
  elements.sprintResultStatus.textContent = result.isCorrect ? "回答正确" : "回答错误";
  elements.sprintResultStatus.className = `result-status ${result.isCorrect ? "correct" : "wrong"}`;
  elements.sprintCorrectAnswerText.textContent = getReviewAnswerText(item);
  elements.sprintExplanationText.textContent = item.explanation || "暂无解析";
  elements.sprintMemoryTipText.textContent = item.memoryTip || "暂无记忆提示";
}

function renderSprintFinalResult() {
  const total = state.sprint.pool.length;
  if (total === 0) {
    return;
  }

  const results = Object.values(state.sprint.results);
  const answered = results.length;
  const correct = results.filter((result) => result.isCorrect).length;
  const wrong = answered - correct;
  const wrongItems = state.sprint.pool.filter((item) => state.sprint.results[item.key] && !state.sprint.results[item.key].isCorrect);
  const weakStats = wrongItems.reduce((map, item) => {
    const name = item.chapter || item.sourceName || "未分类";
    map[name] = (map[name] || 0) + 1;
    return map;
  }, {});
  const weakHtml = Object.entries(weakStats)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `<span class="source-badge">${escapeHtml(name)}：错 ${count} 题</span>`)
    .join("");

  elements.sprintPracticePanel.classList.add("hidden");
  elements.sprintResultContent.classList.remove("hidden");
  elements.sprintResultContent.innerHTML = `
    <div class="exam-summary-grid">
      <article><span>本次冲刺题数</span><strong>${total}</strong></article>
      <article><span>已答题数</span><strong>${answered}</strong></article>
      <article><span>正确数</span><strong>${correct}</strong></article>
      <article><span>错误数</span><strong>${wrong}</strong></article>
      <article><span>正确率</span><strong>${answered ? Math.round((correct / answered) * 100) : 0}%</strong></article>
    </div>
    <section class="result-detail-card">
      <h3>薄弱章节统计</h3>
      <div class="badge-row">${weakHtml || "本次暂无错误题。"}</div>
    </section>
    <section class="result-detail-card">
      <h3>错误题列表</h3>
      ${wrongItems.length ? wrongItems.map((item) => `
        <div class="exam-detail-item wrong">
          <p><strong>${escapeHtml(item.sourceName || item.chapter || "未分类")}</strong>｜${escapeHtml(item.subtype || item.questionType || "题目")}</p>
          <p>${escapeHtml(truncateText(item.question, 90))}</p>
          <p><strong>正确答案：</strong>${escapeHtml(getReviewAnswerText(item))}</p>
        </div>
      `).join("") : '<div class="empty-state">本次没有错题。</div>'}
    </section>
  `;
}

function openMemorizeMode() {
  state.memorize.pool = [];
  state.memorize.currentIndex = 0;
  resetMemorizeReveal();
  renderMemorizeDisplaySettings();
  elements.memorizeQuestionPanel.classList.add("hidden");
  elements.memorizeNotice.textContent = "";
  handleMemorizeSourceChange();
  renderMemorizeProgressPrompt();
  showView("memorize");
}

function handleMemorizeSourceChange() {
  const source = elements.memorizeSourceSelect.value;
  elements.memorizeChapterLabel.classList.toggle("hidden", source !== "chapter");
}

function startMemorizeMode() {
  const source = elements.memorizeSourceSelect.value;
  const chapter = elements.memorizeChapterSelect.value || "全部";
  const pool = buildMemorizePool(source, chapter);

  if (pool.length === 0) {
    elements.memorizeNotice.textContent = "当前来源暂无可背题目。";
    elements.memorizeQuestionPanel.classList.add("hidden");
    return;
  }

  state.memorize.source = source;
  state.memorize.chapter = chapter;
  state.memorize.pool = pool;
  state.memorize.currentIndex = 0;
  resetMemorizeReveal();
  elements.memorizeProgressPrompt.classList.add("hidden");
  elements.memorizeNotice.textContent = `已载入 ${pool.length} 道题。`;
  elements.memorizeQuestionPanel.classList.remove("hidden");
  renderMemorizeQuestion();
}

function startMemorizeWithItems(items, meta = {}) {
  state.memorize.source = meta.source || "custom";
  state.memorize.chapter = meta.chapter || "";
  state.memorize.pool = items.filter(Boolean);
  state.memorize.currentIndex = 0;
  resetMemorizeReveal();
  elements.memorizeProgressPrompt.classList.add("hidden");
  elements.memorizeNotice.textContent = `已载入 ${state.memorize.pool.length} 道题。`;
  elements.memorizeQuestionPanel.classList.remove("hidden");
  showView("memorize");
  renderMemorizeQuestion();
}

function buildMemorizePool(source, chapter) {
  if (source === "wrong") {
    return dedupeReviewItems(state.wrongBook.map(createReviewItemFromWrongBookItem).filter(Boolean));
  }
  if (source === "important") {
    return getImportantQuestions().flatMap((question) => createReviewItemsFromQuestion(question, {
      sourceType: "chapter",
      sourceName: question.chapter || "未分类章节"
    }));
  }
  if (source === "examWrong") {
    return dedupeReviewItems(state.wrongBook
      .filter((item) => item.sourceType === "exam")
      .map(createReviewItemFromWrongBookItem)
      .filter(Boolean));
  }
  const questions = QUESTIONS.filter((question) => source === "all" || chapter === "全部" || question.chapter === chapter);
  return questions.flatMap((question) => createReviewItemsFromQuestion(question, {
    sourceType: "chapter",
    sourceName: question.chapter || "未分类章节"
  }));
}

function renderMemorizeQuestion() {
  const item = state.memorize.pool[state.memorize.currentIndex];
  if (!item) {
    return;
  }

  renderMemorizeDisplaySettings();
  elements.memorizeProgress.textContent = `只背进度：第 ${state.memorize.currentIndex + 1} / ${state.memorize.pool.length} 题｜来源：${getMemorizeSourceName(state.memorize.source, state.memorize.chapter)}`;
  elements.memorizeInfo.innerHTML = renderReviewItemInfo(item);
  elements.memorizeText.textContent = item.stem ? `${item.stem} 小题：${item.question}` : item.question;
  elements.memorizeOptions.innerHTML = renderReviewStaticOptions(item);
  elements.memorizePrevBtn.disabled = state.memorize.currentIndex === 0;
  elements.memorizeNextBtn.disabled = state.memorize.currentIndex >= state.memorize.pool.length - 1;
  const importantId = Number(item.parentId);
  const canMarkImportant = item.sourceType === "chapter" && Number.isFinite(importantId);
  elements.memorizeMarkImportantBtn.disabled = !canMarkImportant;
  elements.memorizeMarkImportantBtn.textContent = canMarkImportant
    ? (state.importantBook.includes(importantId) ? "取消重点" : "标记重点")
    : "真题不可标记重点";
  saveMemorizeProgress();
  renderMemorizeReveal();
}

function resetMemorizeReveal() {
  const settings = state.memorizeDisplaySettings || getDefaultMemorizeDisplaySettings();
  state.memorize.revealed = {
    answer: !!settings.showAnswerByDefault,
    explanation: !!settings.showExplanationByDefault,
    memoryTip: !!settings.showMemoryTipByDefault
  };
}

function toggleMemorizeBlock(type) {
  state.memorize.revealed[type] = !state.memorize.revealed[type];
  renderMemorizeReveal();
}

function toggleMemorizeDefault(key) {
  state.memorizeDisplaySettings[key] = !state.memorizeDisplaySettings[key];
  saveMemorizeDisplaySettings();
  resetMemorizeReveal();
  renderMemorizeDisplaySettings();
  renderMemorizeReveal();
}

function renderMemorizeDisplaySettings() {
  updateMemorizeToggle(elements.memorizeToggleAnswerDefault, state.memorizeDisplaySettings.showAnswerByDefault);
  updateMemorizeToggle(elements.memorizeToggleExplanationDefault, state.memorizeDisplaySettings.showExplanationByDefault);
  updateMemorizeToggle(elements.memorizeToggleMemoryDefault, state.memorizeDisplaySettings.showMemoryTipByDefault);
}

function updateMemorizeToggle(button, isActive) {
  button.classList.toggle("is-active", isActive);
  button.setAttribute("aria-pressed", String(isActive));
}

function renderMemorizeReveal() {
  const item = state.memorize.pool[state.memorize.currentIndex];
  if (!item) {
    return;
  }

  const anyRevealed = state.memorize.revealed.answer || state.memorize.revealed.explanation || state.memorize.revealed.memoryTip;
  elements.memorizeRevealPanel.classList.toggle("hidden", !anyRevealed);
  elements.memorizeAnswerBlock.classList.toggle("hidden", !state.memorize.revealed.answer);
  elements.memorizeExplanationBlock.classList.toggle("hidden", !state.memorize.revealed.explanation);
  elements.memorizeMemoryTipBlock.classList.toggle("hidden", !state.memorize.revealed.memoryTip);
  elements.memorizeShowAnswerBtn.textContent = state.memorize.revealed.answer ? "隐藏答案" : "显示答案";
  elements.memorizeShowExplanationBtn.textContent = state.memorize.revealed.explanation ? "隐藏解析" : "显示解析";
  elements.memorizeShowMemoryBtn.textContent = state.memorize.revealed.memoryTip ? "隐藏怎么记" : "显示怎么记";
  elements.memorizeAnswerBlock.innerHTML = `<strong>正确答案：</strong>${escapeHtml(getReviewAnswerText(item) || "暂无答案")}`;
  elements.memorizeExplanationBlock.innerHTML = `<strong>解析：</strong>${escapeHtml(item.explanation || "暂无解析")}`;
  elements.memorizeMemoryTipBlock.innerHTML = `<strong>怎么记：</strong>${escapeHtml(item.memoryTip || "暂无记忆提示")}`;
}

function goToMemorizeQuestion(index) {
  if (index < 0 || index >= state.memorize.pool.length) {
    return;
  }
  state.memorize.currentIndex = index;
  resetMemorizeReveal();
  renderMemorizeQuestion();
}

function exitMemorizeMode() {
  saveMemorizeProgress();
  openMemorizeMode();
}

function getMemorizeSourceName(source, chapter) {
  if (source === "chapter") {
    return chapter && chapter !== "全部" ? chapter : "全部章节";
  }
  if (source === "wrong") {
    return "错题本";
  }
  if (source === "important") {
    return "重点题";
  }
  if (source === "examWrong") {
    return "真题错题";
  }
  if (source === "all") {
    return "全部题库";
  }
  return "只背题目";
}

function isMemorizeProgressSource(source) {
  return ["chapter", "wrong", "important", "examWrong", "all"].includes(source);
}

function getMemorizeProgressSourceType(source) {
  return source === "important" ? "favorite" : source;
}

function getMemorizeSourceFromProgress(sourceType) {
  if (sourceType === "favorite" || sourceType === "important") {
    return "important";
  }
  return sourceType || "";
}

function getMemorizeQuestionKey(item) {
  return item && item.key ? String(item.key) : "";
}

function saveMemorizeProgress() {
  if (!isMemorizeProgressSource(state.memorize.source) || state.memorize.pool.length === 0) {
    return;
  }
  const item = state.memorize.pool[state.memorize.currentIndex];
  const progress = {
    sourceType: getMemorizeProgressSourceType(state.memorize.source),
    sourceName: getMemorizeSourceName(state.memorize.source, state.memorize.chapter),
    chapter: state.memorize.source === "chapter" ? state.memorize.chapter : "",
    currentIndex: state.memorize.currentIndex,
    currentQuestionKey: getMemorizeQuestionKey(item),
    totalCount: state.memorize.pool.length,
    updatedAt: new Date().toISOString()
  };
  state.memorizeProgress = progress;
  safeSetLocalStorage(STORAGE_KEYS.memorizeProgress, JSON.stringify(progress));
}

function renderMemorizeProgressPrompt() {
  state.memorizeProgress = loadMemorizeProgress();
  const progress = state.memorizeProgress;
  if (!progress) {
    elements.memorizeProgressPrompt.classList.add("hidden");
    return;
  }

  const restore = prepareMemorizeProgressRestore(progress);
  const sourceName = progress.sourceName || getMemorizeSourceName(restore.source, progress.chapter);
  const total = restore.pool.length || progress.totalCount || 0;
  const displayIndex = total > 0
    ? Math.min(Math.max(Number(progress.currentIndex) || 0, 0), total - 1) + 1
    : Math.max(Number(progress.currentIndex) || 0, 0) + 1;
  const timeText = formatMemorizeProgressTime(progress.updatedAt) || "未知时间";

  elements.memorizeProgressSummary.innerHTML = `
    来源：${escapeHtml(sourceName)}<br>
    进度：第 ${displayIndex} / ${total || progress.totalCount || 0} 题<br>
    时间：${escapeHtml(timeText)}
    ${restore.ok ? "" : "<br>上次只背记录已失效，请重新选择背诵范围。"}
  `;
  elements.continueMemorizeBtn.disabled = !restore.ok;
  elements.memorizeProgressPrompt.classList.remove("hidden");
}

function prepareMemorizeProgressRestore(progress) {
  const source = getMemorizeSourceFromProgress(progress && progress.sourceType);
  if (!isMemorizeProgressSource(source)) {
    return { ok: false, source, chapter: "", pool: [], index: 0, questionMissing: false };
  }

  const chapter = source === "chapter" ? (progress.chapter || progress.sourceName || "全部") : "";
  const pool = buildMemorizePool(source, chapter || "全部");
  if (pool.length === 0) {
    return { ok: false, source, chapter, pool, index: 0, questionMissing: false };
  }

  let index = -1;
  if (progress.currentQuestionKey) {
    index = pool.findIndex((item) => getMemorizeQuestionKey(item) === progress.currentQuestionKey);
  }

  let questionMissing = false;
  if (index < 0) {
    questionMissing = !!progress.currentQuestionKey;
    index = questionMissing ? 0 : Number(progress.currentIndex) || 0;
  }
  index = Math.min(Math.max(index, 0), pool.length - 1);

  return { ok: true, source, chapter, pool, index, questionMissing };
}

function continueMemorizeProgress() {
  const progress = loadMemorizeProgress();
  const restore = prepareMemorizeProgressRestore(progress);
  if (!progress || !restore.ok) {
    elements.memorizeNotice.textContent = "上次只背记录已失效，请重新选择背诵范围。";
    renderMemorizeProgressPrompt();
    return;
  }

  elements.memorizeSourceSelect.value = restore.source;
  handleMemorizeSourceChange();
  if (restore.source === "chapter") {
    elements.memorizeChapterSelect.value = restore.chapter || "全部";
  }

  state.memorize.source = restore.source;
  state.memorize.chapter = restore.chapter || "全部";
  state.memorize.pool = restore.pool;
  state.memorize.currentIndex = restore.index;
  resetMemorizeReveal();
  elements.memorizeProgressPrompt.classList.add("hidden");
  elements.memorizeQuestionPanel.classList.remove("hidden");
  elements.memorizeNotice.textContent = restore.questionMissing
    ? "上次只背记录中的题目已不存在，已从该题池开头重新开始。"
    : "已恢复上次只背进度。";
  renderMemorizeQuestion();
}

function clearMemorizeProgress() {
  safeRemoveLocalStorage(STORAGE_KEYS.memorizeProgress);
  state.memorizeProgress = null;
  elements.memorizeProgressPrompt.classList.add("hidden");
  elements.memorizeNotice.textContent = "已清除只背记录。";
}

function toggleMemorizeImportant() {
  const item = state.memorize.pool[state.memorize.currentIndex];
  if (!item || item.sourceType !== "chapter" || !item.parentId) {
    return;
  }
  const id = Number(item.parentId);
  if (!Number.isFinite(id)) {
    return;
  }
  if (state.importantBook.includes(id)) {
    removeFromImportantBook(id);
  } else {
    state.importantBook.push(id);
  }
  saveImportantBook();
  renderMemorizeQuestion();
  renderImportantBook();
}

function renderMasteryDashboard() {
  const chapterNames = uniqueValues(QUESTIONS.map((question) => question.chapter)).filter(Boolean);
  const chapterRows = chapterNames.map(getChapterMasteryRow);
  const totalQuestions = chapterRows.reduce((sum, row) => sum + row.total, 0);
  const doneQuestions = chapterRows.reduce((sum, row) => sum + row.done, 0);
  const correctQuestions = chapterRows.reduce((sum, row) => sum + row.correct, 0);
  const totalRate = doneQuestions ? Math.round((correctQuestions / doneQuestions) * 100) : 0;
  const weak = chapterRows
    .filter((row) => row.done >= 5)
    .sort((a, b) => a.rate - b.rate)[0];
  const mostWrong = [...chapterRows].sort((a, b) => b.wrongBookCount - a.wrongBookCount)[0];
  const mostImportant = [...chapterRows].sort((a, b) => b.importantCount - a.importantCount)[0];

  elements.masteryOverview.innerHTML = `
    <article class="stat-card"><span>总题数</span><strong>${totalQuestions}</strong></article>
    <article class="stat-card"><span>已做题数</span><strong>${doneQuestions}</strong></article>
    <article class="stat-card"><span>总正确率</span><strong>${totalRate}%</strong></article>
    <article class="stat-card"><span>当前最薄弱章节</span><strong>${weak ? escapeHtml(weak.chapter) : "样本不足"}</strong></article>
    <article class="stat-card"><span>错题最多章节</span><strong>${mostWrong && mostWrong.wrongBookCount ? escapeHtml(mostWrong.chapter) : "暂无"}</strong></article>
    <article class="stat-card"><span>重点题最多章节</span><strong>${mostImportant && mostImportant.importantCount ? escapeHtml(mostImportant.chapter) : "暂无"}</strong></article>
  `;

  elements.masteryChapterList.innerHTML = chapterRows.map((row) => `
    <article class="mastery-card">
      <div>
        <h3>${escapeHtml(row.chapter)}</h3>
        <p>总题数 ${row.total}｜已做 ${row.done}｜未做 ${row.unDone}</p>
        <p>正确 ${row.correct}｜错误 ${row.wrong}｜错题本 ${row.wrongBookCount}｜重点 ${row.importantCount}</p>
      </div>
      <div class="mastery-score">
        <strong>${row.done ? `${row.rate}%` : "未开始"}</strong>
        <span class="source-badge">${escapeHtml(row.level)}</span>
      </div>
      <div class="mastery-bar"><span style="width: ${row.done ? row.rate : 0}%"></span></div>
      <div class="card-actions">
        <button class="secondary-btn compact mastery-practice-btn" type="button" data-chapter="${escapeHtml(row.chapter)}">去练习</button>
        <button class="secondary-btn compact mastery-memorize-btn" type="button" data-chapter="${escapeHtml(row.chapter)}">只背本章</button>
      </div>
    </article>
  `).join("");

  elements.masteryChapterList.querySelectorAll(".mastery-practice-btn").forEach((button) => {
    button.addEventListener("click", () => startChapterFromMastery(button.dataset.chapter));
  });
  elements.masteryChapterList.querySelectorAll(".mastery-memorize-btn").forEach((button) => {
    button.addEventListener("click", () => startMemorizeChapter(button.dataset.chapter));
  });
}

function getChapterMasteryRow(chapter) {
  const total = QUESTIONS
    .filter((question) => question.chapter === chapter)
    .reduce((sum, question) => sum + getQuestionItemCount(question), 0);
  const records = Object.values(state.practiceRecords)
    .filter((record) => record.sourceType !== "exam" && record.chapter === chapter);
  const done = records.length;
  const correct = records.filter((record) => record.lastResult === "correct").length;
  const wrong = records.filter((record) => record.lastResult === "wrong").length;
  const rate = done ? Math.round((correct / done) * 100) : 0;
  const wrongBookCount = state.wrongBook.filter((item) => (item.sourceType || "chapter") !== "exam" && (item.chapter || item.sourceName) === chapter).length;
  const importantCount = getImportantQuestions().filter((question) => question.chapter === chapter).length;

  return {
    chapter,
    total,
    done,
    unDone: Math.max(0, total - done),
    correct,
    wrong,
    rate,
    wrongBookCount,
    importantCount,
    level: getMasteryLevel(done, rate)
  };
}

function getMasteryLevel(done, rate) {
  if (done === 0) {
    return "未开始";
  }
  if (done < 5) {
    return "样本不足";
  }
  if (rate >= 80) {
    return "较稳";
  }
  if (rate >= 60) {
    return "一般";
  }
  if (rate >= 40) {
    return "薄弱";
  }
  return "危险";
}

function startChapterFromMastery(chapter) {
  showView("practice");
  elements.chapterFilter.value = chapter;
  elements.questionTypeFilter.value = "选择题";
  handleQuestionTypeChange();
  applyFilters();
}

function startMemorizeChapter(chapter) {
  elements.memorizeSourceSelect.value = "chapter";
  elements.memorizeChapterSelect.value = chapter;
  openMemorizeMode();
  elements.memorizeSourceSelect.value = "chapter";
  elements.memorizeChapterSelect.value = chapter;
  startMemorizeMode();
}

function renderFrequentWrongList() {
  const items = buildFrequentWrongItems();
  if (items.length === 0) {
    elements.frequentWrongList.innerHTML = '<div class="empty-state">暂无高频错题。完成一些练习后，这里会显示反复出错的题目。</div>';
    return;
  }

  elements.frequentWrongList.innerHTML = items.map((entry, index) => `
    <article class="wrong-card frequent-wrong-card">
      <div class="card-head">
        <div>
          <h3>${escapeHtml(truncateText(entry.item.question, 70))}</h3>
          <p><span class="source-badge">${escapeHtml(entry.item.sourceType === "exam" ? "真题" : "章节")}</span>
          <span class="source-badge">${escapeHtml(entry.item.sourceName || entry.item.chapter || "未分类")}</span>
          <span class="source-badge">${escapeHtml(entry.item.subtype || entry.item.questionType || "题目")}</span></p>
        </div>
        <span class="error-count-badge">错 ${entry.errorCount} 次</span>
      </div>
      <p><strong>上次答案：</strong>${escapeHtml(entry.lastAnswer || "未记录")}</p>
      <p><strong>正确答案：</strong>${escapeHtml(getReviewAnswerText(entry.item) || entry.correctAnswer || "暂无")}</p>
      <p><strong>最近一次做错：</strong>${escapeHtml(formatSimpleDate(entry.lastWrongAt) || "未记录")}</p>
      <div class="card-actions">
        <button class="secondary-btn compact frequent-detail-btn" type="button" data-index="${index}">查看详情</button>
        <button class="secondary-btn compact frequent-redo-btn" type="button" data-index="${index}">重做本题</button>
        <button class="secondary-btn compact frequent-memorize-btn" type="button" data-index="${index}">只背本题</button>
      </div>
      <div id="frequentDetail${index}" class="frequent-detail hidden"></div>
    </article>
  `).join("");

  elements.frequentWrongList.querySelectorAll(".frequent-detail-btn").forEach((button) => {
    button.addEventListener("click", () => toggleFrequentWrongDetail(items[Number(button.dataset.index)], Number(button.dataset.index)));
  });
  elements.frequentWrongList.querySelectorAll(".frequent-redo-btn").forEach((button) => {
    button.addEventListener("click", () => startSprintWithSingleItem(items[Number(button.dataset.index)].item));
  });
  elements.frequentWrongList.querySelectorAll(".frequent-memorize-btn").forEach((button) => {
    button.addEventListener("click", () => startMemorizeWithItems([items[Number(button.dataset.index)].item]));
  });
}

function buildFrequentWrongItems() {
  const map = new Map();
  state.wrongBook.forEach((wrongItem) => {
    const item = createReviewItemFromWrongBookItem(wrongItem);
    if (!item) {
      return;
    }
    const key = item.key;
    const existing = map.get(key) || { item, errorCount: 0, lastAnswer: "", correctAnswer: item.answer, lastWrongAt: "" };
    existing.errorCount = Math.max(existing.errorCount, Number(wrongItem.errorCount) || 1);
    existing.lastAnswer = wrongItem.selectedAnswer || existing.lastAnswer;
    existing.lastWrongAt = getLatestIso(existing.lastWrongAt, wrongItem.wrongAt);
    map.set(key, existing);
  });

  Object.values(state.practiceRecords).forEach((record) => {
    const wrongCount = Number(record.wrongCount) || 0;
    if (wrongCount <= 0) {
      return;
    }
    const item = createReviewItemFromPracticeRecord(record);
    if (!item) {
      return;
    }
    const key = item.key;
    const existing = map.get(key) || { item, errorCount: 0, lastAnswer: "", correctAnswer: item.answer, lastWrongAt: "" };
    existing.errorCount = Math.max(existing.errorCount, wrongCount);
    existing.lastAnswer = record.lastAnswer || existing.lastAnswer;
    existing.lastWrongAt = getLatestIso(existing.lastWrongAt, record.lastAnsweredAt);
    map.set(key, existing);
  });

  return [...map.values()].sort((a, b) => {
    if (b.errorCount !== a.errorCount) {
      return b.errorCount - a.errorCount;
    }
    return new Date(b.lastWrongAt || 0) - new Date(a.lastWrongAt || 0);
  });
}

function toggleFrequentWrongDetail(entry, index) {
  const detail = document.getElementById(`frequentDetail${index}`);
  if (!detail) {
    return;
  }
  const willShow = detail.classList.contains("hidden");
  detail.classList.toggle("hidden", !willShow);
  if (willShow) {
    detail.innerHTML = `
      <div class="important-sub-question">
        ${entry.item.stem ? `<p><strong>共用题干：</strong>${escapeHtml(entry.item.stem)}</p>` : ""}
        <p><strong>完整题干：</strong>${escapeHtml(entry.item.question)}</p>
        ${renderReviewStaticOptions(entry.item)}
        <p><strong>正确答案：</strong>${escapeHtml(getReviewAnswerText(entry.item))}</p>
        <p><strong>解析：</strong>${escapeHtml(entry.item.explanation || "暂无解析")}</p>
        <p><strong>怎么记：</strong>${escapeHtml(entry.item.memoryTip || "暂无记忆提示")}</p>
      </div>
    `;
  }
}

function startSprintWithSingleItem(item) {
  state.sprint.pool = [item];
  state.sprint.currentIndex = 0;
  state.sprint.answers = {};
  state.sprint.submitted = {};
  state.sprint.results = {};
  state.sprint.active = true;
  elements.sprintSetupPanel.classList.add("hidden");
  elements.sprintPracticePanel.classList.remove("hidden");
  elements.sprintResultContent.classList.add("hidden");
  showView("sprint");
  renderSprintQuestion();
}

function createReviewItemsFromQuestion(question, meta = {}) {
  if (!question) {
    return [];
  }
  if (isA3Group(question) || isBGroup(question)) {
    return question.subQuestions.map((subQuestion) => createReviewItem(question, subQuestion, meta)).filter(Boolean);
  }
  return [createReviewItem(question, null, meta)].filter(Boolean);
}

function createReviewItem(question, subQuestion = null, meta = {}) {
  if (!question) {
    return null;
  }
  const owner = subQuestion || question;
  const sourceType = meta.sourceType || "chapter";
  const sourceName = meta.sourceName || question.chapter || "未分类章节";
  const examId = meta.examId || "";
  const parentId = question.id;
  const subId = subQuestion ? subQuestion.subId : "";
  const key = sourceType === "exam"
    ? getExamWrongId(examId, parentId, subId)
    : getChapterPracticeRecordKey(parentId, subId);
  const options = isBGroup(question)
    ? normalizeSharedOptions(question.sharedOptions || [])
    : normalizeOptionsForStorage(owner.options || []);

  return {
    key,
    sourceType,
    sourceName,
    examId,
    parentId,
    questionId: parentId,
    subId,
    chapter: owner.chapter || question.chapter || sourceName || "未分类章节",
    questionType: owner.questionType || question.questionType || "选择题",
    subtype: owner.subtype || question.subtype || "",
    topic: owner.topic || question.topic || "综合",
    stem: subQuestion ? (question.stem || "") : "",
    question: owner.question || question.question || question.stem || "",
    options,
    answer: owner.answer || "",
    explanation: owner.explanation || "暂无解析",
    memoryTip: owner.memoryTip || "暂无记忆提示"
  };
}

function createReviewItemFromWrongBookItem(item) {
  if (!item) {
    return null;
  }
  const sourceType = item.sourceType === "exam" ? "exam" : "chapter";
  const sourceName = item.sourceName || item.chapter || (sourceType === "exam" ? "真题模拟" : "未分类章节");
  return {
    key: String(item.id || (sourceType === "exam"
      ? getExamWrongId(item.examId || "", item.originalId || item.groupId || "", item.subId || "")
      : getChapterPracticeRecordKey(item.originalId || item.groupId || item.id))),
    sourceType,
    sourceName,
    examId: item.examId || "",
    parentId: item.groupId || item.originalId || item.id,
    questionId: item.originalId || item.groupId || item.id,
    subId: item.subId || "",
    chapter: item.chapter || sourceName,
    questionType: item.questionType || "选择题",
    subtype: item.subtype || "",
    topic: item.topic || "综合",
    stem: item.stem || "",
    question: item.question || "",
    options: normalizeOptionsForStorage(item.options || item.sharedOptions || []),
    answer: item.answer || "",
    explanation: item.explanation || "暂无解析",
    memoryTip: item.memoryTip || "暂无记忆提示"
  };
}

function createReviewItemFromPracticeRecord(record) {
  if (!record) {
    return null;
  }
  if (record.sourceType === "exam") {
    return findExamReviewItem(record.examId, record.questionId, getSubIdFromPracticeKey(record.key));
  }
  return findChapterReviewItem(record.key, record.questionId);
}

function findChapterReviewItem(key, questionId) {
  const parsed = parseChapterPracticeKey(key);
  const parentId = parsed.parentId || questionId;
  const parentNumericId = Number(parentId);
  const question = QUESTIONS.find((item) => String(item.id) === String(parentNumericId));
  if (!question) {
    return null;
  }
  if (parsed.subId && (isA3Group(question) || isBGroup(question))) {
    const subQuestion = question.subQuestions.find((sub) => String(sub.subId) === String(parsed.subId));
    return subQuestion ? createReviewItem(question, subQuestion, { sourceType: "chapter", sourceName: question.chapter }) : null;
  }
  return createReviewItem(question, null, { sourceType: "chapter", sourceName: question.chapter });
}

function findExamReviewItem(examId, questionId, subId = "") {
  const paper = getExamPapers().find((item) => String(item.id) === String(examId));
  if (!paper || !Array.isArray(paper.questions)) {
    return null;
  }
  const question = paper.questions.find((item) => String(item.id) === String(questionId));
  if (!question) {
    return null;
  }
  if (subId && (isA3Group(question) || isBGroup(question))) {
    const subQuestion = question.subQuestions.find((sub) => String(sub.subId) === String(subId));
    return subQuestion ? createReviewItem(question, subQuestion, {
      sourceType: "exam",
      sourceName: paper.title || "真题模拟",
      examId: paper.id
    }) : null;
  }
  return createReviewItem(question, null, {
    sourceType: "exam",
    sourceName: paper.title || "真题模拟",
    examId: paper.id
  });
}

function parseChapterPracticeKey(key) {
  const raw = String(key || "").replace(/^chapter_/, "");
  const parts = raw.split("-");
  return {
    parentId: parts[0] || "",
    subId: parts.length > 1 ? parts.slice(1).join("-") : ""
  };
}

function getSubIdFromPracticeKey(key) {
  const raw = String(key || "");
  const parts = raw.split("_");
  return parts.length > 3 ? parts[parts.length - 1] : "";
}

function dedupeReviewItems(items) {
  const map = new Map();
  items.forEach((item) => {
    if (item && item.key && !map.has(item.key)) {
      map.set(item.key, item);
    }
  });
  return [...map.values()];
}

function shuffleArray(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function renderReviewItemInfo(item) {
  return `
    <span class="info-chip">来源：<strong>${escapeHtml(item.sourceType === "exam" ? "真题" : "章节")}</strong></span>
    <span class="info-chip">来源名称：<strong>${escapeHtml(item.sourceName || item.chapter || "未分类")}</strong></span>
    <span class="info-chip">题型：<strong>${escapeHtml(item.subtype || item.questionType || "待核对")}</strong></span>
    <span class="info-chip">考点：<strong>${escapeHtml(item.topic || "综合")}</strong></span>
  `;
}

function renderReviewOptionInputs(item, selectedAnswer, disabled, name) {
  if (!item.options.length) {
    return '<div class="empty-state">该题没有可选择的选项。</div>';
  }
  const isMultiple = isReviewMultipleChoice(item);
  return item.options.map((option, index) => {
    const letter = String.fromCharCode(65 + index);
    const checked = isMultiple ? selectedAnswer.includes(letter) : selectedAnswer === letter;
    return `
      <label class="option-item">
        <input type="${isMultiple ? "checkbox" : "radio"}" name="${escapeHtml(name)}" value="${letter}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""}>
        <span class="option-letter">${letter}</span>
        <span>${escapeHtml(option)}</span>
      </label>
    `;
  }).join("");
}

function renderReviewStaticOptions(item) {
  if (!item.options.length) {
    return "";
  }
  return item.options.map((option, index) => {
    const letter = String.fromCharCode(65 + index);
    return `
      <div class="option-item static-option">
        <span class="option-letter">${letter}</span>
        <span>${escapeHtml(option)}</span>
      </div>
    `;
  }).join("");
}

function getSelectedAnswerFromContainer(container, name, isMultiple) {
  const selected = [...container.querySelectorAll(`input[name='${name}']:checked`)].map((input) => input.value);
  return isMultiple ? selected.sort().join("") : (selected[0] || "");
}

function isReviewMultipleChoice(item) {
  return item && item.subtype === "X型题";
}

function getReviewAnswerText(item) {
  return getAnswerText({ options: item.options }, item.answer);
}

function updateReviewPracticeRecord(item, selectedAnswer, isCorrect) {
  updatePracticeRecord({
    key: item.sourceType === "exam" ? item.key : getChapterPracticeRecordKey(item.parentId, item.subId),
    sourceType: item.sourceType,
    sourceName: item.sourceName || item.chapter || "未分类",
    questionId: item.questionId || item.parentId,
    examId: item.examId || "",
    chapter: item.chapter || item.sourceName || "未分类章节",
    lastAnswer: selectedAnswer || "",
    correctAnswer: item.answer || "",
    lastResult: isCorrect ? "correct" : "wrong"
  });
}

function createWrongBookItemFromReviewItem(item, selectedAnswer) {
  return {
    id: item.sourceType === "exam" ? item.key : getChapterWrongId(item.subId ? getSubQuestionKey(item.parentId, item.subId) : item.parentId),
    groupId: item.subId ? item.parentId : "",
    originalId: item.questionId || item.parentId,
    subId: item.subId || "",
    sourceType: item.sourceType,
    sourceName: item.sourceName || item.chapter || "未分类",
    examId: item.examId || "",
    chapter: item.chapter || item.sourceName || "未分类",
    questionType: item.questionType || "选择题",
    subtype: item.subtype || "",
    topic: item.topic || "综合",
    question: item.stem ? `${item.stem} 小题${item.subId}：${item.question}` : item.question,
    options: item.options,
    answer: item.answer,
    explanation: item.explanation,
    memoryTip: item.memoryTip,
    selectedAnswer,
    wrongAt: new Date().toISOString()
  };
}

function getQuestionItemCount(question) {
  if ((isA3Group(question) || isBGroup(question)) && Array.isArray(question.subQuestions)) {
    return question.subQuestions.length;
  }
  return 1;
}

function getLatestIso(first, second) {
  if (!first) {
    return second || "";
  }
  if (!second) {
    return first || "";
  }
  return new Date(second) > new Date(first) ? second : first;
}

function formatSimpleDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatMemorizeProgressTime(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function loadStats() {
  const saved = localStorage.getItem(STORAGE_KEYS.stats);
  if (!saved) {
    return { totalAnswered: 0, totalCorrect: 0 };
  }

  try {
    const stats = JSON.parse(saved);
    if (
      Number.isFinite(stats.totalAnswered)
      && Number.isFinite(stats.totalCorrect)
      && stats.totalCorrect <= stats.totalAnswered
    ) {
      return stats;
    }
  } catch {
    return { totalAnswered: 0, totalCorrect: 0 };
  }

  return { totalAnswered: 0, totalCorrect: 0 };
}

function loadWrongBook() {
  const saved = localStorage.getItem(STORAGE_KEYS.wrongBook);
  if (!saved) {
    return [];
  }

  try {
    const wrongBook = JSON.parse(saved);
    return Array.isArray(wrongBook) ? wrongBook.map(normalizeWrongBookItem) : [];
  } catch {
    return [];
  }
}

function loadImportantBook() {
  const saved = localStorage.getItem(STORAGE_KEYS.importantBook);
  if (!saved) {
    return [];
  }

  try {
    const importantBook = JSON.parse(saved);
    return Array.isArray(importantBook) ? normalizeImportantBook(importantBook) : [];
  } catch {
    return [];
  }
}

function loadPracticeRecords() {
  const saved = localStorage.getItem(STORAGE_KEYS.practiceRecords);
  if (!saved) {
    return {};
  }

  try {
    return normalizePracticeRecords(JSON.parse(saved));
  } catch {
    return {};
  }
}

function getDefaultMemorizeDisplaySettings() {
  return {
    showAnswerByDefault: false,
    showExplanationByDefault: false,
    showMemoryTipByDefault: false
  };
}

function loadMemorizeDisplaySettings() {
  const defaults = getDefaultMemorizeDisplaySettings();
  const saved = localStorage.getItem(STORAGE_KEYS.memorizeDisplaySettings);
  if (!saved) {
    return defaults;
  }

  try {
    const settings = JSON.parse(saved);
    return {
      showAnswerByDefault: !!settings.showAnswerByDefault,
      showExplanationByDefault: !!settings.showExplanationByDefault,
      showMemoryTipByDefault: !!settings.showMemoryTipByDefault
    };
  } catch {
    return defaults;
  }
}

function loadMemorizeProgress() {
  const saved = localStorage.getItem(STORAGE_KEYS.memorizeProgress);
  if (!saved) {
    return null;
  }

  try {
    const progress = JSON.parse(saved);
    if (!progress || typeof progress !== "object") {
      return null;
    }
    const source = getMemorizeSourceFromProgress(progress.sourceType);
    const validSource = isMemorizeProgressSource(source);
    const currentIndex = Math.max(0, Math.floor(Number(progress.currentIndex) || 0));
    const totalCount = Math.max(0, Math.floor(Number(progress.totalCount) || 0));
    return {
      sourceType: validSource ? getMemorizeProgressSourceType(source) : String(progress.sourceType || ""),
      sourceName: progress.sourceName || (validSource ? getMemorizeSourceName(source, progress.chapter || "") : "未知来源"),
      chapter: progress.chapter || "",
      currentIndex,
      currentQuestionKey: progress.currentQuestionKey ? String(progress.currentQuestionKey) : "",
      totalCount,
      updatedAt: progress.updatedAt || ""
    };
  } catch {
    return null;
  }
}

function normalizePracticeRecords(records) {
  if (!records || typeof records !== "object") {
    return {};
  }

  const entries = Array.isArray(records)
    ? records.map((record) => [record && record.key, record])
    : Object.entries(records);

  return entries.reduce((result, [key, record]) => {
    const normalized = normalizePracticeRecord(record, key);
    if (normalized) {
      result[normalized.key] = normalized;
    }
    return result;
  }, {});
}

function normalizePracticeRecord(record, fallbackKey) {
  if (!record || typeof record !== "object") {
    return null;
  }

  const key = String(record.key || fallbackKey || "");
  if (!key) {
    return null;
  }

  const sourceType = record.sourceType === "exam" ? "exam" : "chapter";
  const attemptCount = Math.max(0, Math.floor(Number(record.attemptCount) || 0));
  const correctCount = Math.max(0, Math.floor(Number(record.correctCount) || 0));
  const wrongCount = Math.max(0, Math.floor(Number(record.wrongCount) || 0));

  return {
    key,
    sourceType,
    sourceName: record.sourceName || record.chapter || (sourceType === "exam" ? "真题模拟" : "未分类章节"),
    questionId: record.questionId || "",
    examId: record.examId || "",
    chapter: record.chapter || (sourceType === "exam" ? "真题模拟" : "未分类章节"),
    lastAnswer: record.lastAnswer || "",
    correctAnswer: record.correctAnswer || "",
    lastResult: record.lastResult === "correct" ? "correct" : "wrong",
    attemptCount,
    correctCount,
    wrongCount,
    lastAnsweredAt: record.lastAnsweredAt || ""
  };
}

function saveStats() {
  safeSetLocalStorage(STORAGE_KEYS.stats, JSON.stringify(state.stats));
}

function saveWrongBook() {
  safeSetLocalStorage(STORAGE_KEYS.wrongBook, JSON.stringify(state.wrongBook));
}

function saveImportantBook() {
  safeSetLocalStorage(STORAGE_KEYS.importantBook, JSON.stringify(state.importantBook));
}

function savePracticeRecords() {
  safeSetLocalStorage(STORAGE_KEYS.practiceRecords, JSON.stringify(state.practiceRecords));
}

function saveMemorizeDisplaySettings() {
  safeSetLocalStorage(STORAGE_KEYS.memorizeDisplaySettings, JSON.stringify(state.memorizeDisplaySettings));
}

function uniqueValues(values) {
  return [...new Set(values)].filter(Boolean);
}

function isA3Group(question) {
  return question
    && question.subtype === "A3型题"
    && typeof question.stem === "string"
    && Array.isArray(question.subQuestions);
}

function isBGroup(question) {
  return question
    && question.subtype === "B型题"
    && Array.isArray(question.sharedOptions)
    && Array.isArray(question.subQuestions);
}

function isComprehensiveQuestion(question) {
  return question && question.questionType === "综合分析题";
}

function getSubQuestionKey(questionId, subId) {
  return `${questionId}-${subId}`;
}

function getQuestionTitle(question) {
  if (isComprehensiveQuestion(question)) {
    return question.question || "";
  }

  if (isBGroup(question)) {
    return `B型题组：${question.topic || "综合"}`;
  }

  if (isA3Group(question)) {
    return `共用题干：${question.stem}`;
  }

  return question.question || "";
}

function isMultipleChoiceQuestion(question) {
  return question && question.subtype === "X型题";
}

function getSelectedAnswerFromForm() {
  return [...elements.answerForm.querySelectorAll("input[name='answer']:checked")]
    .map((input) => input.value)
    .sort()
    .join("");
}

function normalizeAnswer(answer) {
  return String(answer || "")
    .split("")
    .filter(Boolean)
    .sort()
    .join("");
}

function isCheckableChoiceAnswer(answer) {
  return /^[A-Z]+$/.test(String(answer || ""));
}

function getAnswerText(question, answer) {
  if (!isCheckableChoiceAnswer(answer)) {
    return String(answer || "");
  }

  const normalized = normalizeAnswer(answer);
  const optionText = normalized
    .split("")
    .map((letter) => `${letter}. ${getOptionText(question, letter)}`)
    .join("；");

  return optionText || normalized;
}

function getOptionText(question, letter) {
  const index = String(letter || "").charCodeAt(0) - 65;
  const options = normalizeOptionsForStorage(question.options || question.sharedOptions || []);
  return stripOptionPrefix(options[index] || "");
}

function normalizeSharedOptions(sharedOptions) {
  return normalizeOptionsForStorage(sharedOptions);
}

function normalizeOptionsForStorage(options) {
  if (Array.isArray(options)) {
    return options.map(stripOptionPrefix);
  }

  if (options && typeof options === "object") {
    return Object.keys(options)
      .sort()
      .map((key) => stripOptionPrefix(options[key]));
  }

  return [];
}

function stripOptionPrefix(option) {
  return String(option || "").replace(/^[A-E][.．、]\s*/, "");
}

function truncateText(value, maxLength) {
  const text = String(value || "");
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
