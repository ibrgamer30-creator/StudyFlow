const API_URL = "/api/tasks";

const taskList = document.getElementById("taskList");
const taskDialog = document.getElementById("taskDialog");
const taskForm = document.getElementById("taskForm");
const messageBox = document.getElementById("message");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeDialogBtn = document.getElementById("closeDialog");
const cancelDialogBtn = document.getElementById("cancelDialog");
const saveTaskBtn = document.getElementById("saveTaskBtn");

const searchInput = document.getElementById("searchInput");

let tasks = [];
let currentFilter = "all";
let editingTaskId = null;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `Request failed: ${response.status}`;

    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch {
      // Keep the default error message.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function showMessage(message, type = "success") {
  messageBox.textContent = message;
  messageBox.className = `message ${type}`;

  setTimeout(() => {
    messageBox.textContent = "";
    messageBox.className = "message";
  }, 4000);
}

function getTaskId(task) {
  return task.id;
}

function updateStatistics() {
  const completed = tasks.filter((task) => task.status === "completed").length;

  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent =
    tasks.length - completed;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function renderTasks() {
  taskList.replaceChildren();

  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      (task.description || "").toLowerCase().includes(searchTerm);

    const matchesFilter =
      currentFilter === "all" || task.status === currentFilter;

    return matchesSearch && matchesFilter;
  });

  updateStatistics();

  if (filteredTasks.length === 0) {
    taskList.appendChild(
      createElement(
        "div",
        "empty-state",
        "No tasks found. Create your first task!",
      ),
    );
    return;
  }

  filteredTasks.forEach((task) => {
    const card = createElement("article", "task-card");
    const info = createElement("div", "task-info");

    const title = createElement("h3", "", task.title);
    const description = createElement(
      "p",
      "",
      task.description || "No description provided.",
    );

    const meta = createElement("div", "task-meta");

    const priority = createElement(
      "span",
      `tag ${task.priority}`,
      `${task.priority} priority`,
    );

    const status = createElement("span", `tag ${task.status}`, task.status);

    meta.append(priority, status);

    if (task.dueDate) {
      meta.append(createElement("span", "tag", `Due: ${task.dueDate}`));
    }

    info.append(title, description, meta);

    const actions = createElement("div", "task-actions");

    const editButton = createElement("button", "action-button", "Edit");

    editButton.type = "button";
    editButton.addEventListener("click", () => openEditDialog(task));

    const statusButton = createElement(
      "button",
      "action-button",
      task.status === "completed" ? "Reopen" : "Complete",
    );

    statusButton.type = "button";
    statusButton.addEventListener("click", () => toggleTask(task));

    const deleteButton = createElement(
      "button",
      "action-button delete",
      "Delete",
    );

    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => deleteTask(task));

    actions.append(editButton, statusButton, deleteButton);
    card.append(info, actions);
    taskList.appendChild(card);
  });
}

async function loadTasks() {
  taskList.innerHTML = '<div class="loading">Loading tasks...</div>';

  try {
    const data = await apiRequest(API_URL);

    tasks = Array.isArray(data)
      ? data
      : Array.isArray(data.tasks)
        ? data.tasks
        : [];

    renderTasks();
  } catch (error) {
    taskList.replaceChildren(
      createElement("div", "empty-state", "Could not load tasks."),
    );

    showMessage(error.message, "error");
  }
}

function openCreateDialog() {
  editingTaskId = null;
  taskForm.reset();

  document.getElementById("dialogTitle").textContent = "Create New Task";
  saveTaskBtn.textContent = "Save Task";

  taskDialog.showModal();
}

function openEditDialog(task) {
  editingTaskId = getTaskId(task);

  document.getElementById("dialogTitle").textContent = "Edit Task";
  saveTaskBtn.textContent = "Update Task";

  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDescription").value = task.description || "";
  document.getElementById("taskPriority").value = task.priority || "medium";
  document.getElementById("taskDueDate").value = task.dueDate || "";

  taskDialog.showModal();
}

async function saveTask(event) {
  event.preventDefault();

  const formData = new FormData(taskForm);

  const taskData = {
    title: formData.get("title").trim(),
    description: formData.get("description").trim(),
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate"),
    status: "pending",
  };

  if (!taskData.title) {
    showMessage("Task title is required.", "error");
    return;
  }

  saveTaskBtn.disabled = true;

  try {
    if (editingTaskId !== null) {
      const existingTask = tasks.find(
        (task) => getTaskId(task) === editingTaskId,
      );

      taskData.status = existingTask?.status || "pending";

      await apiRequest(`${API_URL}/${editingTaskId}`, {
        method: "PUT",
        body: JSON.stringify(taskData),
      });

      showMessage("Task updated successfully!");
    } else {
      await apiRequest(API_URL, {
        method: "POST",
        body: JSON.stringify(taskData),
      });

      showMessage("Task created successfully!");
    }

    taskDialog.close();
    taskForm.reset();
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  } finally {
    saveTaskBtn.disabled = false;
  }
}

async function toggleTask(task) {
  const updatedTask = {
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    dueDate: task.dueDate || "",
    status: task.status === "completed" ? "pending" : "completed",
  };

  try {
    await apiRequest(`${API_URL}/${getTaskId(task)}`, {
      method: "PUT",
      body: JSON.stringify(updatedTask),
    });

    showMessage("Task status updated!");
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function deleteTask(task) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${task.title}"?`,
  );

  if (!confirmed) return;

  try {
    await apiRequest(`${API_URL}/${getTaskId(task)}`, {
      method: "DELETE",
    });

    showMessage("Task deleted successfully!");
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

addTaskBtn.addEventListener("click", openCreateDialog);

closeDialogBtn.addEventListener("click", () => taskDialog.close());
cancelDialogBtn.addEventListener("click", () => taskDialog.close());

taskForm.addEventListener("submit", saveTask);

searchInput.addEventListener("input", renderTasks);

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".nav-item.active")?.classList.remove("active");

    button.classList.add("active");
    currentFilter = button.dataset.filter;

    renderTasks();
  });
});

loadTasks();
