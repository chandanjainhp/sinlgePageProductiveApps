const APP = {
  todos: [],
  goals: [],
  planner: {},
  theme: "light",
  timer: {
    remaining: 1500,
    isRunning: false,
    isWork: true,
    interval: null,
    workDuration: 25,
    breakDuration: 5,
  },
  quote: {
    text: "",
    author: "",
    loading: false,
  },
  weather: {
    data: null,
    loading: false,
    error: null,
  },
  currentFilter: "all",
};

const DOM = {
  dashboard: document.getElementById("dashboard"),
  dateDisplay: document.getElementById("currentDate"),
  timeDisplay: document.getElementById("currentTime"),
  themeToggle: document.getElementById("themeToggle"),

  todoSection: document.getElementById("todo-section"),
  plannerSection: document.getElementById("planner-section"),
  timerSection: document.getElementById("timer-section"),
  goalsSection: document.getElementById("goals-section"),
  weatherSection: document.getElementById("weather-section"),
  quotesSection: document.getElementById("quotes-section"),

  todoInput: document.getElementById("todoInput"),
  addTodoBtn: document.getElementById("addTodoBtn"),
  todoList: document.getElementById("todoList"),
  todoCount: document.getElementById("todoCount"),
  clearCompletedBtn: document.getElementById("clearCompleted"),
  filterBtns: document.querySelectorAll(".filter-btn"),

  plannerContainer: document.getElementById("plannerContainer"),

  timerDisplay: document.getElementById("timerDisplay"),
  sessionLabel: document.getElementById("sessionLabel"),
  startBtn: document.getElementById("timerStartBtn"),
  pauseBtn: document.getElementById("timerPauseBtn"),
  resetBtn: document.getElementById("timerResetBtn"),
  workDurationInput: document.getElementById("workDuration"),
  breakDurationInput: document.getElementById("breakDuration"),

  goalInput: document.getElementById("goalInput"),
  addGoalBtn: document.getElementById("addGoalBtn"),
  goalsList: document.getElementById("goalsList"),
  goalsProgressBar: document.getElementById("goalsProgressBar"),
  goalsProgressText: document.getElementById("goalsProgressText"),

  weatherContent: document.getElementById("weatherContent"),
  weatherIcon: document.getElementById("weatherIcon"),
  weatherTemp: document.getElementById("weatherTemp"),
  weatherCondition: document.getElementById("weatherCondition"),
  weatherLocation: document.getElementById("weatherLocation"),
  weatherHumidity: document.getElementById("weatherHumidity"),
  weatherWind: document.getElementById("weatherWind"),
  weatherPressure: document.getElementById("weatherPressure"),
  weatherRetryBtn: document.getElementById("weatherRetryBtn"),

  quoteText: document.getElementById("quoteText"),
  quoteAuthor: document.getElementById("quoteAuthor"),
  newQuoteBtn: document.getElementById("newQuoteBtn"),

  backBtns: document.querySelectorAll(".back-btn"),
  featureCards: document.querySelectorAll(".feature-card"),
};

const Navigation = {
  currentFeature: null,

  init() {
    DOM.featureCards.forEach((card) => {
      card.addEventListener("click", () => {
        const feature = card.dataset.feature;
        this.openFeature(feature);
      });
    });

    DOM.backBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.closeFeature();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.currentFeature) {
        this.closeFeature();
      }
    });
  },

  openFeature(feature) {
    DOM.dashboard.style.display = "none";

    document.querySelectorAll(".feature-section").forEach((section) => {
      section.style.display = "none";
    });

    const sectionMap = {
      todo: DOM.todoSection,
      planner: DOM.plannerSection,
      timer: DOM.timerSection,
      goals: DOM.goalsSection,
      weather: DOM.weatherSection,
      quotes: DOM.quotesSection,
    };

    if (sectionMap[feature]) {
      sectionMap[feature].style.display = "block";
      this.currentFeature = feature;

      if (feature === "weather" && !APP.weather.data && !APP.weather.loading) {
        Weather.fetchWeather();
      }
      if (feature === "quotes" && !APP.quote.text) {
        Quotes.fetchQuote();
      }
      if (feature === "planner") {
        Planner.renderSlots();
      }
    }
  },

  closeFeature() {
    document.querySelectorAll(".feature-section").forEach((section) => {
      section.style.display = "none";
    });

    DOM.dashboard.style.display = "block";
    this.currentFeature = null;
  },
};

