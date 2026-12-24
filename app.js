/*
  SETUP: Replace the two placeholder values below with your Supabase project
  URL and public anon key. Never put a service_role key in browser code.
*/
const SUPABASE_URL = "https://qavscjxphfsmzngehtxy.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_Pns4_fVr4_4RoIH_gH01vw_bmqORXtu";

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const $ = (id) => document.getElementById(id);
let supabaseClient = null;
let currentUser = null;
let tasks = [];
let authMode = "login";

function message(id, text, success = false) {
  const el = $(id); el.textContent = text; el.classList.toggle("success", success);
}
function notify(text) {
  const el = $("toast"); el.textContent = text; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function dateIsOverdue(task) {
  return !!task.due_date && task.due_date < new Date().toISOString().slice(0,10) && !task.completed;
}
function showApp(signedIn) {
  $("authPanel").classList.toggle("hidden", signedIn);
  $("appPanel").classList.toggle("hidden", !signedIn);
  $("logoutBtn").classList.toggle("hidden", !signedIn);
}
function setAuthMode(mode) {
  authMode = mode;
  $("loginTab").classList.toggle("active", mode === "login");
  $("signupTab").classList.toggle("active", mode === "signup");
  $("authTitle").textContent = mode === "login" ? "Welcome back" : "Create your account";
  $("authSubmit").textContent = mode === "login" ? "Log in" : "Create account";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  message("authMessage", "");
}
function renderTasks() {
  renderStats();

  const filter = $("filterTasks").value;
  const searchTerm = $("searchTasks").value.trim().toLowerCase();

  const filtered = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm);

    const matchesFilter = filter === "all" ||
      (filter === "pending" && !t.completed) ||
      (filter === "completed" && t.completed) ||
      (filter === "overdue" && dateIsOverdue(t));

    return matchesSearch && matchesFilter;
  });

  const list = $("taskList");
  list.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No tasks in this view. Add a task to get started.";
    list.appendChild(empty);
    return;
  }

  filtered.sort((a,b) => Number(a.completed)-Number(b.completed) ||
    ({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority]) ||
    (a.due_date || "9999").localeCompare(b.due_date || "9999"));

  for (const task of filtered) {
    const card = document.createElement("article");
    card.className = "task-card";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "task-check";
    check.checked = task.completed;
    check.setAttribute("aria-label", "Mark task complete");
    check.addEventListener("change", () => updateTask(task.id, {completed: check.checked}));

    const content = document.createElement("div");
    const title = document.createElement("div");
    title.className = "task-title" + (task.completed ? " done" : "");
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = "badge " + task.priority;
    priority.textContent = task.priority + " priority";
    meta.appendChild(priority);

    if (task.due_date) {
      const due = document.createElement("span");
      due.textContent = "Due: " + task.due_date;
      if (dateIsOverdue(task)) due.className = "overdue-text";
      meta.appendChild(due);
    }

    if (task.completed) {
      const done = document.createElement("span");
      done.textContent = "Completed";
      meta.appendChild(done);
    }

    content.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "actions";

    const edit = document.createElement("button");
    edit.className = "small-btn";
    edit.type = "button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => openEdit(task));

    const del = document.createElement("button");
    del.className = "small-btn delete-btn";
    del.type = "button";
    del.textContent = "Delete";
    del.addEventListener("click", () => deleteTask(task.id));

    actions.append(edit, del);
    card.append(check, content, actions);
    list.appendChild(card);
  }
}
async function loadTasks() {
message("taskMessage", "Loading your tasks...");

const { data, error } = await supabaseClient
.from("tasks")
.select("*")
.eq("user_id", currentUser.id)
.order("created_at", { ascending: false });

if (error) {
message("taskMessage", "Loading failed: " + error.message);
console.error("Task loading error:", error);
return;
}

tasks = data || [];
renderTasks();

message("taskMessage", tasks.length + " task(s) loaded.", true);
}
}
async function addTask(event) {
  event.preventDefault();
  const title = $("taskTitle").value.trim();
  if (!title) { message("taskMessage", "Please enter a task."); return; }
  const {error} = await supabaseClient.from("tasks").insert({
    user_id: currentUser.id, title, due_date: $("taskDue").value || null,
    priority: $("taskPriority").value, completed: false
  });
  if (error) { message("taskMessage", error.message); return; }
  $("taskForm").reset(); $("taskPriority").value = "medium";
  message("taskMessage", "Task added successfully.", true); await loadTasks();
}
async function updateTask(id, changes) {
  const {error} = await supabaseClient.from("tasks").update(changes).eq("id", id);
  if (error) { notify("Could not update task: " + error.message); await loadTasks(); return; }
  await loadTasks(); notify("Task updated.");
}
async function deleteTask(id) {
  if (!confirm("Delete this task permanently?")) return;
  const {error} = await supabaseClient.from("tasks").delete().eq("id", id);
  if (error) { notify("Could not delete task: " + error.message); return; }
  await loadTasks(); notify("Task deleted.");
}async function clearCompletedTasks() {
  const completedCount = tasks.filter(t => t.completed).length;

  if (completedCount === 0) {
    notify("There are no completed tasks to clear.");
    return;
  }

  if (!confirm(`Delete all ${completedCount} completed tasks? This cannot be undone.`)) {
    return;
  }

  const { error } = await supabaseClient
    .from("tasks")
    .delete()
    .eq("user_id", currentUser.id)
    .eq("completed", true);

  if (error) {
    notify("Could not clear completed tasks: " + error.message);
    return;
  }

  await loadTasks();
  notify("Completed tasks cleared successfully.");
}
function openEdit(task) {
  $("editId").value = task.id; $("editTitle").value = task.title;
  $("editDue").value = task.due_date || ""; $("editPriority").value = task.priority;
  $("editDialog").showModal();
}
async function saveEdit(event) {
  event.preventDefault();
  const id = $("editId").value, title = $("editTitle").value.trim();
  if (!title) return;
  const {error} = await supabaseClient.from("tasks").update({
    title, due_date: $("editDue").value || null, priority: $("editPriority").value
  }).eq("id", id);
  if (error) { notify("Could not save changes: " + error.message); return; }
  $("editDialog").close(); await loadTasks(); notify("Changes saved.");
}
async function handleAuth(event) {
  event.preventDefault(); message("authMessage", "");
  if (!configured) { message("authMessage", "Add your Supabase URL and anon key in app.js first."); return; }
  const email = $("email").value.trim(), password = $("password").value;
  const result = authMode === "signup"
    ? await supabaseClient.auth.signUp({email, password})
    : await supabaseClient.auth.signInWithPassword({email, password});
  if (result.error) { message("authMessage", result.error.message); return; }
  if (authMode === "signup" && !result.data.session) {
    message("authMessage", "Account created. Check your email to confirm it, then log in.", true); return;
  }
  message("authMessage", "Signed in successfully.", true);
}
async function signOut() {
  const {error} = await supabaseClient.auth.signOut();
  if (error) { notify(error.message); return; }
  currentUser = null; tasks = []; showApp(false); notify("You have logged out.");
}
async function start() {
  $("loginTab").addEventListener("click", () => setAuthMode("login"));
  $("signupTab").addEventListener("click", () => setAuthMode("signup"));
  $("authForm").addEventListener("submit", handleAuth);
  $("taskForm").addEventListener("submit", addTask);
  $("filterTasks").addEventListener("change", renderTasks);
  $("logoutBtn").addEventListener("click", signOut);
$("searchTasks").addEventListener("input", renderTasks);
$("clearCompletedBtn").addEventListener("click", clearCompletedTasks);
  $("editForm").addEventListener("submit", saveEdit);
  if (!configured || !window.supabase) {
    $("setupNotice").classList.remove("hidden"); showApp(false); return;
  }
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const {data} = await supabaseClient.auth.getSession();
  currentUser = data.session?.user || null;
  showApp(!!currentUser);
  if (currentUser) { $("userLabel").textContent = currentUser.email; await loadTasks(); }
  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null; showApp(!!currentUser);
    if (currentUser) { $("userLabel").textContent = currentUser.email; await loadTasks(); }
    else { tasks = []; renderTasks(); }
  });
}
document.addEventListener("DOMContentLoaded", start);
