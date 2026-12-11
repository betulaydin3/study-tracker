import Chart from "chart.js/auto";

const input = document.querySelector("#task-input");
const button = document.querySelector("#button");
const taskList = document.querySelector("#task-list");
let display = "all";
let seconds = 0;
let timerId = null;
const pauseBtn = document.querySelector("#pause-btn");
const timerDisplay = document.querySelector("#timer-display");
const resetBtn = document.querySelector("#reset-btn");
const finishBtn = document.querySelector("#finish-btn");
const sessionHistory = document.querySelector("#session-history");
const h3 = document.querySelector("#h3");
const paragraph = document.querySelector("#p");
const select = document.querySelector("select");
const sessionDisplay = document.querySelector("#session-display");
const sessionCount = document.querySelector("#session-count");
const totalTime = document.querySelector("#total-time");
const weekTime = document.querySelector("#week-time");
const progressFill = document.querySelector("#progress-fill");
const progressText = document.querySelector("#progress-text");
const goalInput = document.querySelector("#goal-input")
const goalBtn = document.querySelector("#goal-btn")
const goalText = document.querySelector("#goal-text")
const goalFill = document.querySelector("#goal-fill")


h3.hidden = true;
paragraph.hidden = true;

let tasks = loadArray("tasks", task =>
    task !== null &&
    typeof task === "object" &&
    typeof task.title === "string" &&
    typeof task.completed === "boolean" &&
    Number.isFinite(task.id)
);

let sessions = loadArray("sessions", session =>
    session !== null &&
    typeof session === "object" &&
    Number.isFinite(session.duration) &&
    session.duration >= 0 &&
    Number.isFinite(session.timestamp) &&
    typeof session.date === "string"
);

if (sessions.length === 0) {
    h3.hidden = false;
    paragraph.hidden = false;
}

const savedGoal = Number(localStorage.getItem("goal"));

let goalHours = 0;
if (Number.isFinite(savedGoal) && savedGoal > 0) {
    goalHours = savedGoal;
}
const completedBtn = document.querySelector("#completed-btn");

// Read saved data. Return an empty array if the data is invalid.
function loadArray(key, isValid) {
    try {
        const data = JSON.parse(localStorage.getItem(key));

        if (!Array.isArray(data)) {
            return [];
        }

        return data.filter(isValid);
    } catch (error) {
        console.warn(`Could not load ${key}:`, error);
        return [];
    }
}

completedBtn.addEventListener("click", () => {
    display = "completed";
    renderTasks();
});


const activeBtn = document.querySelector("#active-btn");

activeBtn.addEventListener("click", () => {
    display = "active";
    renderTasks();
});


const allTasksBtn = document.querySelector("#all-tasks-btn");

allTasksBtn.addEventListener("click", () => {
    display = "all";
    renderTasks();
});

function renderTasks() {
    taskList.textContent = "";
    let toShow = tasks;

    if (display === "active") {
        toShow = tasks.filter(t => !t.completed);
    } else if (display === "completed") {
        toShow = tasks.filter(t => t.completed);
    }

    allTasksBtn.classList.toggle("selected", display === "all");
    activeBtn.classList.toggle("selected", display === "active");
    completedBtn.classList.toggle("selected", display === "completed");

    if (toShow.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-state";

        if (display === "active") {
            empty.textContent = "You're all caught up! ♡";
        } else if (display === "completed") {
            empty.textContent = "No completed tasks yet.";
        } else {
            empty.textContent = "Add your first little task. ♡";
        }

        taskList.appendChild(empty);
        return;
    }

    toShow.forEach(task => showTask(task));
}

function addTask() {
    const taskName = input.value.trim();
    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }
    const task = {
        title: taskName,
        completed: false,
        id: Date.now()
    };
    tasks.push(task);
    console.log(tasks)
    localStorage.setItem("tasks", JSON.stringify(tasks));
    if (display === "active" || display === "all") {
        renderTasks();
    }
    input.value = "";
    input.focus();
    savedTasks();
    updateTaskProgress();
};

function showTask(task) {
    const list = document.createElement("li");
    const taskTitle = document.createElement("span");
    taskTitle.textContent = task.title;
    list.appendChild(taskTitle);
    taskList.appendChild(list);
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        localStorage.setItem("tasks", JSON.stringify(tasks));
        renderTasks()
        console.log(task)
        updateTaskProgress();
    });
    if (task.completed) {
        list.classList.add("completed");
    }
    list.appendChild(checkbox);
    const deleteButton = document.createElement("button")
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
        list.remove();
        const rest = tasks.filter(t => t !== task);
        tasks = rest;
        console.log(rest);
        localStorage.setItem("tasks", JSON.stringify(tasks));
        savedTasks();
        updateTaskProgress();
        renderTasks();
    });
    list.appendChild(deleteButton);
    console.log(taskList);
}
renderTasks();
savedTasks();

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

const startBtn = document.querySelector("#start-btn");

// Decide which timer buttons can be clicked.
function updateTimerControls() {
    if (timerId !== null) {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        resetBtn.disabled = false;
    } else {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        resetBtn.disabled = seconds === 0;
    }

    finishBtn.disabled = seconds === 0;
}

startBtn.addEventListener("click", () => {
    if (timerId !== null) {
        return;
    }
    timerId = setInterval(() => {
        seconds = seconds + 1;
        timerDisplay.textContent = formatTime(seconds);
        updateTimerControls();
    }, 1000);
    updateTimerControls();
});

