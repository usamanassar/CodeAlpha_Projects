// Basic UI wiring for Task 3 frontend (Project Management)
import * as api from './api.js';

document.addEventListener('DOMContentLoaded', ()=>{
  initApp();
});

let selectedProject = null;

async function initApp(){
  await loadProjects();
  setupCreateProjectForm();
  setupNotificationsPoll();
}

async function loadProjects(){
  const list = document.getElementById('projects-list');
  list.innerHTML = '<li>Loading...</li>';
  try{
    const projects = await api.getProjects();
    if(!projects || projects.length===0){
      list.innerHTML = '<li>No projects yet</li>';
      return;
    }
    list.innerHTML = '';
    projects.forEach(p=>{
      const li = document.createElement('li');
      li.textContent = p.name;
      li.className = 'project-item';
      li.onclick = ()=> selectProject(p.id);
      list.appendChild(li);
    });
  }catch(err){
    list.innerHTML = '<li>Error loading projects</li>';
    console.error(err);
  }
}

async function selectProject(id){
  selectedProject = await api.getProject(id);
  renderProject(selectedProject);
}

function renderProject(project){
  const title = document.getElementById('project-title');
  const desc = document.getElementById('project-desc');
  const board = document.getElementById('kanban-board');
  title.textContent = project.name;
  desc.textContent = project.description || '';
  board.innerHTML = '';

  (project.task_lists || []).forEach(list=>{
    const col = document.createElement('div');
    col.className = 'kanban-column';
    const h = document.createElement('h3'); h.textContent = list.name;
    const ul = document.createElement('div'); ul.className='task-list';
    (list.tasks||[]).forEach(task=>{
      const t = document.createElement('div');
      t.className = 'task-card';
      t.innerHTML = `<strong>${task.title}</strong><div class="task-meta">${task.status} • ${task.priority}</div>`;
      t.onclick = ()=> openTaskModal(task);
      ul.appendChild(t);
    });
    const addBtn = document.createElement('button'); addBtn.textContent = 'Add Task';
    addBtn.onclick = ()=> openCreateTaskModal(list.id);
    col.appendChild(h); col.appendChild(ul); col.appendChild(addBtn);
    board.appendChild(col);
  });
}

function openTaskModal(task){
  const modal = document.getElementById('task-modal');
  modal.querySelector('.task-title').textContent = task.title;
  modal.querySelector('.task-desc').textContent = task.description||'';
  modal.querySelector('#task-comments').innerHTML = '';
  (task.comments||[]).forEach(c=>{
    const el = document.createElement('div'); el.className='comment'; el.textContent = `${c.author_username}: ${c.content}`; modal.querySelector('#task-comments').appendChild(el);
  });
  modal.style.display = 'block';
}

function openCreateTaskModal(taskListId){
  const modal = document.getElementById('create-task-modal');
  modal.style.display = 'block';
  const form = modal.querySelector('form');
  form.task_list_id.value = taskListId;
}

function setupCreateProjectForm(){
  const f = document.getElementById('create-project-form');
  if(!f) return;
  f.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const name = f.name.value; const description = f.description.value;
    await api.createProject(name,description);
    document.getElementById('create-project-modal').style.display='none';
    await loadProjects();
  });

  const tf = document.getElementById('create-task-form');
  if(tf){
    tf.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const listId = tf.task_list_id.value; const title = tf.title.value; const description = tf.description.value; const priority = tf.priority.value;
      await api.createTask(listId,title,description,priority);
      document.getElementById('create-task-modal').style.display='none';
      if(selectedProject) selectProject(selectedProject.id);
    });
  }
}

function setupNotificationsPoll(){
  const badge = document.getElementById('notification-count');
  async function poll(){
    try{
      const notes = await api.getNotifications();
      const unread = notes.filter(n=>!n.read).length;
      badge.textContent = unread>0?String(unread):'';
    }catch(e){ console.warn('notif poll failed',e); }
  }
  poll(); setInterval(poll,30000);
}

// Close modal helpers
window.closeModal = function(id){ document.getElementById(id).style.display='none'; };

// Export for debugging
window.ProjectBoard = {selectProject, loadProjects};
