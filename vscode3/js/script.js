const appVersion = '2026-06-09-portal-sync-fix-v4';
const toggle = document.getElementById('toggle');
const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
const loginBtn = document.getElementById('loginBtn');
const roleBadge = document.getElementById('roleBadge');
const editModeBtn = document.getElementById('editModeBtn');
const logoFrame = document.getElementById('logoFrame');
const logoImg = document.getElementById('logoImg');
const studentImg = document.getElementById('studentImg');
const logoInput = document.getElementById('logoInput');
const photoInput = document.getElementById('photoInput');
const previousScheduleBtn = document.getElementById('previousScheduleBtn');
const previousSchedule = document.getElementById('previousSchedule');
const editableElements = Array.from(document.querySelectorAll('[contenteditable="true"]'));

let currentRole = 'student';
let editMode = false;

if (localStorage.getItem('dlsjbc-app-version') !== appVersion) {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('dlsjbc-editable-') || key.startsWith('dlsjbc-checkbox-')) {
      localStorage.removeItem(key);
    }
  });
  localStorage.setItem('dlsjbc-app-version', appVersion);
}

const savedLogo = localStorage.getItem('logo');
const savedStudentPhoto = localStorage.getItem('student');

if (savedLogo) {
  logoImg.src = savedLogo;
}

if (savedStudentPhoto) {
  studentImg.src = savedStudentPhoto;
}

function syncStudentDetails() {
  const studentName = getText('studentNameValue', 'Student');
  const studentId = getText('studentIdValue', '');
  const course = getText('studentCourseValue', '');
  const year = getText('studentYearValue', '');
  const academicYear = getText('studentAcademicYearValue', '');

  setText('welcomeName', studentName || 'Student');
  setText('soaName', studentName);
  setText('soaStudentId', studentId);
  setText('soaCourse', course);
  setText('soaYear', year);
  setText('soaAcademicYear', academicYear);
}

function syncAnnouncementsCount() {
  const count = document.querySelectorAll('#announcements-panel .announcement-item').length;
  setText('announcementsCount', String(count));
}

function syncRemainingBalance() {
  setText('dashboardBalance', getText('soaTotalBalance', '0.00'));
}

function syncGradeIndicators() {
  document.querySelectorAll('.grade').forEach((grade) => {
    const value = Number.parseFloat(grade.textContent.trim());

    if (Number.isNaN(value)) {
      return;
    }

    grade.classList.toggle('grade-green', value >= 1 && value <= 3);
    grade.classList.toggle('grade-red', value > 3 && value <= 5);
  });
}

function syncDerivedContent() {
  syncStudentDetails();
  syncAnnouncementsCount();
  syncRemainingBalance();
  syncGradeIndicators();
}

function setEditableAccess(role) {
  const isAdmin = role === 'admin';
  currentRole = role;
  editMode = false;
  document.body.classList.toggle('admin-mode', isAdmin);
  document.body.classList.toggle('student-mode', !isAdmin);
  roleBadge.textContent = isAdmin ? 'Admin View' : 'Student View';
  editModeBtn.hidden = !isAdmin;
  editModeBtn.style.display = isAdmin ? '' : 'none';
  editModeBtn.textContent = 'Edit';

  editableElements.forEach((element) => {
    element.contentEditable = 'false';
  });

  syncDerivedContent();
}

function getText(id, fallback = '') {
  const element = document.getElementById(id);
  return element ? element.textContent.trim() : fallback;
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function setEditMode(enabled) {
  if (currentRole !== 'admin') {
    return;
  }

  editMode = enabled;
  document.body.classList.toggle('editing-mode', editMode);
  editModeBtn.textContent = editMode ? 'Save' : 'Edit';

  editableElements.forEach((element) => {
    element.contentEditable = String(editMode);
  });

  if (!editMode) {
    syncDerivedContent();
  }
}

function login() {
  const username = usernameInput.value.trim().toLowerCase();
  const role = username === 'admin' ? 'admin' : 'student';

  setEditableAccess(role);
  toggle.checked = true;
  document.getElementById('dashboard').checked = true;
}

usernameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    passwordInput.focus();
  }
});

passwordInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    login();
  }
});

loginBtn.addEventListener('click', login);

editModeBtn.addEventListener('click', () => {
  setEditMode(!editMode);
});

document.querySelector('.logout-btn').addEventListener('click', (event) => {
  if (!confirm('Are you sure you want to log out?')) {
    event.preventDefault();
    return;
  }

  usernameInput.value = '';
  passwordInput.value = '';
  setEditableAccess('student');
  setTimeout(() => usernameInput.focus(), 100);
});

logoFrame.addEventListener('click', () => {
  if (currentRole === 'admin' && editMode) {
    logoInput.click();
  }
});

logoFrame.addEventListener('keydown', (event) => {
  if (currentRole === 'admin' && editMode && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    logoInput.click();
  }
});

studentImg.addEventListener('click', () => {
  if (currentRole === 'admin' && editMode) {
    photoInput.click();
  }
});

function saveUploadedImage(input, target, storageKey) {
  const file = input.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    target.src = event.target.result;
    localStorage.setItem(storageKey, event.target.result);
  };
  reader.readAsDataURL(file);
}

logoInput.addEventListener('change', () => {
  saveUploadedImage(logoInput, logoImg, 'logo');
});

photoInput.addEventListener('change', () => {
  saveUploadedImage(photoInput, studentImg, 'student');
});

const editableStoragePrefix = 'dlsjbc-editable-';

function getEditableKey(element, index) {
  if (!element.dataset.persistKey) {
    const idPart = element.id ? element.id : editable-{index};
    element.dataset.persistKey = idPart;
  }

  return {editableStoragePrefix};{element.dataset.persistKey};
}

function loadSavedEdits() {
  editableElements.forEach((element, index) => {
    const key = getEditableKey(element, index);
    const savedValue = localStorage.getItem(key);

    if (savedValue !== null) {
      element.innerHTML = savedValue;
    }

    element.addEventListener('input', () => {
      if (currentRole === 'admin' && editMode) {
        localStorage.setItem(key, element.innerHTML);
        syncDerivedContent();
      }
    });
  });
}

loadSavedEdits();
syncDerivedContent();
setEditableAccess('student');

previousScheduleBtn.addEventListener('click', () => {
  const isHidden = previousSchedule.hasAttribute('hidden');
  previousSchedule.toggleAttribute('hidden');
  previousScheduleBtn.textContent = isHidden ? 'Hide Previous Schedule' : 'View Previous Schedule';
});