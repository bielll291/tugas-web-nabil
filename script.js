const STORAGE_KEY = "trackify_data";

let data = {
    profile: {
        username: "",
        avatar: "",
        sleepTarget: 8
    },
    tasks: [],
    notes: [],
    moods: [],
    stuck: [],
    brainDump: ""
};

function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        data = JSON.parse(saved);
    }
}

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );
}

const loginPage = document.getElementById("loginPage");
const app = document.getElementById("app");
const loginBtn = document.getElementById("loginBtn");
const loginName = document.getElementById("loginName");
const heroUsername = document.getElementById("heroUsername");
const sidebarUsername = document.getElementById("sidebarUsername");
const brainDumpInput = document.getElementById("brainDumpInput");


function login() {
    const name = loginName.value.trim();
    if (!name) return;

    data.profile.username = name;
    saveData();
    renderProfile();

    loginPage.classList.add("fade-out");
    setTimeout(() => {
        loginPage.style.display = "none";
        app.classList.remove("hidden");
    }, 300);
}

if (loginBtn) {
    loginBtn.addEventListener("click", login);
}



function renderProfile() {
    if (heroUsername) heroUsername.textContent = data.profile.username;
    if (sidebarUsername) sidebarUsername.textContent = data.profile.username;
}



const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");

navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        navButtons.forEach(x => x.classList.remove("active"));
        btn.classList.add("active");

        pages.forEach(page => page.classList.remove("active-page"));

        const target = document.getElementById(btn.dataset.page);
        if (target) {
            target.classList.add("active-page");
        }
    });
});

function updateClock() {
    const clock = document.getElementById("liveClock");
    const dateText = document.getElementById("todayDate");
    const now = new Date();

    if (clock) clock.textContent = now.toLocaleTimeString();
    if (dateText) dateText.textContent = now.toDateString();
}

function addTask(title) {
    data.tasks.push({
        id: Date.now(),
        title,
        description: "",
        priority: "medium",
        completed: false,
        dueDate: ""
    });

    saveData();
    renderTasks();
    updateAnalytics();
    renderWeeklyProgress();
}

function renderTasks() {
    const dashboardTaskList = document.getElementById("dashboardTaskList");
    const tasksContainer = document.getElementById("tasksContainer");
    const taskFilter = document.getElementById("taskFilter");

    if (!dashboardTaskList || !tasksContainer) return;

    dashboardTaskList.innerHTML = "";
    tasksContainer.innerHTML = "";
    const currentFilter = taskFilter ? taskFilter.value.toLowerCase() : "all";

    data.tasks.forEach(task => {
        const preview = document.createElement("div");
        preview.className = "task-preview";
        preview.textContent = task.title;
        dashboardTaskList.appendChild(preview);
        if (currentFilter === "pending" && task.completed) return; 
        if (currentFilter === "completed" && !task.completed) return; 
        const card = document.createElement("div");
        card.className = "task-item";
        card.innerHTML = `
            <div class="task-top">
                <div>
                    <div class="task-title">${task.title}</div>
                    <div class="task-description">${task.description || "No description"}</div>
                </div>
            </div>
            <div class="task-footer">
                <span class="priority-${task.priority}">${task.priority}</span>
                <div class="task-actions">
                    <button class="complete-btn" onclick="toggleTask(${task.id})">
                        ${task.completed ? "Undo" : "Done"}
                    </button>
                    <button class="edit-btn" onclick="openTaskEditor(${task.id})">
                        Edit
                    </button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">
                        Delete
                    </button>
                </div>
            </div>
        `;
        tasksContainer.appendChild(card);
    });

    updateTaskCounter();
    updateAnalytics();
    renderWeeklyProgress();
}

// ================= TASK COUNTER =================

function updateTaskCounter() {
    const unfinished = data.tasks.filter(task => !task.completed).length;
    const counter = document.getElementById("unfinishedTasksText");
    if (counter) {
        counter.textContent = unfinished + " unfinished tasks";
    }
}

// ================= QUICK ADD TASK (DI PERBAIKI) =================
const quickAddTaskBtn = document.getElementById("quickAddTaskBtn");
const quickTaskInput = document.getElementById("quickTaskInput");

