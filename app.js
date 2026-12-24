/*
  SECURE TO-DO LIST APPLICATION
  Supabase Authentication and Database
*/

const SUPABASE_URL = "https://qavscjxphfsmzngehtxy.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Pns4_fVr4_4RoIH_gH01vw_bmqORXtu";

const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const $ = (id) => document.getElementById(id);

let supabaseClient = null;
let currentUser = null;
let tasks = [];
let authMode = "login";

// MESSAGE FUNCTIONS

function message(id, text, success = false) {
  const el = $(id);
  if (!el) return;

  el.textContent = text;
  el.classList.toggle("success", success);
}

function notify(text) {
  const el = $("toast");
  if (!el) return;

  el.textContent = text;
  el.classList.add("show");

  setTimeout(() => el.classList.remove("show"), 2600);
}

// DATE FUNCTION

function dateIsOverdue(task) {
  return (
    !!task.due_date &&
    task.due_date < new Date().toISOString().slice(0, 10) &&
    !task.completed
  );
}

// SHOW AND HIDE APPLICATION

function showApp(signedIn) {
  $("authPanel").classList.toggle("hidden", signedIn);
  $("appPanel").classList.toggle("hidden", !signedIn);
  $("logoutBtn").classList.toggle("hidden", !signedIn);
}

// LOGIN AND SIGNUP MODE

function setAuthMode(mode) {
  authMode = mode;

  $("loginTab").classList.toggle("active", mode === "login");
  $("signupTab").classList.toggle("active", mode === "signup");

  $("authTitle").textContent =
    mode === "login" ? "Welcome back" : "Create your account";

  $("authSubmit").textContent =
    mode === "login" ? "Log in" : "Create account";

  $("password").autocomplete =
    mode === "login" ? "current-password" : "new-password";

  message("authMessage", "");
}

// DASHBOARD STATISTICS

function renderStats() {
  $("totalCount").textContent = tasks.length;

  $("pendingCount").textContent =
    tasks.filter(t => !t.completed).length;

  $("completedCount").textContent =
    tasks.filter(t => t.completed).length;

  $("overdueCount").textContent =
    tasks.filter(dateIsOverdue).length;
}

// DISPLAY TASKS

