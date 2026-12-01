
/* =========================================
   AI WORK BUDDY - MAIN JAVASCRIPT
   Black + Pale Violet Edition
========================================= */

const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "work_buddy_black_violet_v1";

// =========================================
// 1. APPLICATION DATA
// =========================================

let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  notes: [],
  reminders: [],
  focusMinutes: 0,
  sessions: 0,
  xp: 0,
  level: 1,
  petName: "Mochi",
  userName: "",
  mood: "Happy and waiting for you!"
};

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// =========================================
// 2. PAGE NAVIGATION
// =========================================

const pageNames = {
  dashboard: "Dashboard",
  assistant: "AI Assistant",
  timer: "Focus Timer",
  notes: "My Notes",
  notifications: "Notifications",
  pet: "Mochi",
  voice: "Voice Assistant",
  device: "ESP32 Device",
  stats: "My Progress",
  settings: "Settings"
};

function showPage(pageName) {
  const page = $(pageName);

  if (!page) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  page.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === pageName
    );
  });

  if ($("pageTitle")) {
    $("pageTitle").textContent = pageNames[pageName] || "Work Buddy";
  }

  $("sidebar")?.classList.remove("open");

  updateDashboard();
}

document.querySelectorAll("[data-page]").forEach(element => {
  element.addEventListener("click", event => {
    event.preventDefault();
    showPage(element.dataset.page);
  });
});

$("menuToggle")?.addEventListener("click", () => {
  $("sidebar")?.classList.toggle("open");
});

// =========================================
// 3. DASHBOARD AND STATISTICS
// =========================================

function updateDashboard() {
  if ($("totalFocus")) {
    $("totalFocus").textContent = appData.focusMinutes;
  }

  if ($("totalSessions")) {
    $("totalSessions").textContent = appData.sessions;
  }

  if ($("totalNotes")) {
    $("totalNotes").textContent = appData.notes.length;
  }

  if ($("totalXP")) {
    $("totalXP").textContent = appData.xp;
  }

  if ($("statsFocus")) {
    $("statsFocus").textContent = appData.focusMinutes;
  }

  if ($("statsSessions")) {
    $("statsSessions").textContent = appData.sessions;
  }

  if ($("statsNotes")) {
    $("statsNotes").textContent = appData.notes.length;
  }

  if ($("statsXP")) {
    $("statsXP").textContent = appData.xp;
  }

  const summary =
    `You've completed ${appData.sessions} study sessions. Keep going! ♡`;

  if ($("productivitySummary")) {
    $("productivitySummary").textContent = summary;
  }

  if ($("statsSummary")) {
    $("statsSummary").textContent = summary;
  }

  if ($("buddyStatus")) {
    $("buddyStatus").textContent =
      "Mochi is ready to study with you!";
  }
}

// =========================================
// 4. POMODORO TIMER
// =========================================

let timerSeconds = 25 * 60;
let timerInterval = null;
let timerMode = "focus";
let timerRunning = false;

function getTimerDuration(mode) {
  const values = {
    focus: $("focusDuration")?.value,
    short: $("shortDuration")?.value,
    long: $("longDuration")?.value
  };

  const minutes = Number(values[mode]);

  return Math.max(1, Number.isFinite(minutes) ? minutes : 25) * 60;
}

function displayTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;

  if ($("timerDisplay")) {
    $("timerDisplay").textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
}

function selectTimerMode(mode) {
  if (!["focus", "short", "long"].includes(mode)) return;

  stopTimer();

  timerMode = mode;
  timerSeconds = getTimerDuration(mode);

  document.querySelectorAll("[data-mode]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.mode === mode
    );
  });

  displayTimer();
}

function startTimer() {
  if (timerRunning) return;

  timerRunning = true;

  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      displayTimer();
    } else {
      stopTimer();

      if (timerMode === "focus") {
        const completedMinutes = Math.round(
          getTimerDuration("focus") / 60
        );

        appData.focusMinutes += completedMinutes;
        appData.sessions++;

        addXP(10);

        alert("Focus session completed! Time for a break. ♡");
      } else {
        alert("Break completed! Ready to focus again?");
      }

      saveData();
      updateDashboard();
    }
  }, 1000);
}

$("startTimer")?.addEventListener("click", startTimer);

$("pauseTimer")?.addEventListener("click", stopTimer);

$("resetTimer")?.addEventListener("click", () => {
  stopTimer();
  timerSeconds = getTimerDuration(timerMode);
  displayTimer();
});

document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => {
    selectTimerMode(button.dataset.mode);
  });
});

["focusDuration", "shortDuration", "longDuration"].forEach(id => {
  $(id)?.addEventListener("change", () => {
    if (!timerRunning) {
      timerSeconds = getTimerDuration(timerMode);
      displayTimer();
    }
  });
});

