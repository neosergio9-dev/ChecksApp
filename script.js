const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const completeSelectedBtn = document.getElementById('completeSelectedBtn');
const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');

const STORAGE_KEY = 'mis_tareas_app';
let tasks = loadTasks();

renderTasks();
updateActionButtons();

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

completeSelectedBtn.addEventListener('click', completeSelectedTasks);
deleteSelectedBtn.addEventListener('click', deleteSelectedTasks);

function addTask() {
    const text = taskInput.value.trim();

    if (!text) {
        taskInput.focus();
        return;
    }

    tasks.unshift({
        id: crypto.randomUUID(),
        text,
        selected: false,
        completed: false
    });

    taskInput.value = '';
    saveTasks();
    renderTasks();
    updateActionButtons();
    taskInput.focus();
}

function toggleSelected(taskId) {
    tasks = tasks.map((task) =>
        task.id === taskId
            ? { ...task, selected: !task.selected }
            : task
    );

    saveTasks();
    renderTasks();
    updateActionButtons();
}

function completeSelectedTasks() {
    tasks = tasks.map((task) =>
        task.selected
            ? { ...task, completed: true, selected: false }
            : task
    );

    saveTasks();
    renderTasks();
    updateActionButtons();
}

function deleteSelectedTasks() {
    tasks = tasks.filter((task) => !task.selected);

    saveTasks();
    renderTasks();
    updateActionButtons();
}

function updateActionButtons() {
    const hasSelected = tasks.some((task) => task.selected);
    completeSelectedBtn.disabled = !hasSelected;
    deleteSelectedBtn.disabled = !hasSelected;
}

function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = `task-item${task.selected ? ' selected' : ''}${task.completed ? ' completed' : ''}`;

        const selectBtn = document.createElement('button');
        selectBtn.className = 'task-select';
        selectBtn.type = 'button';
        selectBtn.setAttribute('aria-label', `Seleccionar tarea: ${task.text}`);
        if (task.selected) {
            selectBtn.textContent = '✕';
        } else if (task.completed) {
            selectBtn.textContent = '✓';
        } else {
            selectBtn.textContent = '';
        }
        selectBtn.addEventListener('click', () => toggleSelected(task.id));

        const content = document.createElement('div');
        content.className = 'task-content';

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        content.appendChild(text);
        li.appendChild(selectBtn);
        li.appendChild(content);
        taskList.appendChild(li);
    });
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
        return [];
    }

    try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}