if (quickAddTaskBtn && quickTaskInput) {
    // Jalankan saat tombol klik 'Add'
    quickAddTaskBtn.addEventListener("click", () => {
        const title = quickTaskInput.value.trim();
        if (title) {
            addTask(title);
            quickTaskInput.value = "";
        }
    });

    // Jalankan juga saat tekan tombol 'Enter' pada keyboard
    quickTaskInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            const title = quickTaskInput.value.trim();
            if (title) {
                addTask(title);
                quickTaskInput.value = "";
            }
        }
    });
}

// ================= OPEN TASK MODAL (DI PERBAIKI) =================
const openTaskModalBtn = document.getElementById("openTaskModalBtn");
if (openTaskModalBtn) {
    openTaskModalBtn.addEventListener("click", () => {
        editingTaskId = null; // Setel ke mode buat baru, bukan edit
        document.getElementById("taskTitle").value = "";
        document.getElementById("taskDescription").value = "";
        document.getElementById("taskPriority").value = "medium";
        document.getElementById("taskDueDate").value = "";
        
        document.getElementById("taskModal").classList.remove("hidden");
    });
}

// ================= BRAIN DUMP =================

if (brainDumpInput) {
    brainDumpInput.value = data.brainDump;
    brainDumpInput.addEventListener("input", () => {
        data.brainDump = brainDumpInput.value;
        saveData();
    });
}

// ================= TASK COMPLETE =================

function toggleTask(id) {
    const task = data.tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveData();
    renderTasks();
    updateAnalytics();
    updateCurrentState();
}

// ================= DELETE TASK =================

function deleteTask(id) {
    data.tasks = data.tasks.filter(task => task.id !== id);
    saveData();
    renderTasks();
    updateAnalytics();
    updateCurrentState();
}

// ================= EDIT TASK =================

let editingTaskId = null;

function openTaskEditor(id) {
    const task = data.tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;

    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskDescription").value = task.description;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskDueDate").value = task.dueDate;

    document.getElementById("taskModal").classList.remove("hidden");
}

// ================= SAVE TASK =================

const saveTaskBtn = document.getElementById("saveTaskBtn");

if (saveTaskBtn) {
    saveTaskBtn.addEventListener("click", () => {
        const title = document.getElementById("taskTitle").value.trim();
        const desc = document.getElementById("taskDescription").value;
        const priority = document.getElementById("taskPriority").value;
        const due = document.getElementById("taskDueDate").value;

        if (!title) {
            alert("Task title cannot be empty!");
            return;
        }

        if (editingTaskId) {
            const task = data.tasks.find(t => t.id === editingTaskId);
            if (task) {
                task.title = title;
                task.description = desc;
                task.priority = priority;
                task.dueDate = due;
            }
        } else {
            data.tasks.push({
                id: Date.now(),
                title,
                description: desc,
                priority,
                dueDate: due,
                completed: false
            });
        }

        editingTaskId = null;
        document.getElementById("taskModal").classList.add("hidden");

        saveData();
        renderTasks();
        updateAnalytics();
        updateCurrentState();
    });
}

// ================= NOTES =================