displayTimer();

// =========================================
// 5. NOTES
// =========================================

function renderNotes() {
  const container = $("notesList");

  if (!container) return;

  container.innerHTML = "";

  if (appData.notes.length === 0) {
    container.textContent = "No notes yet. Create your first note! ♡";
    return;
  }

  appData.notes.forEach((note, index) => {
    const card = document.createElement("div");
    card.className = "note-item";

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const category = document.createElement("small");
    category.textContent = note.category;

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      appData.notes.splice(index, 1);
      saveData();
      renderNotes();
      updateDashboard();
    });

    card.append(title, content, category, remove);
    container.appendChild(card);
  });
}

$("noteForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const title = $("noteTitle").value.trim();
  const content = $("noteContent").value.trim();
  const category = $("noteCategory").value;

  if (!title || !content) return;

  appData.notes.push({
    title,
    content,
    category,
    date: new Date().toISOString()
  });

  saveData();
  renderNotes();
  updateDashboard();

  $("noteForm").reset();

  alert("Your note has been saved! ♡");
});

// =========================================
// 6. REMINDERS
// =========================================

function renderReminders() {
  const container = $("reminderList");

  if (!container) return;

  container.innerHTML = "";

  if (appData.reminders.length === 0) {
    container.textContent = "No reminders added yet.";
    return;
  }

  appData.reminders.forEach((reminder, index) => {
    const item = document.createElement("div");
    item.className = "reminder-item";

    const text = document.createElement("span");
    text.textContent = "♡ " + reminder;

    const remove = document.createElement("button");
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
      appData.reminders.splice(index, 1);
      saveData();
      renderReminders();
    });

    item.append(text, remove);
    container.appendChild(item);
  });
}

$("reminderForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const reminder = $("reminderInput").value.trim();

  if (!reminder) return;

  appData.reminders.push(reminder);

  saveData();
  renderReminders();

  $("reminderForm").reset();
});

// =========================================
// 7. MOCHI DIGITAL PET
// =========================================

function updatePet() {
  if ($("petName")) {
    $("petName").textContent = appData.petName;
  }

  if ($("petLevel")) {
    $("petLevel").textContent = appData.level;
  }

  if ($("petMood")) {
    $("petMood").textContent = appData.mood;
  }

  if ($("xpText")) {
    $("xpText").textContent = appData.xp + " XP";
  }

  if ($("xpProgress")) {
    $("xpProgress").style.width =
      (appData.xp % 100) + "%";
  }

  if ($("petCharacter")) {
    $("petCharacter").textContent = "🐱";
  }

  if ($("petNameInput")) {
    $("petNameInput").value = appData.petName;
  }
}

function addXP(amount) {
  appData.xp += amount;

  while (appData.xp >= 100) {
    appData.xp -= 100;
    appData.level++;
    appData.mood = "Yay! I levelled up! 🎉";
  }

  updatePet();
  saveData();
  updateDashboard();
}

$("feedPet")?.addEventListener("click", () => {
  appData.mood = "Yummy! Thank you! ♡";
  addXP(5);
});

$("playPet")?.addEventListener("click", () => {
  appData.mood = "I'm having so much fun! ✨";
  addXP(10);
});

$("petStudy")?.addEventListener("click", () => {
  appData.mood = "Let's study together! 📚";
  addXP(15);
});

updatePet();

// =========================================
// 8. AI ASSISTANT - DEMO MODE
// =========================================

function addChatMessage(message, sender) {
  const container = $("chatMessages");

  if (!container) return;

  const bubble = document.createElement("div");

  bubble.className =
    sender === "user" ? "user-message" : "bot-message";

  bubble.textContent = message;

  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

async function sendChatMessage(message) {
  addChatMessage(message, "user");

  const reply =
    "I'm currently in demo mode. Connect your AI backend to enable real AI conversations! ♡";

  setTimeout(() => {
    addChatMessage(reply, "bot");
  }, 500);
}

$("chatForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const input = $("chatInput");
  const message = input.value.trim();

  if (!message) return;

  input.value = "";
  sendChatMessage(message);
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    if ($("chatInput")) {
      $("chatInput").value = button.textContent;
      $("chatInput").focus();
    }
  });
});

// =========================================
// 9. VOICE ASSISTANT
// =========================================

