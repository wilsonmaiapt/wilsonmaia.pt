// Lista de ferramentas — adiciona aqui cada nova app que criares
const PROJECTS = [
  {
    name: 'Rotina & Performance',
    status: 'idea',
    statusLabel: 'Ideia',
    description: 'Painel pessoal de hábitos diários, sono, alimentação e treino híbrido (Hyrox + técnico de bombeiro).',
    stack: 'HTML/JS',
    version: 'v0.1',
    url: '#',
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
    name: 'Controlo Financeiro',
    status: 'idea',
    statusLabel: 'Ideia',
    description: 'Acompanhamento leve de entradas, despesas e objetivos pessoais sem depender de apps pesadas.',
    stack: 'HTML/JS',
    version: 'v0.1',
    url: '#',
  },
];

const THEME_KEY = 'wm_hub_theme_v1';
const TASKS_KEY = 'wm_hub_tasks_v1';
const NOTES_KEY = 'wm_hub_notes_v1';

const els = {
  themeToggle: document.getElementById('themeToggle'),
  clockDisplay: document.getElementById('clockDisplay'),
  pendingCount: document.getElementById('pendingCount'),
  doneCount: document.getElementById('doneCount'),
  projectsCount: document.getElementById('projectsCount'),
  projectsGrid: document.getElementById('projectsGrid'),
  projectFilters: document.getElementById('projectFilters'),
  taskForm: document.getElementById('taskForm'),
  taskInput: document.getElementById('taskInput'),
  taskCategory: document.getElementById('taskCategory'),
  taskFilters: document.getElementById('taskFilters'),
  taskList: document.getElementById('taskList'),
  taskEmpty: document.getElementById('taskEmpty'),
  scratchpad: document.getElementById('scratchpad'),
  noteStatus: document.getElementById('noteStatus'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  year: document.getElementById('year'),
};

els.year.textContent = new Date().getFullYear();
els.projectsCount.textContent = PROJECTS.length;

// --- Relógio ---
function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' });
  els.clockDisplay.textContent = `${date} · ${time}`;
}
updateClock();
setInterval(updateClock, 30000);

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
let currentProjectFilter = 'all';

function renderProjects() {
  const filtered =
    currentProjectFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.status === currentProjectFilter);

  els.projectsGrid.innerHTML = filtered
    .map((p) => {
      const target =
        p.url && p.url !== '#' ? `href="${p.url}" target="_blank" rel="noopener"` : 'href="#projetos"';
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
  currentProjectFilter = btn.dataset.filter;
  els.projectFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');
  renderProjects();
});

renderProjects();

// --- Tarefas & Categorias (localStorage) ---
let tasks = [];
let currentTaskCat = 'all';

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

function updateStats() {
  const done = tasks.filter((t) => t.done).length;
  const pending = tasks.length - done;
  els.pendingCount.textContent = pending;
  els.doneCount.textContent = done;
}

function renderTasks() {
  updateStats();
  els.taskList.innerHTML = '';

  const visible =
    currentTaskCat === 'all'
      ? tasks
      : tasks.filter((t) => t.category === currentTaskCat);

  els.taskEmpty.style.display = visible.length ? 'none' : 'block';

  visible.forEach((task) => {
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

els.taskFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  currentTaskCat = btn.dataset.cat;
  els.taskFilters.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
});

// --- Bloco de Notas Rápido (Auto-save) ---
els.scratchpad.value = localStorage.getItem(NOTES_KEY) || '';

let noteTimer;
els.scratchpad.addEventListener('input', () => {
  els.noteStatus.textContent = 'A guardar...';
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    localStorage.setItem(NOTES_KEY, els.scratchpad.value);
    els.noteStatus.textContent = 'Guardado';
  }, 400);
});

// --- Exportar / Importar Backup (Tarefas + Notas) ---
els.exportBtn.addEventListener('click', () => {
  const payload = {
    tasks,
    notes: els.scratchpad.value,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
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
      } else if (imported && Array.isArray(imported.tasks)) {
        tasks = imported.tasks;
        if (typeof imported.notes === 'string') {
          els.scratchpad.value = imported.notes;
          localStorage.setItem(NOTES_KEY, imported.notes);
        }
      }
      saveTasks();
      renderTasks();
    } catch {
      alert('Ficheiro JSON inválido.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

loadTasks();
renderTasks();