const DateTime = {
  init() {
    this.update();
    setInterval(() => this.update(), 1000);
  },

  update() {
    const now = new Date();

    const dateOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    DOM.dateDisplay.textContent = now.toLocaleDateString("en-US", dateOptions);

    const timeOptions = {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };
    DOM.timeDisplay.textContent = now.toLocaleTimeString("en-US", timeOptions);
  },
};

const Theme = {
  init() {
    const savedTheme = localStorage.getItem("dashboard-theme");
    if (savedTheme) {
      APP.theme = savedTheme;
      this.applyTheme(savedTheme);
    }

    DOM.themeToggle.addEventListener("click", () => {
      const newTheme = APP.theme === "light" ? "dark" : "light";
      APP.theme = newTheme;
      this.applyTheme(newTheme);
      localStorage.setItem("dashboard-theme", newTheme);
      this.updateIcon(newTheme);
    });

    this.updateIcon(APP.theme);
  },

  applyTheme(theme) {
    document.documentElement.setAttribute(
      "data-theme",
      theme === "dark" ? "dark" : "",
    );
  },

  updateIcon(theme) {
    const icon = DOM.themeToggle.querySelector("i");
    icon.className = theme === "light" ? "fas fa-moon" : "fas fa-sun";
  },
};

const Todo = {
  init() {
    this.loadTodos();
    this.render();

    DOM.addTodoBtn.addEventListener("click", () => this.addTodo());
    DOM.todoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.addTodo();
    });

    DOM.clearCompletedBtn.addEventListener("click", () =>
      this.clearCompleted(),
    );

    DOM.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        DOM.filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        APP.currentFilter = btn.dataset.filter;
        this.render();
      });
    });

    DOM.todoList.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;

      const li = target.closest(".todo-item");
      if (!li) return;

      const id = parseInt(li.dataset.id);

      if (target.classList.contains("complete-btn")) {
        this.toggleComplete(id);
      } else if (target.classList.contains("important-btn")) {
        this.toggleImportant(id);
      } else if (target.classList.contains("delete-btn")) {
        this.deleteTodo(id);
      }
    });
  },

  addTodo() {
    const text = DOM.todoInput.value.trim();
    if (!text) {
      DOM.todoInput.focus();
      return;
    }

    APP.todos.push({
      id: Date.now(),
      text: text,
      completed: false,
      important: false,
      createdAt: new Date().toISOString(),
    });

    DOM.todoInput.value = "";
    DOM.todoInput.focus();
    this.saveTodos();
    this.render();
  },

  toggleComplete(id) {
    const todo = APP.todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
      this.render();
    }
  },

  toggleImportant(id) {
    const todo = APP.todos.find((t) => t.id === id);
    if (todo) {
      todo.important = !todo.important;
      this.saveTodos();
      this.render();
    }
  },

  deleteTodo(id) {
    APP.todos = APP.todos.filter((t) => t.id !== id);
    this.saveTodos();
    this.render();
  },

  clearCompleted() {
    APP.todos = APP.todos.filter((t) => !t.completed);
    this.saveTodos();
    this.render();
  },

  getFilteredTodos() {
    const filter = APP.currentFilter;
    if (filter === "active") {
      return APP.todos.filter((t) => !t.completed);
    } else if (filter === "completed") {
      return APP.todos.filter((t) => t.completed);
    }
    return APP.todos;
  },

  render() {
    const filtered = this.getFilteredTodos();
    const total = APP.todos.length;
    const completed = APP.todos.filter((t) => t.completed).length;

    DOM.todoCount.textContent = `${total} task${total !== 1 ? "s" : ""} (${completed} completed)`;

    if (filtered.length === 0) {
      DOM.todoList.innerHTML = `
                <li class="empty-state" style="text-align:center;padding:40px;color:var(--text-muted);">
                    <i class="fas fa-inbox" style="font-size:2rem;display:block;margin-bottom:12px;"></i>
                    No tasks here yet!
                </li>
            `;
      return;
    }

    DOM.todoList.innerHTML = filtered
      .map(
        (todo) => `
            <li class="todo-item ${todo.completed ? "completed" : ""} ${todo.important ? "important" : ""}" data-id="${todo.id}">
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="todo-controls">
                    <button class="complete-btn" title="Toggle complete">
                        <i class="fas ${todo.completed ? "fa-check-circle" : "fa-circle"}"></i>
                    </button>
                    <button class="important-btn" title="Toggle important">
                        <i class="fas ${todo.important ? "fa-star" : "fa-star-o"}"></i>
                    </button>
                    <button class="delete-btn" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `,
      )
      .join("");
  },

  saveTodos() {
    localStorage.setItem("dashboard-todos", JSON.stringify(APP.todos));
  },

  loadTodos() {
    const saved = localStorage.getItem("dashboard-todos");
    if (saved) {
      APP.todos = JSON.parse(saved);
    }
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },
};

