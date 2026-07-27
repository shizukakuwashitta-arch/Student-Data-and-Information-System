const params = new URLSearchParams(window.location.search);
const recordIndex = Number(params.get('recordIndex'));
const detailContent = document.getElementById('studentDetailContent');

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentTeacher') || 'null');
}

function getRecordsKey(user) {
  return `studentRecords_${user.username.toLowerCase()}`;
}

function loadRecords() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return [];
  }

  return JSON.parse(localStorage.getItem(getRecordsKey(user)) || '[]');
}

function renderDetail() {
  const records = loadRecords();
  const student = records[recordIndex];

  if (!student) {
    detailContent.innerHTML = '<p>Student record not found.</p>';
    return;
  }

  detailContent.innerHTML = `
    <form id="editStudentForm">
      <div class="grid">
        <label>LRN <input name="lrn" value="${student.lrn || ''}" required /></label>
        <label>Last Name <input name="lastName" value="${student.lastName || ''}" required /></label>
        <label>First Name <input name="firstName" value="${student.firstName || ''}" required /></label>
        <label>Middle Name <input name="middleName" value="${student.middleName || ''}" /></label>
        <label>Gender
          <select name="gender" required>
            <option value="">Select</option>
            <option ${student.gender === 'Male' ? 'selected' : ''}>Male</option>
            <option ${student.gender === 'Female' ? 'selected' : ''}>Female</option>
            <option ${student.gender === 'Other' ? 'selected' : ''}>Other</option>
          </select>
        </label>
        <label>Birthdate <input name="birthdate" type="date" value="${student.birthdate || ''}" required /></label>
        <label>Age <input name="age" id="detailAge" type="number" value="${student.age || ''}" /></label>
        <label>Address <input name="address" value="${student.address || ''}" required /></label>
        <label>Contact Number <input name="contactNumber" value="${student.contactNumber || ''}" required /></label>
        <label>Year & Section <input name="yearSection" value="${student.yearSection || ''}" required /></label>
      </div>
      <h4>Parent Information</h4>
      <div class="grid">
        <label>Father's Name <input name="fatherName" value="${student.fatherName || ''}" /></label>
        <label>Father's Occupation <input name="fatherOccupation" value="${student.fatherOccupation || ''}" /></label>
        <label>Mother's Name <input name="motherName" value="${student.motherName || ''}" /></label>
        <label>Mother's Occupation <input name="motherOccupation" value="${student.motherOccupation || ''}" /></label>
      </div>
      <div class="record-actions">
        <button type="submit">Save Changes</button>
        <button type="button" class="delete-btn" id="deleteDetailBtn">Delete Record</button>
      </div>
    </form>
  `;

  document.querySelector('input[name="birthdate"]').addEventListener('change', () => {
    document.getElementById('detailAge').value = calculateAge(document.querySelector('input[name="birthdate"]').value);
  });

  document.getElementById('editStudentForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const user = getCurrentUser();
    const records = loadRecords();
    const formData = new FormData(event.target);
    const updated = Object.fromEntries(formData.entries());
    updated.age = document.getElementById('detailAge').value || calculateAge(updated.birthdate);
    records[recordIndex] = { ...records[recordIndex], ...updated };
    localStorage.setItem(getRecordsKey(user), JSON.stringify(records));
    alert('Student record updated successfully.');
    window.location.href = 'index.html';
  });

  document.getElementById('deleteDetailBtn').addEventListener('click', () => {
    const user = getCurrentUser();
    const records = loadRecords();
    records.splice(recordIndex, 1);
    localStorage.setItem(getRecordsKey(user), JSON.stringify(records));
    window.location.href = 'index.html';
  });
}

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

renderDetail();
