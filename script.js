// State & Storage Initialization
let currentUser = JSON.parse(localStorage.getItem('cs_current_user')) || null;
let users = JSON.parse(localStorage.getItem('cs_users')) || [];

let assignments = JSON.parse(localStorage.getItem('cs_assignments')) || [
  { id: 1, title: 'Database ERD Diagram', course: 'CS201', date: '2026-08-20' },
  { id: 2, title: 'Midterm Essay Draft', course: 'ENG102', date: '2026-08-22' }
];

let schedule = JSON.parse(localStorage.getItem('cs_schedule')) || [
  { id: 1, name: 'Web Development', time: '09:00 AM - 10:30 AM', room: 'Lab 3B' },
  { id: 2, name: 'Data Structures', time: '01:00 PM - 02:30 PM', room: 'Hall 101' }
];

// Auth DOM Elements
const authScreen = document.getElementById('auth-screen');
const appScreen = document.getElementById('app-screen');
const loginBox = document.getElementById('login-box');
const signupBox = document.getElementById('signup-box');

// Toggle between Sign In and Sign Up View
document.getElementById('show-signup').addEventListener('click', (e) => {
  e.preventDefault();
  loginBox.classList.add('hidden');
  signupBox.classList.remove('hidden');
});

document.getElementById('show-login').addEventListener('click', (e) => {
  e.preventDefault();
  signupBox.classList.add('hidden');
  loginBox.classList.remove('hidden');
});

// Registration Handling
document.getElementById('signup-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fullname = document.getElementById('signup-fullname').value;
  const username = document.getElementById('signup-username').value;
  const password = document.getElementById('signup-password').value;

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    alert('Username already exists. Please pick another.');
    return;
  }

  const newUser = { fullname, username, password };
  users.push(newUser);
  localStorage.setItem('cs_users', JSON.stringify(users));

  // Log in immediately after sign up
  loginUser(newUser);
  e.target.reset();
});

// Login Handling
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    loginUser(user);
    e.target.reset();
  } else {
    alert('Invalid username or password.');
  }
});

// Session Management Functions
function loginUser(user) {
  currentUser = user;
  localStorage.setItem('cs_current_user', JSON.stringify(currentUser));
  checkAuthState();
}

document.getElementById('logout-btn').addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem('cs_current_user');
  checkAuthState();
});

function checkAuthState() {
  if (currentUser) {
    authScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    document.getElementById('user-display').innerText = `Hi, ${currentUser.fullname}`;
    render();
  } else {
    appScreen.classList.add('hidden');
    authScreen.classList.remove('hidden');
  }
}

// Tab Switching Mechanics
function switchTab(event, tabId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  
  document.getElementById(tabId).classList.add('active');
  event.currentTarget.classList.add('active');
}

// App Data Render Engine
function render() {
  localStorage.setItem('cs_assignments', JSON.stringify(assignments));
  localStorage.setItem('cs_schedule', JSON.stringify(schedule));

  document.getElementById('pending-count').innerText = assignments.length;
  document.getElementById('class-count').innerText = schedule.length;

  // Render Schedule Preview on Dashboard
  const previewEl = document.getElementById('dashboard-schedule-preview');
  previewEl.innerHTML = schedule.length === 0 ? '<p style="color:#8e8e8e;">No classes today!</p>' : '';
  schedule.forEach(item => {
    previewEl.innerHTML += `
      <div class="list-item">
        <div>
          <div class="item-title">${item.name}</div>
          <div class="item-sub">📍 ${item.room} | ⏰ ${item.time}</div>
        </div>
      </div>
    `;
  });

  // Render Assignments View
  const assignEl = document.getElementById('assignment-list');
  assignEl.innerHTML = assignments.length === 0 ? '<p style="color:#8e8e8e;">No upcoming assignments!</p>' : '';
  assignments.forEach(item => {
    assignEl.innerHTML += `
      <div class="list-item urgent">
        <div>
          <div class="item-title">${item.title}</div>
          <div class="item-sub">📚 ${item.course} | 📅 Due: ${item.date}</div>
        </div>
        <button class="delete-btn" onclick="deleteAssignment(${item.id})">✕</button>
      </div>
    `;
  });

  // Render Class Schedule View
  const schedEl = document.getElementById('schedule-list');
  schedEl.innerHTML = schedule.length === 0 ? '<p style="color:#8e8e8e;">No classes added yet!</p>' : '';
  schedule.forEach(item => {
    schedEl.innerHTML += `
      <div class="list-item">
        <div>
          <div class="item-title">${item.name}</div>
          <div class="item-sub">📍 ${item.room} | ⏰ ${item.time}</div>
        </div>
        <button class="delete-btn" onclick="deleteSchedule(${item.id})">✕</button>
      </div>
    `;
  });
}

// Form Handlers (Assignments & Schedule)
document.getElementById('add-assignment-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('assign-title').value;
  const course = document.getElementById('assign-course').value;
  const date = document.getElementById('assign-date').value;

  assignments.push({ id: Date.now(), title, course, date });
  e.target.reset();
  render();
});

document.getElementById('add-class-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('class-name').value;
  const time = document.getElementById('class-time').value;
  const room = document.getElementById('class-room').value;

  schedule.push({ id: Date.now(), name, time, room });
  e.target.reset();
  render();
});

function deleteAssignment(id) {
  assignments = assignments.filter(item => item.id !== id);
  render();
}

function deleteSchedule(id) {
  schedule = schedule.filter(item => item.id !== id);
  render();
}

// Initialize Application
checkAuthState();