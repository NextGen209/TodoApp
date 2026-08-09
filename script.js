'use strict';

/* =========================================================
   CONFIG & STATE
   ========================================================= */

const STORAGE_KEY = 'todo-app.tasks';

/**
 * Each task: { id: string, text: string, completed: boolean, createdAt: number }
 */
let tasks = loadTasks();
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

/* =========================================================
   DOM REFERENCES
   ========================================================= */

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filtersContainer = document.getElementById('filters');

/* =========================================================
   PERSISTENCE (localStorage)
   ========================================================= */

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load tasks from localStorage:', err);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage:', err);
  }
}

/* =========================================================
   HELPERS
   ========================================================= */

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function getFilteredTasks() {
  switch (currentFilter) {
    case 'active':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    default:
      return tasks;
  }
}

/* =========================================================
   CRUD OPERATIONS
   ========================================================= */

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const newTask = {
    id: generateId(),
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  };

  tasks.push(newTask);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

function toggleTaskCompleted(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function editTaskText(id, newText) {
  const trimmed = newText.trim();

  // If the user clears the text entirely, delete the task instead of saving empty text.
  if (!trimmed) {
    deleteTask(id);
    return;
  }

  tasks = tasks.map((task) =>
    task.id === id ? { ...task, text: trimmed } : task
  );
  saveTasks();
  render();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
}

/* =========================================================
   RENDERING
   ========================================================= */

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task';
  li.dataset.id = task.id;

  li.innerHTML = `
    <input type="checkbox" class="task__checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task complete" />
    <span class="task__text ${task.completed ? 'is-completed' : ''}" tabindex="0">${escapeHtml(task.text)}</span>
    <div class="task__actions">
      <button type="button" class="task__btn task__btn--edit" title="Edit" aria-label="Edit task">✏️</button>
      <button type="button" class="task__btn task__btn--delete" title="Delete" aria-label="Delete task">🗑️</button>
    </div>
  `;

  return li;
}

function render() {
  const filtered = getFilteredTasks();

  // Clear the list, then rebuild it from the current (filtered) task array.
  taskList.innerHTML = '';

  filtered.forEach((task) => {
    taskList.appendChild(createTaskElement(task));
  });

  // Empty state visibility
  emptyState.classList.toggle('is-visible', filtered.length === 0);

  // Footer count (only counts incomplete tasks, across ALL tasks, not just the filtered view)
  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${remaining} task${remaining === 1 ? '' : 's'} left`;

  // Sync active filter button styling
  [...filtersContainer.children].forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.filter === currentFilter);
  });
}

/* =========================================================
   INLINE EDITING
   ========================================================= */

function startEditing(li, task) {
  const textSpan = li.querySelector('.task__text');
  if (!textSpan) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task__edit-input';
  input.value = task.text;
  input.maxLength = 200;

  textSpan.replaceWith(input);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  const commit = () => editTaskText(task.id, input.value);
  const cancel = () => render(); // just re-render to discard the edit

  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      input.blur(); // triggers commit via the blur handler
    } else if (e.key === 'Escape') {
      e.preventDefault();
      input.removeEventListener('blur', commit); // avoid double-handling
      cancel();
    }
  });
}

/* =========================================================
   EVENT HANDLERS
   ========================================================= */

// Add task
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = '';
  taskInput.focus();
});

// Event delegation for checkbox / edit / delete / double-click-to-edit
taskList.addEventListener('click', (e) => {
  const li = e.target.closest('.task');
  if (!li) return;

  const id = li.dataset.id;
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  if (e.target.classList.contains('task__checkbox')) {
    toggleTaskCompleted(id);
  } else if (e.target.classList.contains('task__btn--delete')) {
    deleteTask(id);
  } else if (e.target.classList.contains('task__btn--edit')) {
    startEditing(li, task);
  }
});

// Double-click on task text also enters edit mode
taskList.addEventListener('dblclick', (e) => {
  if (!e.target.classList.contains('task__text')) return;
  const li = e.target.closest('.task');
  const id = li.dataset.id;
  const task = tasks.find((t) => t.id === id);
  if (task) startEditing(li, task);
});

// Filters
filtersContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.filters__btn');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  render();
});

// Clear completed
clearCompletedBtn.addEventListener('click', clearCompletedTasks);

/* =========================================================
   INIT
   ========================================================= */

render();
