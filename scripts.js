const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");
const pageLinks = document.querySelectorAll("[data-page-link]");

const themeButton = document.querySelector(".theme-button");
const notificationButton = document.querySelector(".notification-button");

const minutesElement = document.querySelector(".minutes");
const secondsElement = document.querySelector(".seconds");
const modeIcon = document.querySelector(".mode-icon");

const startButton = document.querySelector(".start-button");
const pauseButton = document.querySelector(".pause-button");
const resetButton = document.querySelector(".reset-button");

const modeButtons = document.querySelectorAll(".mode-button");
const timeButtons = document.querySelectorAll(".time-button");

const focusValue = document.querySelector(".focus-value");
const shortValue = document.querySelector(".short-value");
const longValue = document.querySelector(".long-value");

const currentModeElement = document.querySelector(".current-mode");
const statusText = document.querySelector(".status-text");
const timerCircle = document.querySelector(".timer-circle");
const circleProgress = document.querySelector(".circle-progress");

const sessionsCountElement = document.querySelector(".sessions-count");
const sequenceCountElement = document.querySelector(".sequence-count");
const totalMinutesElement = document.querySelector(".total-minutes");

const sessionsCountCopy = document.querySelector(".sessions-count-copy");
const sequenceCountCopy = document.querySelector(".sequence-count-copy");
const totalMinutesCopy = document.querySelector(".total-minutes-copy");

const bestSequenceElement = document.querySelector(".best-sequence");
const todayMinutesElement = document.querySelector(".today-minutes");
const dailyGoalText = document.querySelector(".daily-goal-text");
const dailyPercentElement = document.querySelector(".daily-percent");
const dailyFocusCircle = document.querySelector(".daily-focus-circle");

const previewAchievements = document.querySelector(".preview-achievements");
const fullAchievements = document.querySelector(".full-achievements");
const achievementProgress = document.querySelector(".achievement-progress");
const nextAchievementText = document.querySelector(".next-achievement-text");

const historyList = document.querySelector(".history-list");
const clearHistoryButton = document.querySelector(".clear-history-button");

const dailyGoalInput = document.querySelector(".daily-goal-input");
const autoBreakInput = document.querySelector(".auto-break-input");
const autoFocusInput = document.querySelector(".auto-focus-input");
const dangerButton = document.querySelector(".danger-button");

const circleLength = 722;

const defaultData = {
  theme: "dark",
  notifications: false,
  times: {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  },
  settings: {
    dailyGoal: 60,
    autoBreak: false,
    autoFocus: false,
  },
  stats: {
    sessions: 0,
    sequence: 0,
    bestSequence: 0,
    totalMinutes: 0,
    todayMinutes: 0,
    lastStudyDate: "",
  },
  history: [],
};

const modeInfo = {
  focus: {
    label: "Foco",
    icon: "🎯",
  },
  shortBreak: {
    label: "Pausa curta",
    icon: "☕",
  },
  longBreak: {
    label: "Pausa longa",
    icon: "🧘",
  },
};

const achievements = [
  {
    id: "first",
    icon: "🎓",
    title: "Primeiros passos",
    description: "Complete 1 sessão",
    target: 1,
  },
  {
    id: "five",
    icon: "🔥",
    title: "Foco iniciante",
    description: "Complete 5 sessões",
    target: 5,
  },
  {
    id: "ten",
    icon: "🏅",
    title: "Disciplina",
    description: "Complete 10 sessões",
    target: 10,
  },
  {
    id: "twenty",
    icon: "🚀",
    title: "Alta performance",
    description: "Complete 20 sessões",
    target: 20,
  },
];

function loadData() {
  const savedData = JSON.parse(localStorage.getItem("focus-timer-data")) || {};

  return {
    ...defaultData,
    ...savedData,
    times: {
      ...defaultData.times,
      ...savedData.times,
    },
    settings: {
      ...defaultData.settings,
      ...savedData.settings,
    },
    stats: {
      ...defaultData.stats,
      ...savedData.stats,
    },
    history: savedData.history || defaultData.history,
  };
}

let data = loadData();

let currentMode = "focus";
let totalSeconds = data.times[currentMode] * 60;
let initialSeconds = totalSeconds;
let timerInterval = null;
let isRunning = false;

