// The task page: pick a project, see its tasks. Reads the JSON API only.
const projectSelect = document.querySelector('#project');
const projectName = document.querySelector('#project-name');
const taskRows = document.querySelector('#tasks');
const message = document.querySelector('#message');

const STATUS_LABELS = { todo: 'To do', doing: 'Doing', done: 'Done' };
const PRIORITY_LABELS = { low: 'Low', normal: 'Normal', high: 'High' };

async function getJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

function pill(text, className) {
  const span = document.createElement('span');
  span.className = `pill ${className}`;
  span.textContent = text;
  return span;
}

// Due dates are calendar days (YYYY-MM-DD); show them as e.g. "Mon 14 Dec".
function formatDay(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function row(task) {
  const cells = [
    document.createTextNode(task.title),
    pill(STATUS_LABELS[task.status] ?? task.status, `status-${task.status}`),
    pill(PRIORITY_LABELS[task.priority] ?? task.priority, `priority priority-${task.priority}`),
  ];
  const due = document.createElement('span');
  due.className = task.dueDate === null ? 'none' : 'due';
  due.textContent = task.dueDate === null ? '—' : formatDay(task.dueDate);
  cells.push(due);

  const tr = document.createElement('tr');
  for (const content of cells) {
    const td = document.createElement('td');
    td.append(content);
    tr.append(td);
  }
  return tr;
}

function showMessage(text) {
  message.textContent = text;
  message.hidden = text === '';
}

async function showTasks(projectId) {
  projectName.textContent = projectSelect.selectedOptions[0]?.textContent ?? 'Tasks';
  const tasks = await getJson(`/tasks?projectId=${encodeURIComponent(projectId)}`);
  // Archived tasks have left the list.
  const open = tasks.filter((task) => task.archivedAt === null);
  taskRows.replaceChildren(...open.map(row));
  showMessage(open.length === 0 ? 'No tasks in this project yet.' : '');
}

async function start() {
  try {
    const projects = await getJson('/projects');
    projectSelect.replaceChildren(...projects.map((project) => new Option(project.name, project.id)));
    if (projects.length === 0) {
      showMessage('No projects yet.');
      return;
    }
    projectSelect.addEventListener('change', () => showTasks(projectSelect.value));
    await showTasks(projectSelect.value);
  } catch (error) {
    showMessage(`Could not load tasks: ${error.message}`);
  }
}

start();
