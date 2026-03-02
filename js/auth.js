const USERS_KEY = 'sp_users_v2';
const CURRENT_USER_KEY = 'sp_current_user_v2';

// Initialize demo user if not exists
function initializeDemoUser() {
  const users = getStoredUsers();
  if(!users.find(u => u.username === 'student')) {
    users.push({
      username: 'student',
      fullName: 'Alex Morgan',
      yearMajor: 'Year 3 · Computer Science',
      password: hashPassword('password123'),
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
}

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch(e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function hashPassword(pwd) {
  let hash = 0;
  for(let i = 0; i < pwd.length; i++) {
    const char = pwd.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

function getCurrentUser() {
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch(e) {
    return null;
  }
}

function setCurrentUser(username) {
  const users = getStoredUsers();
  const user = users.find(u => u.username === username);
  if(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
      username: user.username,
      fullName: user.fullName,
      yearMajor: user.yearMajor,
      loginTime: new Date().toISOString()
    }));
  }
}

function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.href = 'login.html';
}

// Handle Login
function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  clearErrors();

  if(!username.trim()) {
    showError('usernameError', 'Username is required');
    return;
  }

  if(!password) {
    showError('passwordError', 'Password is required');
    return;
  }

  const users = getStoredUsers();
  const user = users.find(u => u.username === username && u.password === hashPassword(password));

  if(user) {
    setCurrentUser(username);
    window.location.href = 'home.html';
  } else {
    showError('usernameError', 'Invalid username or password');
  }
}

// Handle Signup
function handleSignup(e) {
  e.preventDefault();
  const fullName = document.getElementById('fullName').value.trim();
  const username = document.getElementById('newUsername').value.trim();
  const yearMajor = document.getElementById('yearMajor').value.trim();
  const password = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  clearSignupErrors();

  if(!fullName) {
    showError('fullNameError', 'Full name is required');
    return;
  }

  if(!username || username.length < 3) {
    showError('signupUsernameError', 'Username must be at least 3 characters');
    return;
  }

  if(!yearMajor) {
    showError('yearMajorError', 'Year & Major is required');
    return;
  }

  if(password.length < 6) {
    showError('signupPasswordError', 'Password must be at least 6 characters');
    return;
  }

  if(password !== confirmPassword) {
    showError('confirmPasswordError', 'Passwords do not match');
    return;
  }

  const users = getStoredUsers();
  if(users.find(u => u.username === username)) {
    showError('signupUsernameError', 'Username already exists');
    return;
  }

  users.push({
    username,
    fullName,
    yearMajor,
    password: hashPassword(password),
    createdAt: new Date().toISOString()
  });
  saveUsers(users);

  setCurrentUser(username);
  window.location.href = 'home.html';
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if(el) {
    el.textContent = msg;
    el.classList.add('show');
  }
}

function clearErrors() {
  document.querySelectorAll('.error-msg').forEach(el => {
    el.textContent = '';
    el.classList.remove('show');
  });
}

function clearSignupErrors() {
  ['signupUsernameError', 'signupPasswordError', 'confirmPasswordError', 'fullNameError', 'yearMajorError'].forEach(id => {
    const el = document.getElementById(id);
    if(el) {
      el.textContent = '';
      el.classList.remove('show');
    }
  });
}

// Initialize demo user on login page
if(document.getElementById('loginForm')) {
  initializeDemoUser();
}
