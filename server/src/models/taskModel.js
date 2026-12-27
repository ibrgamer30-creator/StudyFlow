let nextId = 4;

const tasks = [
  { id: 1, title: "Draft architecture notes", status: "todo" },
  { id: 2, title: "Review API endpoints", status: "in_progress" },
  { id: 3, title: "Prepare demo checklist", status: "done" },
];

export function findAll({ search, limit } = {}) {
  let result = [...tasks];

  if (typeof search === "string" && search.trim() !== "") {
    const q = search.trim().toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(q));
  }

  if (limit !== undefined) {
    const parsedLimit = Number(limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 0) {
      return { invalidLimit: true, items: [] };
    }
    result = result.slice(0, parsedLimit);
  }

  return { invalidLimit: false, items: result };
}

export function findById(id) {
  return tasks.find((t) => t.id === id) ?? null;
}

export function createTask({ title, status = "todo" }) {
  const newTask = {
    id: nextId++,
    title: title.trim(),
    status,
  };
  tasks.push(newTask);
  return newTask;
}

export function replaceTask(id, { title, status }) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  tasks[index] = {
    id,
    title: title.trim(),
    status,
  };
  return tasks[index];
}

export function updateTask(id, patch) {
  const task = findById(id);
  if (!task) return null;

  if (patch.title !== undefined) {
    task.title = patch.title.trim();
  }
  if (patch.status !== undefined) {
    task.status = patch.status;
  }
  return task;
}

export function deleteTask(id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasks.splice(index, 1);
  return true;
}