pauseBtn.addEventListener("click", () => {
    clearInterval(timerId);
    timerId = null;
    updateTimerControls();
});

function reset() {
    seconds = 0;
    clearInterval(timerId);
    timerId = null;
    timerDisplay.textContent = formatTime(seconds);
    updateTimerControls();
};

resetBtn.addEventListener("click", () => {
    reset();
});

finishBtn.addEventListener("click", () => {
    if (seconds === 0) {
        return
    }
    let taskId;
    if (select.value === "") {
        taskId = null;
    } else {
        taskId = Number(select.value);
    }
    const task = tasks.find(t => t.id === taskId);
    let taskTitle = null;
    if (task) {
        taskTitle = task.title;
    }
    const session = {
        taskId: taskId,
        taskTitle: taskTitle,
        duration: seconds,
        date: new Date().toLocaleString(),
        timestamp: Date.now()
    };
    console.log(seconds);
    sessions.push(session);
    localStorage.setItem("sessions", JSON.stringify(sessions));
    updateChart();
    showSession(session);
    updateStats();
    updateGoalProgress()
    reset();
});

function showSession(session) {
    const list = document.createElement("li");
    list.textContent = session.date + " - " + formatTime(session.duration);
    if (session.taskTitle) {
        list.textContent = list.textContent + " - " + session.taskTitle;
    }
    sessionHistory.prepend(list);
    h3.hidden = true
    paragraph.hidden = true
}
sessions.forEach((session) => {
    showSession(session);
})
updateStats()

function savedTasks() {
    select.textContent = "";
    const geenTaak = document.createElement("option")
    geenTaak.value = ""
    geenTaak.textContent = "No task";
    select.appendChild(geenTaak);
    tasks.forEach((task) => {
        const option = document.createElement("option");
        option.value = task.id;
        option.textContent = task.title;
        select.appendChild(option);
    })
}
function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const rest = totalSeconds % 3600;
    const minutes = Math.floor(rest / 60);
    return `${hours}h ${minutes}m`;

}

function getWeekStart() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    let dayNumber = now.getDay();
    if (dayNumber === 0) {
        dayNumber = 7;
    }
    now.setDate(now.getDate() - (dayNumber - 1));
    return now.getTime();
}

function updateStats() {
    let weekSeconds = getWeekSeconds();
    const totalSeconds = sessions.reduce((total, session) => total + session.duration, 0);
    sessionCount.textContent = sessions.length;
    totalTime.textContent = formatDuration(totalSeconds);
    weekTime.textContent = formatDuration(weekSeconds);
}

function getWeekSeconds() {
    const weekStart = getWeekStart();
    const weekSessions = sessions.filter(session => session.timestamp >= weekStart);
    return weekSessions.reduce((total, session) => total + session.duration, 0);
}

function updateGoalProgress() {
    if (goalHours === 0) {
        goalText.textContent = "Set a goal";
        goalFill.style.width = "0%";
        return
    }
    let goalSeconds = goalHours * 3600;
    const weekSeconds = getWeekSeconds();
    const percent = Math.min(weekSeconds / goalSeconds * 100, 100);
    const rounded = Math.floor(percent);

    goalFill.style.width = rounded + "%";

    if (weekSeconds >= goalSeconds) {
        goalText.textContent = "Goal reached! ♡"
    } else {
        goalText.textContent = `${rounded}% of your weekly goal`;
    }

}

button.addEventListener("click", addTask);

function getDayIndex(timestamp) {
    let day = new Date(timestamp).getDay()
    if (day === 0) {
        day = 7;
    }
    return day - 1;
}

function getMinutesPerDay(sessions) {
    const weekStart = getWeekStart();
    const weekSessions = sessions.filter(session => session.timestamp >= weekStart);
    const result = [0, 0, 0, 0, 0, 0, 0];
    weekSessions.forEach(session => {
        const index = getDayIndex(session.timestamp);
        result[index] = result[index] + session.duration;
    });
    return result.map(seconds => Math.floor(seconds / 60));
}

const canvas = document.querySelector("#week-chart");

const weekChart = new Chart(canvas, {
    type: "bar",
    data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
            {
                label: "Minutes",
                data: getMinutesPerDay(sessions),
                backgroundColor: "#a8b99a",
                borderRadius: 6,
                borderSkipped: false,
                maxBarThickness: 36,
            },
        ],
    },
},
);

function updateChart() {
    weekChart.data.datasets[0].data = getMinutesPerDay(sessions);
    weekChart.update();
}

function updateTaskProgress() {
    let totaal = tasks.length;
    let done = tasks.filter(task => task.completed === true);
    let percent = 0;
    if (tasks.length > 0) {
        percent = done.length / totaal * 100;
    }
    let rounded = Math.round(percent);
    progressFill.style.width = rounded + "%";
    progressText.textContent = `${done.length} of ${tasks.length} tasks completed`;
}

goalBtn.addEventListener("click", () => {
    const hours = Number(goalInput.value);

    if (!Number.isFinite(hours) || hours <= 0) {
        goalInput.setCustomValidity(
            "Please enter a goal greater than 0 hours."
        );
        goalInput.reportValidity();
        return;
    }

    goalInput.setCustomValidity("");
    localStorage.setItem("goal", hours);
    goalHours = hours;
    goalInput.value = "";
    updateGoalProgress();
});

goalInput.addEventListener("input", () => {
    goalInput.setCustomValidity("");
});

updateTaskProgress();
updateGoalProgress();
updateTimerControls();
