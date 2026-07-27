const loginForm = document.getElementById('loginForm');
const createAccountForm = document.getElementById('createAccountForm');
const loginSection = document.getElementById('loginSection');

const dashboard = document.getElementById('dashboard');
const loginMessage = document.getElementById('loginMessage');
const createAccountMessage = document.getElementById('createAccountMessage');
const studentForm = document.getElementById('studentForm');
const formMessage = document.getElementById('formMessage');
const recordsList = document.getElementById('recordsList');
const logoutBtn = document.getElementById('logoutBtn');
const exportBtn = document.getElementById('exportBtn');
const currentAccountLabel = document.getElementById('currentAccountLabel');
const birthdateInput = document.querySelector('input[name="birthdate"]');
const ageInput = document.getElementById('age');
const searchInput = document.getElementById('searchInput');
const toggleCreateAccount = document.getElementById('toggleCreateAccount');
const createAccountPanel = document.getElementById('createAccountPanel');
const strandSelect = document.getElementById('strandSelect');
const trackLabel = document.getElementById('trackLabel');
const trackSelect = document.getElementById('trackSelect');

const accountsStorageKey = 'teacherAccounts';
const currentUserStorageKey = 'currentTeacher';
let accounts = JSON.parse(localStorage.getItem(accountsStorageKey) || '[]');
let currentUser = JSON.parse(localStorage.getItem(currentUserStorageKey) || 'null');
let records = [];
let expandedRecordIndex = null;

function calculateAge(birthdate) {
  if (!birthdate) return '';
  const today = new Date();
  const birth = new Date(birthdate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age;
}

function formatName(value) {
  return value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function validateForm(student) {
  const errors = [];

  if (!/^[0-9]{11}$/.test(student.contactNumber || '')) {
    errors.push('Contact number must be exactly 11 digits.');
  }

  if (!student.firstName || !student.lastName) {
    errors.push('First name and last name are required.');
  }

  if (student.strand === 'TVL' && !student.track) {
    errors.push('Please select a TVL track.');
  }

  return errors;
}

function getRecordsKey(user) {
  return `studentRecords_${user.username.toLowerCase()}`;
}

function loadAccounts() {
  accounts = JSON.parse(localStorage.getItem(accountsStorageKey) || '[]');
}

function saveAccounts() {
  localStorage.setItem(accountsStorageKey, JSON.stringify(accounts));
}

function loadRecords() {
  if (!currentUser) {
    records = [];
    return;
  }
  records = JSON.parse(localStorage.getItem(getRecordsKey(currentUser)) || '[]');
}

function saveRecords() {
  if (!currentUser) return;
  localStorage.setItem(getRecordsKey(currentUser), JSON.stringify(records));
}

function showDashboard() {
  loginSection.classList.add('hidden');
  dashboard.classList.remove('hidden');
  currentAccountLabel.textContent = `Signed in as ${currentUser.username}`;
  loadRecords();
  renderRecords();
}

function showLogin() {
  loginSection.classList.remove('hidden');
  dashboard.classList.add('hidden');
  loginForm.reset();
  createAccountForm.reset();
  createAccountPanel.classList.add('hidden');
  toggleCreateAccount.textContent = 'Create New Account';
  loginMessage.textContent = '';
  createAccountMessage.textContent = '';
  formMessage.textContent = '';
}

function getFilteredRecords() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return records;

  return records.filter((record) => {
    const fullName = `${record.firstName || ''} ${record.lastName || ''}`.trim().toLowerCase();
    return (record.lrn || '').toLowerCase().includes(query) || fullName.includes(query);
  });
}

function renderRecords() {
  const visibleRecords = getFilteredRecords();

  if (!visibleRecords.length) {
    recordsList.innerHTML = '<p>No matching student records found.</p>';
    return;
  }

  recordsList.innerHTML = '';

  visibleRecords.forEach((record) => {
    const realIndex = records.indexOf(record);
    const fullName = `${record.firstName || ''} ${record.lastName || ''}`.trim() || 'Unnamed Student';
    const isExpanded = expandedRecordIndex === realIndex;
    const card = document.createElement('article');
    card.className = 'record-card';
    card.innerHTML = `
      <div class="record-summary" data-index="${realIndex}" role="button" tabindex="0">
        <div class="student-main">
          <strong>${fullName}</strong>
          <span class="student-meta">LRN: ${record.lrn || '—'} • ${record.yearSection || '—'}</span>
        </div>
        <span class="arrow">${isExpanded ? '▾' : '▸'}</span>
      </div>
      ${isExpanded ? `
        <div class="student-details">
          <p><strong>Full Name:</strong> ${record.firstName || ''} ${record.middleName || ''} ${record.lastName || ''}</p>
          <p><strong>Gender:</strong> ${record.gender || '—'}</p>
          <p><strong>Birthdate:</strong> ${record.birthdate || '—'}</p>
          <p><strong>Age:</strong> ${record.age || '—'}</p>
          <p><strong>Address:</strong> ${record.address || '—'}</p>
          <p><strong>Contact Number:</strong> ${record.contactNumber || '—'}</p>
          <p><strong>Father:</strong> ${record.fatherName || '—'} (${record.fatherOccupation || '—'})</p>
          <p><strong>Mother:</strong> ${record.motherName || '—'} (${record.motherOccupation || '—'})</p>
          <div class="record-actions">
            <button type="button" class="view-btn" data-action="view" data-index="${realIndex}">Open Full Page</button>
            <button type="button" class="delete-btn" data-action="delete" data-index="${realIndex}">Delete</button>
          </div>
        </div>
      ` : ''}
    `;
    recordsList.appendChild(card);
  });
}

function exportRecordsToExcel() {
  if (!records.length) {
    formMessage.textContent = 'There are no records to export yet.';
    return;
  }

  const headers = [
    'LRN',
    'Last Name',
    'First Name',
    'Middle Name',
    'Gender',
    'Birthdate',
    'Age',
    'Address',
    'Contact Number',
    'Year & Section',
    "Father's Name",
    "Father's Occupation",
    "Mother's Name",
    "Mother's Occupation"
  ];

  const rows = records.map((record) => [
    record.lrn,
    record.lastName,
    record.firstName,
    record.middleName,
    record.gender,
    record.birthdate,
    record.age,
    record.address,
    record.contactNumber,
    record.yearSection,
    record.fatherName,
    record.fatherOccupation,
    record.motherName,
    record.motherOccupation
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value || '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${currentUser.username}_students.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

loadAccounts();

if (currentUser) {
  const userStillExists = accounts.some((account) => account.username === currentUser.username && account.password === currentUser.password);
  if (userStillExists) {
    showDashboard();
  } else {
    localStorage.removeItem(currentUserStorageKey);
    currentUser = null;
    showLogin();
  }
} else {
  showLogin();
}

toggleCreateAccount.addEventListener('click', () => {
  const isHidden = createAccountPanel.classList.toggle('hidden');
  toggleCreateAccount.textContent = isHidden ? 'Create New Account' : 'Cancel';
});

strandSelect.addEventListener('change', () => {
  const showTrack = strandSelect.value === 'TVL';
  trackLabel.classList.toggle('hidden', !showTrack);
  trackSelect.value = '';
  trackSelect.required = showTrack;
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  const foundUser = accounts.find((account) => account.username === username && account.password === password);

  if (foundUser) {
    currentUser = foundUser;
    localStorage.setItem(currentUserStorageKey, JSON.stringify(currentUser));
    loginMessage.textContent = `Welcome, ${currentUser.username}.`;
    showDashboard();
  } else {
    loginMessage.textContent = 'Invalid username or password.';
  }
});

createAccountForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const newUsername = document.getElementById('newUsername').value.trim();
  const newPassword = document.getElementById('newPassword').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();

  if (!newUsername || !newPassword || !confirmPassword) {
    createAccountMessage.textContent = 'Please fill in all fields.';
    return;
  }

  if (newPassword !== confirmPassword) {
    createAccountMessage.textContent = 'Passwords do not match.';
    return;
  }

  if (accounts.some((account) => account.username === newUsername)) {
    createAccountMessage.textContent = 'That username is already taken.';
    return;
  }

  accounts.push({ username: newUsername, password: newPassword });
  saveAccounts();
  createAccountForm.reset();
  createAccountMessage.textContent = 'Account created successfully. You can now login.';
});

logoutBtn.addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem(currentUserStorageKey);
  showLogin();
});