let recognition = null;

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    if ($("voiceStatus")) {
      $("voiceStatus").textContent = "Listening... 🎙";
    }
  };

  recognition.onresult = event => {
    const result =
      event.results[0][0].transcript;

    if ($("voiceResult")) {
      $("voiceResult").textContent =
        "You said: " + result;
    }

    if ($("voiceStatus")) {
      $("voiceStatus").textContent = "Voice received!";
    }

    if ($("chatInput")) {
      $("chatInput").value = result;
    }

    showPage("assistant");
  };

  recognition.onerror = () => {
    if ($("voiceStatus")) {
      $("voiceStatus").textContent =
        "Couldn't recognise your voice. Try again.";
    }
  };

  recognition.onend = () => {
    if ($("voiceStatus") &&
        $("voiceStatus").textContent === "Listening... 🎙") {
      $("voiceStatus").textContent = "Waiting for your voice...";
    }
  };
}

$("voiceButton")?.addEventListener("click", () => {
  if (!recognition) {
    alert("Voice recognition is not supported in this browser.");
    return;
  }

  try {
    recognition.start();
  } catch (error) {
    console.log("Voice recognition:", error.message);
  }
});

// =========================================
// 10. ESP32 DEVICE CONNECTION
// =========================================

let deviceConnected = false;
let deviceBaseURL = "";

function getDeviceURL() {
  const ip = $("deviceIP")?.value.trim();

  if (!ip) {
    throw new Error("Enter your ESP32 IP address first.");
  }

  if (!/^[a-zA-Z0-9.-]+$/.test(ip)) {
    throw new Error("Enter a valid ESP32 IP address.");
  }

  return `http://${ip}`;
}

function updateDeviceStatus(message, connected) {
  if ($("deviceStatus")) {
    $("deviceStatus").textContent = message;
  }

  if ($("connectionStatus")) {
    $("connectionStatus").innerHTML = connected
      ? "<span style='color:#9be6b0'>●</span> Device connected"
      : "<span>●</span> Device not connected";
  }
}

async function deviceRequest(path) {
  if (!deviceBaseURL) {
    throw new Error("Connect your ESP32 first.");
  }

  const response = await fetch(
    deviceBaseURL + path,
    {
      method: "GET",
      cache: "no-store"
    }
  );

  if (!response.ok) {
    throw new Error("ESP32 returned HTTP " + response.status);
  }

  return response;
}

$("connectDevice")?.addEventListener("click", async () => {
  try {
    deviceBaseURL = getDeviceURL();

    updateDeviceStatus("Connecting to ESP32...", false);

    // This expects your ESP32 firmware to provide /api/status.
    const response = await deviceRequest("/api/status");

    const result = await response.text();

    deviceConnected = true;

    updateDeviceStatus(
      "Connected successfully! " + result,
      true
    );

  } catch (error) {
    deviceConnected = false;

    updateDeviceStatus(
      "Connection failed: " + error.message,
      false
    );
  }
});

$("disconnectDevice")?.addEventListener("click", () => {
  deviceConnected = false;
  deviceBaseURL = "";

  updateDeviceStatus("Device disconnected.", false);
});

async function sendDeviceCommand(path) {
  try {
    await deviceRequest(path);
    updateDeviceStatus("Command sent successfully! ♡", true);
  } catch (error) {
    updateDeviceStatus(error.message, false);
  }
}

$("helloDevice")?.addEventListener("click", () => {
  sendDeviceCommand("/hello");
});

$("studyDevice")?.addEventListener("click", () => {
  sendDeviceCommand("/study");
});

$("petDevice")?.addEventListener("click", () => {
  sendDeviceCommand("/pet");
});

$("clearDevice")?.addEventListener("click", () => {
  sendDeviceCommand("/clear");
});

$("deviceMessageForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const message = $("deviceMessage").value.trim();

  if (!message) return;

  const query = new URLSearchParams({
    text: message
  });

  sendDeviceCommand("/message?" + query.toString());

  $("deviceMessage").value = "";
});

// =========================================
// 11. SETTINGS
// =========================================

if ($("userName")) {
  $("userName").value = appData.userName || "";
}

$("userName")?.addEventListener("change", () => {
  appData.userName = $("userName").value.trim();
  saveData();
});

$("petNameInput")?.addEventListener("change", () => {
  const name = $("petNameInput").value.trim();

  if (!name) return;

  appData.petName = name;
  updatePet();
  saveData();
});

$("exportData")?.addEventListener("click", () => {
  const file = new Blob(
    [JSON.stringify(appData, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "work-buddy-data.json";
  link.click();

  URL.revokeObjectURL(url);
});

$("clearData")?.addEventListener("click", () => {
  const confirmed = confirm(
    "Are you sure you want to clear all Work Buddy data?"
  );

  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);
  location.reload();
});

// =========================================
// 12. INITIALISE APPLICATION
// =========================================

renderNotes();
renderReminders();
updatePet();
updateDashboard();
displayTimer();

showPage("dashboard");

console.log("AI Work Buddy is ready! ♡");