function renderNotes() {
    const grid = document.getElementById("notesGrid");
    if (!grid) return;

    grid.innerHTML = "";

    data.notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";
        card.innerHTML = `
            <h3 class="note-title">${note.title}</h3>
            <div class="note-date">${note.date}</div>
            <div class="note-content">${note.content}</div>
            <div class="note-actions">
                <button onclick="editNote(${note.id})">Edit</button>
                <button onclick="deleteNote(${note.id})">Delete</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

let editingNoteId = null;

function editNote(id) {
    const note = data.notes.find(n => n.id === id);
    if (!note) return;

    editingNoteId = id;

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;
    document.getElementById("noteModal").classList.remove("hidden");
}

function deleteNote(id) {
    data.notes = data.notes.filter(n => n.id !== id);
    saveData();
    renderNotes();
}

const saveNoteBtn = document.getElementById("saveNoteBtn");

if (saveNoteBtn) {
    saveNoteBtn.addEventListener("click", () => {
        const title = document.getElementById("noteTitle").value;
        const content = document.getElementById("noteContent").value;

        if (editingNoteId) {
            const note = data.notes.find(n => n.id === editingNoteId);
            if (note) {
                note.title = title;
                note.content = content;
            }
        } else {
            data.notes.push({
                id: Date.now(),
                title,
                content,
                date: new Date().toLocaleDateString()
            });
        }

        editingNoteId = null;
        document.getElementById("noteModal").classList.add("hidden");

        saveData();
        renderNotes();
    });
}

// ================= OPEN NOTE MODAL =================

const addNoteBtn = document.getElementById("addNoteBtn");

if (addNoteBtn) {
    addNoteBtn.addEventListener("click", () => {
        editingNoteId = null;
        document.getElementById("noteTitle").value = "";
        document.getElementById("noteContent").value = "";
        document.getElementById("noteModal").classList.remove("hidden");
    });
}

// ================= MOOD SYSTEM =================

function renderMoods() {
    const slots = document.querySelectorAll(".mood-slot");

    slots.forEach((slot, index) => {
        const mood = data.moods[index];
        if (mood) {
            slot.innerHTML = `
                <div style="position:relative; width:100%; height:100%;">
                    <img src="${mood.image}" style="width:100%; height:100%; object-fit:cover; border-radius:20px;">
                    <button class="delete-mood-btn" onclick="event.stopPropagation(); deleteMood(${index});">×</button>
                </div>
            `;
        } else {
            slot.innerHTML = "+";
        }
    });
}

// Jalankan pengecekan login di awal penyimpanan data lokal
loadData();
if (data.profile && data.profile.username && data.profile.username.trim() !== "") {
    if (loginPage) loginPage.style.display = "none";
    if (app) app.classList.remove("hidden");
}

function deleteMood(index) {
    data.moods[index] = null;
    saveData();
    renderMoods();
}

let currentMoodSlot = 0;

document.querySelectorAll(".mood-slot").forEach((slot, index) => {
    slot.addEventListener("click", () => {
        currentMoodSlot = index;
        document.getElementById("moodModal").classList.remove("hidden");
    });
});

const saveMoodBtn = document.getElementById("saveMoodBtn");

if (saveMoodBtn) {
    saveMoodBtn.addEventListener("click", () => {
        const name = document.getElementById("moodName").value;
        const desc = document.getElementById("moodDescription").value;
        const file = document.getElementById("moodImage").files[0];

        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            data.moods[currentMoodSlot] = {
                name,
                desc,
                image: e.target.result
            };
            saveData();
            renderMoods();
        };
        reader.readAsDataURL(file);

        document.getElementById("moodModal").classList.add("hidden");
    });
}

// ================= STUCK ON =================

function renderStuck() {
    const list = document.getElementById("stuckList");
    if (!list) return;

    list.innerHTML = "";

    data.stuck.forEach(item => {
        const div = document.createElement("div");
        div.className = "stuck-item";
        div.innerHTML = `
            <span>${item.text}</span>
            <button onclick="deleteStuck(${item.id})">Delete</button>
        `;
        list.appendChild(div);
    });
}

function deleteStuck(id) {
    data.stuck = data.stuck.filter(item => item.id !== id);
    saveData();
    renderStuck();
}

const addStuckBtn = document.getElementById("addStuckBtn");

if (addStuckBtn) {
    addStuckBtn.addEventListener("click", () => {
        document.getElementById("stuckModal").classList.remove("hidden");
    });
}

const saveStuckBtn = document.getElementById("saveStuckBtn");

if (saveStuckBtn) {
    saveStuckBtn.addEventListener("click", () => {
        const value = document.getElementById("stuckInput").value;
        if (!value) return;

        data.stuck.push({
            id: Date.now(),
            text: value
        });

        saveData();
        renderStuck();

        document.getElementById("stuckInput").value = "";
        document.getElementById("stuckModal").classList.add("hidden");
    });
}

// ================= ANALYTICS =================

function updateAnalytics() {
    const total = data.tasks.length;
    const completed = data.tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const set = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    set("totalTasks", total);
    set("completedTasks", completed);
    set("pendingTasks", pending);
    set("completionRate", rate + "%");
    set("weeklyRate", rate + "%");
}

// ================= CURRENT STATE =================

function updateCurrentState() {
    const title = document.getElementById("currentStateTitle");
    const desc = document.getElementById("currentStateDesc");

    if (!title || !desc) return;

    const total = data.tasks.length;
    const completed = data.tasks.filter(task => task.completed).length;

    if (total === 0) {
        title.textContent = "Waiting";
        desc.textContent = "add your first task";
        return;
    }

    const rate = completed / total;

    if (rate < 0.3) {
        title.textContent = "Overwhelmed";
        desc.textContent = "too many unfinished tasks";
    } else if (rate < 0.7) {
        title.textContent = "Surviving";
        desc.textContent = "making progress";
    } else {
        title.textContent = "Locked In";
        desc.textContent = "great work this week";
    }
}

// ================= TASK SEARCH & FILTER =================

const taskSearch = document.getElementById("taskSearch");
if (taskSearch) {
    taskSearch.addEventListener("input", () => {
        const keyword = taskSearch.value.toLowerCase();
        document.querySelectorAll(".task-item").forEach(task => {
            task.style.display = task.innerText.toLowerCase().includes(keyword) ? "block" : "none";
        });
    });
}

const taskFilter = document.getElementById("taskFilter");
if (taskFilter) {
    taskFilter.addEventListener("change", () => {
        renderTasks();
    });
}

// ================= NOTE SEARCH =================

const noteSearch = document.getElementById("noteSearch");
if (noteSearch) {
    noteSearch.addEventListener("input", () => {
        const keyword = noteSearch.value.toLowerCase();
        document.querySelectorAll(".note-card").forEach(note => {
            note.style.display = note.innerText.toLowerCase().includes(keyword) ? "block" : "none";
        });
    });
}

// ================= EXPORT, IMPORT & RESET =================

const exportBtn = document.getElementById("exportBtn");
if (exportBtn) {
    exportBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "trackify-data.json";
        a.click();
    });
}

const importInput = document.getElementById("importInput");
if (importInput) {
    importInput.addEventListener("change", e => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(ev) {
            data = JSON.parse(ev.target.result);
            saveData();
            location.reload();
        };
        reader.readAsText(file);
    });
}

const resetBtn = document.getElementById("resetBtn");
if (resetBtn) {
    resetBtn.addEventListener("click", () => {
        const yes = confirm("reset all data?");
        if (!yes) return;

        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    });
}

// ================= LOGOUT =================

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    });
}

// ================= MODAL CLOSE OUTSIDE =================

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", e => {
        if (e.target === modal) {
            modal.classList.add("hidden");
        }
    });
});

// ================= WEEKLY PROGRESS CHART =================

function renderWeeklyProgress() {
    const chart = document.getElementById("weeklyChart");
    if (!chart) return;

    const total = data.tasks.length;
    const completed = data.tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    chart.innerHTML = `
        <div style="display:flex; gap:15px; margin-bottom:20px;">
            <div style="flex:1; background:#10192b; padding:15px; border-radius:15px; text-align:center;">
                <div>Total</div>
                <h2>${total}</h2>
            </div>
            <div style="flex:1; background:#10192b; padding:15px; border-radius:15px; text-align:center;">
                <div>Done</div>
                <h2>${completed}</h2>
            </div>
            <div style="flex:1; background:#10192b; padding:15px; border-radius:15px; text-align:center;">
                <div>Pending</div>
                <h2>${pending}</h2>
            </div>
        </div>
        <div style="width:100%; height:14px; background:#10192b; border-radius:999px; overflow:hidden;">
            <div style="width:${percent}%; height:100%; background:#4f8cff; transition:0.4s ease;"></div>
        </div>
        <p style="margin-top:15px; text-align:center; opacity:0.8;">
            ${percent}% Completed
        </p>
    `;
}

// ================= INIT APP =================

function initApp() {
    if (!data.tasks) data.tasks = [];
    if (!data.notes) data.notes = [];
    if (!data.moods) data.moods = [];
    if (!data.stuck) data.stuck = [];

    renderProfile();
    renderTasks();
    renderNotes();
    renderMoods();
    renderStuck();
    renderWeeklyProgress();

    updateAnalytics();
    updateCurrentState();
    updateClock();

    setInterval(updateClock, 1000);
}

// Jalankan aplikasi utama
initApp();