const Planner = {
  init() {
    this.loadPlanner();
  },

  getTimeSlots() {
    const slots = [];
    for (let hour = 6; hour <= 22; hour++) {
      const ampm = hour >= 12 ? "PM" : "AM";
      const displayHour = hour > 12 ? hour - 12 : hour;
      slots.push({
        hour: hour,
        time: `${displayHour}:00 ${ampm}`,
        key: `hour-${hour}`,
      });
    }
    return slots;
  },

  renderSlots() {
    const slots = this.getTimeSlots();
    const currentHour = new Date().getHours();

    DOM.plannerContainer.innerHTML = slots
      .map((slot) => {
        const text = APP.planner[slot.key] || "";
        const isActive = slot.hour === currentHour;

        return `
                <div class="time-slot ${isActive ? "active-slot" : ""}">
                    <span class="slot-time">${slot.time}</span>
                    <input
                        type="text"
                        class="slot-input"
                        data-key="${slot.key}"
                        placeholder="Plan your ${slot.time}..."
                        value="${this.escapeHtml(text)}"
                    />
                </div>
            `;
      })
      .join("");

    DOM.plannerContainer.querySelectorAll(".slot-input").forEach((input) => {
      input.addEventListener("input", (e) => {
        const key = e.target.dataset.key;
        const value = e.target.value.trim();
        if (value) {
          APP.planner[key] = value;
        } else {
          delete APP.planner[key];
        }
        this.savePlanner();
      });

      input.addEventListener("blur", (e) => {
        const key = e.target.dataset.key;
        const value = e.target.value.trim();
        if (value) {
          APP.planner[key] = value;
        } else {
          delete APP.planner[key];
        }
        this.savePlanner();
      });
    });
  },

  savePlanner() {
    localStorage.setItem("dashboard-planner", JSON.stringify(APP.planner));
  },

  loadPlanner() {
    const saved = localStorage.getItem("dashboard-planner");
    if (saved) {
      APP.planner = JSON.parse(saved);
    }
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },
};

const Timer = {
  init() {
    this.loadSettings();
    this.updateDisplay();
    this.updateButtons();

    DOM.startBtn.addEventListener("click", () => this.start());
    DOM.pauseBtn.addEventListener("click", () => this.pause());
    DOM.resetBtn.addEventListener("click", () => this.reset());

    DOM.workDurationInput.addEventListener("change", () => {
      APP.timer.workDuration = parseInt(DOM.workDurationInput.value) || 25;
      localStorage.setItem("timer-work-duration", APP.timer.workDuration);
      if (!APP.timer.isRunning) {
        this.reset();
      }
    });

    DOM.breakDurationInput.addEventListener("change", () => {
      APP.timer.breakDuration = parseInt(DOM.breakDurationInput.value) || 5;
      localStorage.setItem("timer-break-duration", APP.timer.breakDuration);
      if (!APP.timer.isRunning && !APP.timer.isWork) {
        this.reset();
      }
    });
  },

  loadSettings() {
    const work = localStorage.getItem("timer-work-duration");
    const breakTime = localStorage.getItem("timer-break-duration");

    if (work) {
      APP.timer.workDuration = parseInt(work);
      DOM.workDurationInput.value = work;
    }
    if (breakTime) {
      APP.timer.breakDuration = parseInt(breakTime);
      DOM.breakDurationInput.value = breakTime;
    }

    APP.timer.remaining = APP.timer.workDuration * 60;
  },

  start() {
    if (APP.timer.isRunning) return;

    APP.timer.isRunning = true;
    this.updateButtons();

    APP.timer.interval = setInterval(() => {
      APP.timer.remaining--;
      this.updateDisplay();

      if (APP.timer.remaining <= 0) {
        this.timerComplete();
      }
    }, 1000);
  },

  pause() {
    if (!APP.timer.isRunning) return;

    APP.timer.isRunning = false;
    clearInterval(APP.timer.interval);
    APP.timer.interval = null;
    this.updateButtons();
  },

  reset() {
    APP.timer.isRunning = false;
    clearInterval(APP.timer.interval);
    APP.timer.interval = null;

    if (APP.timer.isWork) {
      APP.timer.remaining = APP.timer.workDuration * 60;
    } else {
      APP.timer.remaining = APP.timer.breakDuration * 60;
    }

    this.updateDisplay();
    this.updateButtons();
  },

  timerComplete() {
    this.pause();
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.frequency.value = 800;
      gainNode.gain.value = 0.3;
      oscillator.start();
      setTimeout(() => oscillator.stop(), 300);
    } catch (e) {
      alert("⏰ Timer complete!");
    }

    APP.timer.isWork = !APP.timer.isWork;
    DOM.sessionLabel.textContent = APP.timer.isWork
      ? "Work Session"
      : "Break Time";

    if (APP.timer.isWork) {
      APP.timer.remaining = APP.timer.workDuration * 60;
    } else {
      APP.timer.remaining = APP.timer.breakDuration * 60;
    }

    this.updateDisplay();
    this.updateButtons();
  },

  updateDisplay() {
    const minutes = Math.floor(APP.timer.remaining / 60);
    const seconds = APP.timer.remaining % 60;
    DOM.timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  },

  updateButtons() {
    DOM.startBtn.disabled = APP.timer.isRunning;
    DOM.pauseBtn.disabled = !APP.timer.isRunning;
  },
};

