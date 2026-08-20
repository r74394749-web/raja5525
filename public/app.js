const api = {
  get: (path) => fetch(path).then(r => r.json()),
  post: (path, data) => fetch(path, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)}).then(r => r.json())
};

const $ = (sel) => document.querySelector(sel);

const tokenKey = 'ph_demo_token';
function setToken(t){ if(t) localStorage.setItem(tokenKey, t); else localStorage.removeItem(tokenKey); }
function getToken(){ return localStorage.getItem(tokenKey); }

async function showSubjects(){
  const container = $('#subjects');
  container.innerHTML = '<h3>Subjects</h3>';
  const data = await api.get('/api/subjects');
  data.forEach(board => {
    const b = document.createElement('div');
    b.innerHTML = `<h4>${board.board}</h4>`;
    board.classes.forEach(c => {
      const cl = document.createElement('div');
      cl.innerHTML = `<strong>Class ${c.class}</strong>`;
      const ul = document.createElement('ul');
      c.subjects.forEach(s => {
        const li = document.createElement('li');
        li.textContent = s.name + ' — Chapters: ' + (s.chapters || []).join(', ');
        ul.appendChild(li);
      });
      cl.appendChild(ul);
      b.appendChild(cl);
    });
    container.appendChild(b);
  });
}

async function showPractice(){
  const container = $('#practice');
  container.innerHTML = '<h3>Practice</h3>';
  const qs = await api.get('/api/practice');
  qs.forEach(q => {
    const div = document.createElement('div');
    div.className = 'question';
    div.innerHTML = `<div><strong>${q.subject} / ${q.chapter}</strong></div><div>${q.text}</div>`;
    const choices = document.createElement('div');
    choices.className = 'choices';
    q.choices.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.textContent = c;
      btn.onclick = () => alert(i === q.answer ? 'Correct ✅' : 'Wrong ❌');
      choices.appendChild(btn);
    });
    div.appendChild(choices);
    container.appendChild(div);
  });
}

async function showAuth(){
  $('#auth').style.display = 'block';
}

async function showProfile(){
  const container = $('#profile');
  container.style.display = 'block';
  container.innerHTML = '<h3>Profile</h3><div id="profileContent">Loading...</div>';
  const token = getToken();
  if(!token){ container.innerHTML = '<p>Please login</p>'; return; }
  const res = await fetch('/api/profile', {headers: { 'Authorization': 'Bearer ' + token }});
  if(res.ok){ const p = await res.json(); $('#profileContent').innerText = JSON.stringify(p, null, 2); }
  else { $('#profileContent').innerText = 'Could not load profile'; }
}

function hideAll(){ ['#home','#subjects','#practice','#auth','#profile','#todo'].forEach(s=>{ const el=document.querySelector(s); if(el) el.style.display='none' }); }

// Navigation
$('#btnSubjects').onclick = async ()=>{ hideAll(); document.querySelector('#subjects').style.display='block'; await showSubjects(); }
$('#btnPractice').onclick = async ()=>{ hideAll(); document.querySelector('#practice').style.display='block'; await showPractice(); }
$('#btnTodo').onclick = ()=>{ hideAll(); document.querySelector('#todo').style.display='block'; }
$('#btnLogin').onclick = ()=>{ hideAll(); document.querySelector('#auth').style.display='block'; }
$('#btnProfile').onclick = ()=>{ hideAll(); document.querySelector('#profile').style.display='block'; showProfile(); }

// Login / Register forms
document.addEventListener('DOMContentLoaded', ()=>{
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if(loginForm){
    loginForm.onsubmit = async (e)=>{
      e.preventDefault();
      const data = { email: e.target.email.value, password: e.target.password.value };
      const res = await api.post('/api/auth/login', data);
      if(res.token){ setToken(res.token); document.getElementById('authMessage').innerText = 'Logged in'; document.getElementById('btnProfile').style.display = 'inline-block'; }
      else { document.getElementById('authMessage').innerText = res.error || 'Login failed'; }
    }
  }

  if(registerForm){
    registerForm.onsubmit = async (e)=>{
      e.preventDefault();
      const data = { name: e.target.name.value, email: e.target.email.value, password: e.target.password.value };
      const res = await api.post('/api/auth/register', data);
      if(res.token){ setToken(res.token); document.getElementById('authMessage').innerText = 'Registered and logged in'; document.getElementById('btnProfile').style.display = 'inline-block'; }
      else { document.getElementById('authMessage').innerText = res.error || 'Register failed'; }
    }
  }

  if(getToken()) document.getElementById('btnProfile').style.display = 'inline-block';

  // Start at home
  hideAll(); document.querySelector('#home').style.display = 'block';
});