function saveData() {
  localStorage.setItem("focus-timer-data", JSON.stringify(data));
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function formatDate(dateString) {
  const date = new Date(dateString);

  return (
    date.toLocaleDateString("pt-BR") +
    " às " +
    date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

function showPage(page) {
  pages.forEach((item) => item.classList.remove("active-page"));
  document.getElementById(`${page}-page`).classList.add("active-page");

  menuItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });
}

function applyTheme() {
  document.body.classList.toggle("light-theme", data.theme === "light");
  themeButton.textContent = data.theme === "light" ? "☀️" : "🌙";
}

function toggleTheme() {
  data.theme = data.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveData();
}

function toggleNotifications() {
  data.notifications = !data.notifications;
  notificationButton.textContent = data.notifications ? "🔔" : "🔕";

  if (data.notifications && "Notification" in window) {
    Notification.requestPermission();
  }

  saveData();
}

function notifyUser() {
  if (!data.notifications) return;

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("FocusTimer", {
      body: "Sessão concluída!",
    });
  }
}

function updateTimeCards() {
  focusValue.textContent = data.times.focus;
  shortValue.textContent = data.times.shortBreak;
  longValue.textContent = data.times.longBreak;
}

function updateDisplay() {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  minutesElement.textContent = String(minutes).padStart(2, "0");
  secondsElement.textContent = String(seconds).padStart(2, "0");

  updateProgress();
}

function updateProgress() {
  const progress = initialSeconds === 0 ? 0 : totalSeconds / initialSeconds;
  const dashOffset = circleLength - circleLength * progress;

  circleProgress.style.strokeDashoffset = dashOffset;
}

function updateControlButtons(activeButton) {
  [startButton, pauseButton, resetButton].forEach((button) => {
    button.classList.remove("active-control");
  });

  activeButton.classList.add("active-control");
}

function updateModeInfo() {
  currentModeElement.textContent = modeInfo[currentMode].label;
  modeIcon.textContent = modeInfo[currentMode].icon;
}

function setStatus(text) {
  statusText.textContent = text;
}

function resetTimer() {
  clearInterval(timerInterval);

  isRunning = false;
  totalSeconds = data.times[currentMode] * 60;
  initialSeconds = totalSeconds;

  updateDisplay();
  updateControlButtons(startButton);
  setStatus("Iniciar para começar");
}

