// API helpers for ProjectBoard (Task 3)
const API_BASE = 'http://localhost:8000/api';
let authToken = localStorage.getItem('authToken');

function authHeaders(extra={}){
  const h = {'Content-Type':'application/json', ...extra};
  if(authToken) h['Authorization'] = `Token ${authToken}`;
  return h;
}

export async function register(username,email,password){
  const res = await fetch(`${API_BASE}/register/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({username,email,password,password_confirm:password})});
  return res.json();
}

export async function login(username,password){
  // This assumes you provide a token endpoint; adapt if using session auth.
  const res = await fetch(`${API_BASE}/auth/login/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({username,password})});
  const data = await res.json();
  if(res.ok && data.token){
    authToken = data.token; localStorage.setItem('authToken',authToken);
  }
  return data;
}

export async function getProjects(){
  const res = await fetch(`${API_BASE}/projects/`,{headers:authHeaders()});
  return res.ok?res.json():[];
}

export async function createProject(name,description){
  const res = await fetch(`${API_BASE}/projects/create_project/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({name,description})});
  return res.json();
}

export async function getProject(id){
  const res = await fetch(`${API_BASE}/projects/${id}/`,{headers:authHeaders()});
  return res.json();
}

export async function createTask(taskListId,title,description,priority){
  const res = await fetch(`${API_BASE}/tasks/create_task/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({task_list_id:taskListId,title,description,priority})});
  return res.json();
}

export async function updateTask(id,data){
  const res = await fetch(`${API_BASE}/tasks/${id}/update_task/`,{method:'PUT',headers:authHeaders(),body:JSON.stringify(data)});
  return res.json();
}

export async function addMember(projectId,userId){
  const res = await fetch(`${API_BASE}/projects/${projectId}/add_member/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({user_id:userId})});
  return res.json();
}

export async function createComment(taskId,content){
  const res = await fetch(`${API_BASE}/comments/add_comment/`,{method:'POST',headers:authHeaders(),body:JSON.stringify({task_id:taskId,content})});
  return res.json();
}

export async function getNotifications(){
  const res = await fetch(`${API_BASE}/notifications/`,{headers:authHeaders()});
  return res.ok?res.json():[];
}

export async function markNotificationRead(id){
  const res = await fetch(`${API_BASE}/notifications/${id}/mark_as_read/`,{method:'POST',headers:authHeaders()});
  return res.json();
}
