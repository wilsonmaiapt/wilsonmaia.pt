// Lista de projetos — adiciona aqui cada nova app que criares
const PROJECTS = [
  {
    name: 'BriefFlow',
    status: 'online', // 'online' | 'building' | 'idea'
    statusLabel: 'Online',
    description: 'Transforma notas soltas em briefings ou orçamentos estruturados em Markdown.',
    stack: 'HTML/JS',
    version: 'v1.0',
    url: 'https://wilsonmaiapt.github.io/briefflow/',
  },
  {
    name: 'Margem & Stock',
    status: 'idea',
    statusLabel: 'Ideia',
    description: 'Cálculo rápido de margem de compra/venda e controlo simples de encomendas para o negócio.',
    stack: 'HTML/JS',
    version: 'v0.1',
    url: '#',
  },
  {
    name: 'Hybrid Log',
    status: 'idea',
    statusLabel: 'Ideia',
    description: 'Registo leve de treinos híbridos (Hyrox e técnico de bombeiro) e consistência semanal.',
    stack: 'HTML/JS',
    version: 'v0.1',
    url: '#',
  },
];

const THEME_KEY = 'wm_hub_theme_v1';
const TASKS_KEY = 'wm_hub_tasks_v1';

const els = {
  themeToggle: document.getElementById('themeToggle'),
  projectsGrid: document.getElementById('projectsGrid'),
  projectFilters: document.getElementById('projectFilters'),
  taskForm: document.getElementById('taskForm'),
  taskInput: document.getElementById('taskInput'),
  taskCategory: document.getElementById('taskCategory'),
  taskList: document.getElementById('taskList'),
  taskEmpty: document.getElementById('taskEmpty'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  year: document.getElementById('year'),
};

els.year.textContent = new Date().getFullYear();

// --- Tema ---
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  els.themeToggle.textContent = theme === 'dark' ? 'Tema: Escuro' : 'Tema: Claro';
  localStorage.setItem(THEME_KEY, theme);
}

applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

els.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// --- Projetos ---
let currentFilter = 'all';

function renderProjects() {
  const filtered =
    currentFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.status === currentFilter);

  els.projectsGrid.innerHTML = filtered
    .map((p) => {
      const target = p.url && p.url !== '#' ? `href="${p.url}" target="_blank" rel="noopener"` : 'href="#projetos"';
      return `
        <a class="project-card" ${target}>
          <div class="project-top">
            <h3 class="project-title">${p.name}</h3>
            <span class="badge ${p.status}"><span class="dot"></span>${p.statusLabel}</span>
          </div>
          <p class="project-desc">${p.description}</p>
          <div class="project-meta mono">
            <span>${p.stack}</span>
            <span>${p.version}</span>
          </div>
        </a>
      `;
    })
    .join('');
}

els.projectFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  els.projectFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');
  renderProjects();
});

renderProjects();

// --- Tarefas & Ideias (localStorage) ---
let tasks = [];

function loadTasks() {
  try {
    tasks = JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  els.taskList.innerHTML = '';
  els.taskEmpty.style.display = tasks.length ? 'none' : 'block';

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' done' : ''}`;
    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.done ? 'checked' : ''} aria-label="Concluir" />
        <span class="task-text"></span>
      </div>
      <div class="task-right">
        <span class="tag">${task.category}</span>
        <button class="delete-btn" type="button" title="Apagar">×</button>
      </div>
    `;
    li.querySelector('.task-text').textContent = task.text;

    li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    });

    li.querySelector('.delete-btn').addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
    });

    els.taskList.appendChild(li);
  });
}

els.taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = els.taskInput.value.trim();
  if (!text) return;
  tasks.unshift({
    id: Date.now(),
    text,
    category: els.taskCategory.value,
    done: false,
  });
  els.taskInput.value = '';
  saveTasks();
  renderTasks();
});

els.exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wm-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

els.importBtn.addEventListener('click', () => els.importFile.click());

els.importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (Array.isArray(imported)) {
        tasks = imported;
        saveTasks();
        renderTasks();
      }
    } catch {
      alert('Ficheiro JSON inválido.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

loadTasks();
renderTasks();
