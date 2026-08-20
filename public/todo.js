// To-Do app backed by localStorage
(function(){
  const STORAGE_KEY = 'ph_todos_v1';
  let todos = [];
  let filter = 'all';

  const $ = (s) => document.querySelector(s);
  const todoList = () => document.getElementById('todoList');
  const todoForm = () => document.getElementById('todoForm');
  const todoInput = () => document.getElementById('todoInput');
  const clearBtn = () => document.getElementById('clearCompleted');

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    }catch(e){ todos = []; }
  }

  function save(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

  function render(){
    const listEl = todoList();
    listEl.innerHTML = '';
    const visible = todos.filter(t => {
      if(filter === 'active') return !t.completed;
      if(filter === 'completed') return t.completed;
      return true;
    });
    if(visible.length === 0){ listEl.innerHTML = '<li class="muted">No tasks</li>'; return; }
    visible.forEach(t => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (t.completed ? ' completed' : '');
      li.dataset.id = t.id;

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!t.completed;
      chk.onchange = () => toggle(t.id);

      const title = document.createElement('div');
      title.className = 'title';
      title.contentEditable = true;
      title.spellcheck = false;
      title.innerText = t.text;
      title.onblur = () => updateText(t.id, title.innerText.trim());
      title.onkeydown = (e) => { if(e.key === 'Enter'){ e.preventDefault(); title.blur(); } }

      const editBtn = document.createElement('button');
      editBtn.title = 'Edit';
      editBtn.innerText = '✏️';
      editBtn.onclick = () => title.focus();

      const delBtn = document.createElement('button');
      delBtn.title = 'Delete';
      delBtn.innerText = '🗑️';
      delBtn.onclick = () => remove(t.id);

      li.appendChild(chk);
      li.appendChild(title);
      li.appendChild(editBtn);
      li.appendChild(delBtn);
      listEl.appendChild(li);
    });
  }

  function add(text){
    const trimmed = (text||'').trim();
    if(!trimmed) return;
    const item = { id: uid(), text: trimmed, completed: false, createdAt: new Date().toISOString() };
    todos.unshift(item);
    save();
    render();
  }

  function toggle(id){
    const t = todos.find(x=>x.id===id); if(!t) return; t.completed = !t.completed; save(); render();
  }

  function updateText(id, text){
    const trimmed = (text||'').trim();
    if(!trimmed){ remove(id); return; }
    const t = todos.find(x=>x.id===id); if(!t) return; t.text = trimmed; save(); render();
  }

  function remove(id){ todos = todos.filter(x=>x.id!==id); save(); render(); }

  function clearCompleted(){ todos = todos.filter(x=>!x.completed); save(); render(); }

  function setFilter(f){ filter = f; document.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('active', b.dataset.filter===f)); render(); }

  // Bind events
  document.addEventListener('DOMContentLoaded', ()=>{
    if(!document.getElementById('todoList')) return; // Not on this page
    load();
    render();

    todoForm().addEventListener('submit', (e)=>{
      e.preventDefault(); add(todoInput().value); todoInput().value = ''; todoInput().focus();
    });

    document.querySelectorAll('.filters button').forEach(b=>{
      b.addEventListener('click', ()=> setFilter(b.dataset.filter));
    });

    clearBtn().addEventListener('click', ()=> clearCompleted());

    // keyboard shortcut: N to focus new task
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey){
        const el = todoInput(); if(el){ el.focus(); e.preventDefault(); }
      }
    });
  });

})();
