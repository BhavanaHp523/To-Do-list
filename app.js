const sessionKey = "simpleTodoSession";
const tasksKey = "simpleTodoTasks";

const loginView = document.querySelector("#loginView");
const tasksView = document.querySelector("#tasksView");
const loginForm = document.querySelector("#loginForm");
const loginName = document.querySelector("#loginName");
const loginPassword = document.querySelector("#loginPassword");
const userName = document.querySelector("#userName");
const logoutButton = document.querySelector("#logoutButton");
const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskDescription = document.querySelector("#taskDescription");
const saveTaskButton = document.querySelector("#saveTaskButton");
const pendingTasks = document.querySelector("#pendingTasks");
const completedTasks = document.querySelector("#completedTasks");
const pendingCount = document.querySelector("#pendingCount");
const completedCount = document.querySelector("#completedCount");
const totalCount = document.querySelector("#totalCount");
const taskTemplate = document.querySelector("#taskTemplate");

let currentUser = null;
let editingTaskId = null;

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeUser(value) {
  return value.trim().toLowerCase();
}

function getUserTasks() {
  const allTasks = readJson(tasksKey, {});
  return allTasks[currentUser] ?? [];
}

function saveUserTasks(tasks) {
  const allTasks = readJson(tasksKey, {});
  allTasks[currentUser] = tasks;
  writeJson(tasksKey, allTasks);
}

function showLogin() {
  currentUser = null;
  editingTaskId = null;
  localStorage.removeItem(sessionKey);
  loginView.classList.remove("is-hidden");
  tasksView.classList.add("is-hidden");
  loginForm.reset();
}

function showTasks(user) {
  currentUser = user;
  localStorage.setItem(sessionKey, user);
  userName.textContent = user;
  loginView.classList.add("is-hidden");
  tasksView.classList.remove("is-hidden");
  renderTasks();
}

function emptyMessage(text) {
  const message = document.createElement("p");
  message.className = "empty-state";
  message.textContent = text;
  return message;
}

function renderTask(task) {
  const node = taskTemplate.content.firstElementChild.cloneNode(true);
  const title = node.querySelector("h3");
  const description = node.querySelector("p");
  const statusButton = node.querySelector(".status-button");
  const editButton = node.querySelector(".edit-button");
  const deleteButton = node.querySelector(".delete-button");

  title.textContent = task.title;
  description.textContent = task.description || "No description added.";
  statusButton.textContent = task.completed ? "Mark pending" : "Complete";

  statusButton.addEventListener("click", () => toggleTaskStatus(task.id));
  editButton.addEventListener("click", () => startEditingTask(task.id));
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  return node;
}

function renderTasks() {
  const tasks = getUserTasks();
  const pending = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);

  pendingTasks.replaceChildren(...pending.map(renderTask));
  completedTasks.replaceChildren(...completed.map(renderTask));

  if (pending.length === 0) {
    pendingTasks.append(emptyMessage("No pending tasks."));
  }

  if (completed.length === 0) {
    completedTasks.append(emptyMessage("No completed tasks yet."));
  }

  pendingCount.textContent = pending.length;
  completedCount.textContent = completed.length;
  totalCount.textContent = tasks.length;
}

function resetTaskForm() {
  editingTaskId = null;
  saveTaskButton.textContent = "Add task";
  taskForm.reset();
  taskTitle.focus();
}

function addOrUpdateTask(event) {
  event.preventDefault();

  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();

  if (!title) {
    taskTitle.focus();
    return;
  }

  const tasks = getUserTasks();

  if (editingTaskId) {
    const updatedTasks = tasks.map((task) =>
      task.id === editingTaskId ? { ...task, title, description } : task
    );
    saveUserTasks(updatedTasks);
  } else {
    tasks.unshift({
      id: crypto.randomUUID(),
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    saveUserTasks(tasks);
  }

  resetTaskForm();
  renderTasks();
}

function startEditingTask(taskId) {
  const task = getUserTasks().find((item) => item.id === taskId);
  if (!task) return;

  editingTaskId = taskId;
  taskTitle.value = task.title;
  taskDescription.value = task.description;
  saveTaskButton.textContent = "Save changes";
  taskTitle.focus();
}

function toggleTaskStatus(taskId) {
  const tasks = getUserTasks().map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );
  saveUserTasks(tasks);
  renderTasks();
}

function deleteTask(taskId) {
  const tasks = getUserTasks().filter((task) => task.id !== taskId);
  saveUserTasks(tasks);

  if (editingTaskId === taskId) {
    resetTaskForm();
  }

  renderTasks();
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = normalizeUser(loginName.value);

  if (!name || loginPassword.value.length < 4) {
    return;
  }

  showTasks(name);
});

logoutButton.addEventListener("click", showLogin);
taskForm.addEventListener("submit", addOrUpdateTask);

const savedSession = localStorage.getItem(sessionKey);
if (savedSession) {
  showTasks(savedSession);
}