function renderTasks() {
  renderStats();

  const filter = $("filterTasks").value;
  const searchTerm = $("searchTasks").value.trim().toLowerCase();

  const filtered = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm);

    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && !task.completed) ||
      (filter === "completed" && task.completed) ||
      (filter === "overdue" && dateIsOverdue(task));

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

  filtered.sort((a, b) =>
    Number(a.completed) - Number(b.completed) ||
    ({ high: 0, medium: 1, low: 2 }[a.priority] -
     { high: 0, medium: 1, low: 2 }[b.priority]) ||
    (a.due_date || "9999").localeCompare(b.due_date || "9999")
  );

  for (const task of filtered) {
    const card = document.createElement("article");
    card.className = "task-card";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "task-check";
    check.checked = task.completed;
    check.setAttribute("aria-label", "Mark task complete");

    check.addEventListener("change", () =>
      updateTask(task.id, { completed: check.checked })
    );

    const content = document.createElement("div");

    const title = document.createElement("div");
    title.className =
      "task-title" + (task.completed ? " done" : "");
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

      if (dateIsOverdue(task)) {
        due.className = "overdue-text";
      }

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

// LOAD TASKS FROM SUPABASE

async function loadTasks() {
  if (!supabaseClient || !currentUser) return;

  message("taskMessage", "Loading your tasks...");

  try {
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

    message(
      "taskMessage",
      tasks.length + " task(s) loaded.",
      true
    );

  } catch (error) {
    message("taskMessage", "Unexpected loading error: " + error.message);
    console.error(error);
  }
}

// ADD TASK

async function addTask(event) {
  event.preventDefault();

  if (!currentUser) {
    message("taskMessage", "Please log in first.");
    return;
  }

  const title = $("taskTitle").value.trim();

  if (!title) {
    message("taskMessage", "Please enter a task.");
    return;
  }

  try {
    const { error } = await supabaseClient
      .from("tasks")
      .insert({
        user_id: currentUser.id,
        title,
        due_date: $("taskDue").value || null,
        priority: $("taskPriority").value,
        completed: false
      });

    if (error) {
      message("taskMessage", "Could not add task: " + error.message);
      return;
    }

    $("taskForm").reset();
    $("taskPriority").value = "medium";

    await loadTasks();

    notify("Task added successfully.");

  } catch (error) {
    message("taskMessage", "Unexpected error: " + error.message);
  }
}

// UPDATE TASK

async function updateTask(id, changes) {
  if (!currentUser) return;

  const { error } = await supabaseClient
    .from("tasks")
    .update(changes)
    .eq("id", id)
    .eq("user_id", currentUser.id);

  if (error) {
    notify("Could not update task: " + error.message);
    await loadTasks();
    return;
  }

  await loadTasks();
  notify("Task updated.");
}

// DELETE ONE TASK

async function deleteTask(id) {
  if (!currentUser) return;

  if (!confirm("Delete this task permanently?")) return;

  const { error } = await supabaseClient
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", currentUser.id);

  if (error) {
    notify("Could not delete task: " + error.message);
    return;
  }

  await loadTasks();
  notify("Task deleted.");
}

// CLEAR COMPLETED TASKS

async function clearCompletedTasks() {
  if (!currentUser) return;

  const completedCount =
    tasks.filter(t => t.completed).length;

  if (completedCount === 0) {
    notify("There are no completed tasks to clear.");
    return;
  }

  if (!confirm(
    `Delete all ${completedCount} completed tasks? This cannot be undone.`
  )) {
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

// OPEN EDIT WINDOW

function openEdit(task) {
  $("editId").value = task.id;
  $("editTitle").value = task.title;
  $("editDue").value = task.due_date || "";
  $("editPriority").value = task.priority;

  $("editDialog").showModal();
}

// SAVE EDITED TASK

async function saveEdit(event) {
  event.preventDefault();

  if (!currentUser) return;

  const id = $("editId").value;
  const title = $("editTitle").value.trim();

  if (!title) return;

  const { error } = await supabaseClient
    .from("tasks")
    .update({
      title,
      due_date: $("editDue").value || null,
      priority: $("editPriority").value
    })
    .eq("id", id)
    .eq("user_id", currentUser.id);

  if (error) {
    notify("Could not save changes: " + error.message);
    return;
  }

  $("editDialog").close();

  await loadTasks();

  notify("Changes saved.");
}

// LOGIN AND REGISTRATION

async function handleAuth(event) {
  event.preventDefault();

  message("authMessage", "");

  if (!configured) {
    message("authMessage", "Check your Supabase configuration.");
    return;
  }

  const email = $("email").value.trim();
  const password = $("password").value;

  if (!email || !password) {
    message("authMessage", "Enter your email and password.");
    return;
  }

  const submitButton = $("authSubmit");
  submitButton.disabled = true;

  try {
    let result;

    if (authMode === "signup") {
      result = await supabaseClient.auth.signUp({
        email,
        password
      });
    } else {
      result = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
    }

    if (result.error) {
      message("authMessage", result.error.message);
      return;
    }

    if (authMode === "signup" && !result.data.session) {
      message(
        "authMessage",
        "Account created. Check your email to confirm it, then log in.",
        true
      );
      return;
    }

    currentUser = result.data.user;

    if (currentUser) {
      $("userLabel").textContent = currentUser.email;
      showApp(true);
      await loadTasks();
      message("authMessage", "Signed in successfully.", true);
    }

  } catch (error) {
    message("authMessage", "Authentication error: " + error.message);
    console.error(error);

  } finally {
    submitButton.disabled = false;
  }
}

// LOG OUT

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    notify(error.message);
    return;
  }

  currentUser = null;
  tasks = [];

  renderTasks();
  showApp(false);

  notify("You have logged out.");
}

// START APPLICATION

async function start() {
  $("loginTab").addEventListener("click", () =>
    setAuthMode("login")
  );

  $("signupTab").addEventListener("click", () =>
    setAuthMode("signup")
  );

  $("authForm").addEventListener("submit", handleAuth);

  $("taskForm").addEventListener("submit", addTask);

  $("filterTasks").addEventListener("change", renderTasks);

  $("searchTasks").addEventListener("input", renderTasks);

  $("clearCompletedBtn").addEventListener(
    "click",
    clearCompletedTasks
  );

  $("logoutBtn").addEventListener("click", signOut);

  $("editForm").addEventListener("submit", saveEdit);

  if (!configured || !window.supabase) {
    $("setupNotice").classList.remove("hidden");
    showApp(false);
    return;
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) throw error;

    currentUser = data.session?.user || null;

    showApp(!!currentUser);

    if (currentUser) {
      $("userLabel").textContent = currentUser.email;
      await loadTasks();
    }

  } catch (error) {
    console.error("Session error:", error);
    message("authMessage", "Could not restore session: " + error.message);
    showApp(false);
  }

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;

    showApp(!!currentUser);

    if (currentUser) {
      $("userLabel").textContent = currentUser.email;

      setTimeout(() => {
        if (currentUser && session?.user?.id === currentUser.id) {
          loadTasks();
        }
      }, 0);

    } else {
      tasks = [];
      renderTasks();
    }
  });
}

document.addEventListener("DOMContentLoaded", start);