const Goals = {
  init() {
    this.loadGoals();
    this.render();

    DOM.addGoalBtn.addEventListener("click", () => this.addGoal());
    DOM.goalInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.addGoal();
    });

    DOM.goalsList.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;

      const li = target.closest(".goal-item");
      if (!li) return;

      const id = parseInt(li.dataset.id);

      if (target.classList.contains("goal-checkbox")) {
        this.toggleGoal(id);
      } else if (target.classList.contains("goal-delete")) {
        this.deleteGoal(id);
      }
    });
  },

  addGoal() {
    const text = DOM.goalInput.value.trim();
    if (!text) {
      DOM.goalInput.focus();
      return;
    }

    APP.goals.push({
      id: Date.now(),
      text: text,
      completed: false,
    });

    DOM.goalInput.value = "";
    DOM.goalInput.focus();
    this.saveGoals();
    this.render();
  },

  toggleGoal(id) {
    const goal = APP.goals.find((g) => g.id === id);
    if (goal) {
      goal.completed = !goal.completed;
      this.saveGoals();
      this.render();
    }
  },

  deleteGoal(id) {
    APP.goals = APP.goals.filter((g) => g.id !== id);
    this.saveGoals();
    this.render();
  },

  render() {
    const total = APP.goals.length;
    const completed = APP.goals.filter((g) => g.completed).length;
    const progress = total > 0 ? (completed / total) * 100 : 0;

    DOM.goalsProgressBar.style.width = `${progress}%`;
    DOM.goalsProgressText.textContent = `${completed} / ${total} completed`;

    if (total === 0) {
      DOM.goalsList.innerHTML = `
                <li class="empty-state" style="text-align:center;padding:40px;color:var(--text-muted);">
                    <i class="fas fa-bullseye" style="font-size:2rem;display:block;margin-bottom:12px;"></i>
                    Set your daily goals!
                </li>
            `;
      return;
    }

    DOM.goalsList.innerHTML = APP.goals
      .map(
        (goal) => `
            <li class="goal-item ${goal.completed ? "completed" : ""}" data-id="${goal.id}">
                <button class="goal-checkbox ${goal.completed ? "checked" : ""}">
                    ${goal.completed ? '<i class="fas fa-check"></i>' : ""}
                </button>
                <span class="goal-text">${this.escapeHtml(goal.text)}</span>
                <button class="goal-delete">
                    <i class="fas fa-times"></i>
                </button>
            </li>
        `,
      )
      .join("");
  },

  saveGoals() {
    localStorage.setItem("dashboard-goals", JSON.stringify(APP.goals));
  },

  loadGoals() {
    const saved = localStorage.getItem("dashboard-goals");
    if (saved) {
      APP.goals = JSON.parse(saved);
    }
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },
};

