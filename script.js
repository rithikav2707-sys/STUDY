const STORAGE_KEY = 'smart-study-planner-tasks';
const taskForm = document.querySelector('#taskForm');
const taskInput = document.querySelector('#taskInput');
const subjectInput = document.querySelector('#subjectInput');
const taskList = document.querySelector('#taskList');
const emptyState = document.querySelector('#emptyState');

let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(savedTasks)
      ? savedTasks.filter((task) =>
        task &&
        typeof task.id === 'string' &&
        typeof task.name === 'string' &&
        typeof task.subject === 'string' &&
        typeof task.done === 'boolean'
      )
      : [];
  } catch (error) {
    console.error('Could not load saved study tasks:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save study tasks:', error);
  }
}

function updateDate() {
  const today = new Date();
  document.querySelector('#dayName').textContent =
    new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(today);
  document.querySelector('#dateText').textContent =
    new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(today);
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.done ? ' is-done' : ''}`;

    const checkButton = document.createElement('button');
    checkButton.className = 'task-check';
    checkButton.type = 'button';
    checkButton.setAttribute('aria-label', `${task.done ? 'Mark incomplete' : 'Mark complete'}: ${task.name}`);
    checkButton.setAttribute('aria-pressed', String(task.done));
    checkButton.addEventListener('click', () => toggleTask(task.id));

    const copy = document.createElement('div');
    copy.className = 'task-copy';

    const name = document.createElement('span');
    name.className = 'task-name';
    name.textContent = task.name;
    copy.append(name);

    if (task.subject) {
      const subject = document.createElement('span');
      subject.className = 'task-subject';
      subject.textContent = task.subject;
      copy.append(subject);
    }

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-task';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Remove';
    deleteButton.setAttribute('aria-label', `Remove ${task.name}`);
    deleteButton.addEventListener('click', () => removeTask(task.id));

    item.append(checkButton, copy, deleteButton);
    taskList.append(item);
  });

  const completedCount = tasks.filter((task) => task.done).length;
  const totalCount = tasks.length;
  document.querySelector('#progressCount').textContent = completedCount;
  document.querySelector('#totalCount').textContent = totalCount;
  document.querySelector('#taskTotal').textContent = `${totalCount} ${totalCount === 1 ? 'task' : 'tasks'}`;
  document.querySelector('#progressFill').style.width =
    `${totalCount ? (completedCount / totalCount) * 100 : 0}%`;
  emptyState.hidden = totalCount > 0;
}

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = taskInput.value.trim();

  if (!name) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    subject: subjectInput.value.trim(),
    done: false,
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

updateDate();
renderTasks();