birthdateInput.addEventListener('change', () => {
  ageInput.value = calculateAge(birthdateInput.value);
});

studentForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(studentForm);
  const student = Object.fromEntries(formData.entries());

  student.firstName = formatName(student.firstName);
  student.lastName = formatName(student.lastName);
  student.middleName = formatName(student.middleName || '');
  student.fatherName = formatName(student.fatherName || '');
  student.motherName = formatName(student.motherName || '');
  student.address = student.address.trim();
  student.contactNumber = student.contactNumber.trim();

  const errors = validateForm(student);
  if (errors.length) {
    formMessage.textContent = errors[0];
    return;
  }

  const gradeAndStrand = student.strand === 'TVL' ? `${student.year} • ${student.strand} • ${student.track}` : `${student.year} • ${student.strand}`;
  student.yearSection = gradeAndStrand;
  student.age = ageInput.value || calculateAge(student.birthdate);
  student.id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  records.unshift(student);
  saveRecords();
  expandedRecordIndex = 0;
  renderRecords();
  studentForm.reset();
  ageInput.value = '';
  trackLabel.classList.add('hidden');
  trackSelect.required = false;
  formMessage.textContent = 'Student record saved successfully.';
});

recordsList.addEventListener('click', (event) => {
  const summary = event.target.closest('.record-summary');
  if (summary) {
    const index = Number(summary.getAttribute('data-index'));
    expandedRecordIndex = expandedRecordIndex === index ? null : index;
    renderRecords();
    return;
  }

  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const index = Number(button.getAttribute('data-index'));

  if (button.getAttribute('data-action') === 'view') {
    window.location.href = `student-detail.html?recordIndex=${index}`;
    return;
  }

  if (button.getAttribute('data-action') === 'delete') {
    records.splice(index, 1);
    saveRecords();
    expandedRecordIndex = null;
    renderRecords();
  }
});

searchInput.addEventListener('input', renderRecords);

exportBtn.addEventListener('click', exportRecordsToExcel);

const logoImage = document.getElementById('logoImage');
const logoFallback = logoImage?.parentElement?.querySelector('.logo-fallback');
if (logoImage) {
  const logoSource = './images/school-logo.jpeg';

  logoImage.onerror = () => {
    logoImage.style.display = 'none';
    if (logoFallback) {
      logoFallback.style.display = 'flex';
    }
  };

  logoImage.onload = () => {
    logoImage.style.display = 'block';
    if (logoFallback) {
      logoFallback.style.display = 'none';
    }
  };

  logoImage.src = logoSource;
}