const Weather = {
  init() {
    DOM.weatherRetryBtn.addEventListener("click", () => this.fetchWeather());
  },

  async fetchWeather() {
    if (APP.weather.loading) return;

    APP.weather.loading = true;
    APP.weather.error = null;
    this.updateUI();

    try {
      const position = await this.getLocation();
      const { latitude, longitude } = position.coords;

      const apiKey = "30972631d60a334b28cb8028c68f0434";
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather API error");
      const data = await response.json();

      APP.weather.data = data;
      APP.weather.loading = false;
      this.updateUI();
    } catch (error) {
      console.error("Weather error:", error);
      APP.weather.loading = false;
      APP.weather.error = error.message || "Failed to load weather";
      this.updateUI();
    }
  },

  getLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
  },

  updateUI() {
    const loadingEl = DOM.weatherContent.querySelector(".weather-loading");
    const errorEl = DOM.weatherContent.querySelector(".weather-error");
    const dataEl = DOM.weatherContent.querySelector(".weather-data");

    if (APP.weather.loading) {
      loadingEl.style.display = "block";
      errorEl.style.display = "none";
      dataEl.style.display = "none";
      return;
    }

    if (APP.weather.error) {
      loadingEl.style.display = "none";
      errorEl.style.display = "block";
      dataEl.style.display = "none";
      return;
    }

    if (APP.weather.data) {
      loadingEl.style.display = "none";
      errorEl.style.display = "none";
      dataEl.style.display = "block";

      const data = APP.weather.data;
      DOM.weatherTemp.textContent = `${Math.round(data.main.temp)}°C`;
      DOM.weatherCondition.textContent = data.weather[0].description;
      DOM.weatherLocation.textContent = data.name;
      DOM.weatherHumidity.textContent = `${data.main.humidity}%`;
      DOM.weatherWind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
      DOM.weatherPressure.textContent = `${data.main.pressure} hPa`;

      const iconMap = {
        "01d": "fa-sun",
        "01n": "fa-moon",
        "02d": "fa-cloud-sun",
        "02n": "fa-cloud-moon",
        "03d": "fa-cloud",
        "03n": "fa-cloud",
        "04d": "fa-cloud",
        "04n": "fa-cloud",
        "09d": "fa-cloud-rain",
        "09n": "fa-cloud-rain",
        "10d": "fa-cloud-sun-rain",
        "10n": "fa-cloud-moon-rain",
        "11d": "fa-bolt",
        "11n": "fa-bolt",
        "13d": "fa-snowflake",
        "13n": "fa-snowflake",
        "50d": "fa-smog",
        "50n": "fa-smog",
      };
      const iconClass = iconMap[data.weather[0].icon] || "fa-cloud";
      DOM.weatherIcon.innerHTML = `<i class="fas ${iconClass}"></i>`;
    }
  },
};

const Quotes = {
  init() {
    DOM.newQuoteBtn.addEventListener("click", () => this.fetchQuote());
    this.fetchQuote();
  },

  async fetchQuote() {
    if (APP.quote.loading) return;

    APP.quote.loading = true;
    DOM.quoteText.textContent = "Loading...";
    DOM.quoteAuthor.textContent = "-";
    DOM.newQuoteBtn.disabled = true;

    try {
      // Free quote API (no key required)
      const response = await fetch("https://api.quotable.io/random");
      if (!response.ok) throw new Error("Quote API error");
      const data = await response.json();

      APP.quote.text = data.content;
      APP.quote.author = data.author;
      APP.quote.loading = false;

      DOM.quoteText.textContent = data.content;
      DOM.quoteAuthor.textContent = `— ${data.author}`;
    } catch (error) {
      console.error("Quote error:", error);
      APP.quote.loading = false;
      DOM.quoteText.textContent = '✨ "Stay productive and keep building!"';
      DOM.quoteAuthor.textContent = "— Dashboard";
    }

    DOM.newQuoteBtn.disabled = false;
  },
};

const Background = {
  init() {
    this.updateBackground();
    setInterval(() => this.updateBackground(), 5 * 60 * 1000);
  },

  updateBackground() {
    const hour = new Date().getHours();
    let gradient;

    if (hour >= 5 && hour < 12) {
      gradient = "linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%)";
    } else if (hour >= 12 && hour < 17) {
      gradient = "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)";
    } else if (hour >= 17 && hour < 21) {
      gradient = "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)";
    } else {
      gradient = "linear-gradient(135deg, #0c0c1e 0%, #1a1a3e 100%)";
    }

    DOM.dashboard.style.background = gradient;
  },
};

document.addEventListener("DOMContentLoaded", () => {
  Navigation.init();
  DateTime.init();
  Theme.init();
  Background.init();

  Todo.init();
  Planner.init();
  Timer.init();
  Goals.init();
  Weather.init();
  Quotes.init();


});