function startTimer() {
  if (isRunning) return;

  isRunning = true;
  updateControlButtons(pauseButton);
  setStatus("Em andamento");

  timerInterval = setInterval(() => {
    totalSeconds--;
    updateDisplay();

    if (totalSeconds <= 0) {
      finishTimer();
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;

  clearInterval(timerInterval);
  isRunning = false;

  updateControlButtons(startButton);
  setStatus("Pausado");
}

function finishTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  totalSeconds = 0;

  updateDisplay();
  timerCircle.classList.add("finished");
  notifyUser();

  if (currentMode === "focus") {
    completeFocusSession();
  }

  updateControlButtons(startButton);
  setStatus("Sessão concluída");

  setTimeout(() => {
    timerCircle.classList.remove("finished");

    if (currentMode === "focus" && data.settings.autoBreak) {
      selectMode("shortBreak");
      startTimer();
      return;
    }

    if (currentMode !== "focus" && data.settings.autoFocus) {
      selectMode("focus");
      startTimer();
      return;
    }

    resetTimer();
  }, 1200);
}

function completeFocusSession() {
  const today = getToday();

  if (data.stats.lastStudyDate !== today) {
    data.stats.todayMinutes = 0;
    data.stats.lastStudyDate = today;
  }

  data.stats.sessions++;
  data.stats.sequence++;
  data.stats.bestSequence = Math.max(
    data.stats.bestSequence,
    data.stats.sequence,
  );
  data.stats.totalMinutes += data.times.focus;
  data.stats.todayMinutes += data.times.focus;

  data.history.unshift({
    mode: "Foco",
    minutes: data.times.focus,
    date: new Date().toISOString(),
  });

  if (data.history.length > 30) {
    data.history.pop();
  }

  saveData();
  updateDashboard();
}

function selectMode(mode) {
  currentMode = mode;

  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  updateModeInfo();
  resetTimer();
}

function changeTime(type, action) {
  if (isRunning) return;

  if (action === "increase") {
    data.times[type]++;
  }

  if (action === "decrease" && data.times[type] > 1) {
    data.times[type]--;
  }

  updateTimeCards();

  if (currentMode === type) {
    resetTimer();
  }

  saveData();
}

function updateDashboard() {
  const today = getToday();

  if (data.stats.lastStudyDate !== today) {
    data.stats.todayMinutes = 0;
    data.stats.lastStudyDate = today;
    saveData();
  }

  sessionsCountElement.textContent = data.stats.sessions;
  sequenceCountElement.textContent = data.stats.sequence;
  totalMinutesElement.textContent = data.stats.totalMinutes;

  sessionsCountCopy.textContent = data.stats.sessions;
  sequenceCountCopy.textContent = data.stats.sequence;
  totalMinutesCopy.textContent = data.stats.totalMinutes;

  bestSequenceElement.textContent = `${data.stats.bestSequence} sessões`;
  todayMinutesElement.textContent = data.stats.todayMinutes;
  dailyGoalText.textContent = data.settings.dailyGoal;
  dailyGoalInput.value = data.settings.dailyGoal;

  const percent = Math.min(
    Math.round((data.stats.todayMinutes / data.settings.dailyGoal) * 100),
    100,
  );

  dailyPercentElement.textContent = `${percent}%`;

  dailyFocusCircle.style.background = `
    radial-gradient(circle, var(--bg-soft) 58%, transparent 59%),
    conic-gradient(var(--primary) ${percent * 3.6}deg, rgba(255,255,255,0.08) 0deg)
  `;

  renderAchievements();
  renderHistory();
}

function createAchievementElement(achievement) {
  const unlocked = data.stats.sessions >= achievement.target;
  const item = document.createElement("div");

  item.className = `achievement-item ${unlocked ? "unlocked" : ""}`;

  item.innerHTML = `
    <span>${achievement.icon}</span>
    <div>
      <strong>${achievement.title}</strong>
      <p>${achievement.description}</p>
    </div>
    <b class="achievement-status">${unlocked ? "✓" : "○"}</b>
  `;

  return item;
}

function renderAchievements() {
  previewAchievements.innerHTML = "";
  fullAchievements.innerHTML = "";

  achievements.slice(0, 3).forEach((achievement) => {
    previewAchievements.appendChild(createAchievementElement(achievement));
  });

  achievements.forEach((achievement) => {
    fullAchievements.appendChild(createAchievementElement(achievement));
  });

  const nextAchievement =
    achievements.find(
      (achievement) => data.stats.sessions < achievement.target,
    ) || achievements[achievements.length - 1];

  const progress = Math.min(
    (data.stats.sessions / nextAchievement.target) * 100,
    100,
  );

  nextAchievementText.textContent = `${Math.min(
    data.stats.sessions,
    nextAchievement.target,
  )}/${nextAchievement.target}`;

  achievementProgress.style.width = `${progress}%`;
}

function renderHistory() {
  historyList.innerHTML = "";

  if (data.history.length === 0) {
    historyList.innerHTML = `<p class="empty-message">Nenhuma sessão concluída ainda.</p>`;
    return;
  }

  data.history.forEach((item) => {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";

    historyItem.innerHTML = `
      <strong>${item.mode}</strong>
      <span>${item.minutes} minutos</span>
      <small>${formatDate(item.date)}</small>
    `;

    historyList.appendChild(historyItem);
  });
}

function clearHistory() {
  if (!confirm("Deseja limpar o histórico?")) return;

  data.history = [];
  saveData();
  renderHistory();
}

function updateSettings() {
  const goal = Number(dailyGoalInput.value);

  if (!isNaN(goal) && goal > 0) {
    data.settings.dailyGoal = goal;
  }

  data.settings.autoBreak = autoBreakInput.checked;
  data.settings.autoFocus = autoFocusInput.checked;

  saveData();
  updateDashboard();
}

function resetAllData() {
  if (!confirm("Deseja apagar todos os dados do FocusTimer?")) return;

  localStorage.removeItem("focus-timer-data");

  data = loadData();
  currentMode = "focus";
  totalSeconds = data.times.focus * 60;
  initialSeconds = totalSeconds;

  init();
}

function init() {
  applyTheme();

  notificationButton.textContent = data.notifications ? "🔔" : "🔕";

  autoBreakInput.checked = data.settings.autoBreak;
  autoFocusInput.checked = data.settings.autoFocus;
  dailyGoalInput.value = data.settings.dailyGoal;

  updateTimeCards();
  updateModeInfo();
  updateDisplay();
  updateControlButtons(startButton);
  updateDashboard();
  showPage("timer");
}

menuItems.forEach((item) => {
  item.addEventListener("click", () => showPage(item.dataset.page));
});

pageLinks.forEach((item) => {
  item.addEventListener("click", () => showPage(item.dataset.pageLink));
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => selectMode(button.dataset.mode));
});

timeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    changeTime(button.dataset.type, button.dataset.action);
  });
});

themeButton.addEventListener("click", toggleTheme);
notificationButton.addEventListener("click", toggleNotifications);

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", pauseTimer);
resetButton.addEventListener("click", resetTimer);

clearHistoryButton.addEventListener("click", clearHistory);

dailyGoalInput.addEventListener("input", updateSettings);
autoBreakInput.addEventListener("change", updateSettings);
autoFocusInput.addEventListener("change", updateSettings);

dangerButton.addEventListener("click", resetAllData);

init();
