let reports = [];
let currentUser = null;
let uploadedFile = null;

const seedReports = [
  {
    id: 'seed-1',
    type: 'Basura',
    user: 'Carlos Martinez',
    desc: 'Acumulacion de basura en la esquina de la calle 5 con avenida central. Lleva mas de una semana sin recoger.',
    location: 'Calle 5 con Av. Central, Col. Centro',
    status: 'En revision',
    date: '2025-05-27',
    file: null,
    fileType: null,
    isOwn: false
  },
  {
    id: 'seed-2',
    type: 'Dano vial',
    user: 'Ana Rodriguez',
    desc: 'Bache profundo en la calzada principal que representa un peligro para los vehiculos y ciclistas.',
    location: 'Calzada Principal km 3, frente al parque',
    status: 'Pendiente',
    date: '2025-05-28',
    file: null,
    fileType: null,
    isOwn: false
  },
  {
    id: 'seed-3',
    type: 'Luminaria danada',
    user: 'Jose Mora',
    desc: 'Tres postes de luz sin funcionar en el pasaje peatonal. La zona queda completamente oscura de noche.',
    location: 'Pasaje Peatonal Norte, entre calles 8 y 10',
    status: 'Resuelto',
    date: '2025-05-26',
    file: null,
    fileType: null,
    isOwn: false
  }
];

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function switchView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function setActiveNav(id) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(id);
  if (btn) btn.classList.add('active');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  if (!email || !password) {
    showToast('Por favor completa todos los campos');
    return;
  }
  const name = localStorage.getItem('fixly_name') || email.split('@')[0];
  const phone = localStorage.getItem('fixly_phone') || '';
  currentUser = { email, name, phone };
  localStorage.setItem('fixly_user', JSON.stringify(currentUser));
  // Siempre mostrar términos al iniciar sesión
  showScreen('screen-terms-1');
}

function doRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass = document.getElementById('reg-password').value;
  const pass2 = document.getElementById('reg-password2').value;
  if (!name || !email || !pass) {
    showToast('Por favor completa los campos requeridos');
    return;
  }
  if (pass !== pass2) {
    showToast('Las contrasenas no coinciden');
    return;
  }
  localStorage.setItem('fixly_name', name);
  localStorage.setItem('fixly_phone', phone);
  showToast('Cuenta creada exitosamente');
  setTimeout(() => showScreen('screen-login'), 1500);
}

function sendRecoverCode() {
  const contact = document.getElementById('recover-contact').value.trim();
  if (!contact) {
    showToast('Ingresa tu correo o telefono');
    return;
  }
  showToast('Codigo enviado a ' + contact);
  setTimeout(() => showScreen('screen-verify-code'), 1500);
}

function verifyCode() {
  const code = document.getElementById('verify-code').value.trim();
  if (code.length < 4) {
    showToast('Ingresa el codigo completo');
    return;
  }
  showToast('Codigo verificado');
  setTimeout(() => showScreen('screen-new-password'), 1200);
}

function saveNewPassword() {
  const p1 = document.getElementById('new-pass').value;
  const p2 = document.getElementById('new-pass2').value;
  if (!p1 || p1 !== p2) {
    showToast('Las contrasenas no coinciden');
    return;
  }
  showToast('Contrasena actualizada');
  setTimeout(() => showScreen('screen-login'), 1500);
}

function toggleAcceptBtn() {
  const checked = document.getElementById('terms-checkbox').checked;
  document.getElementById('btn-accept-terms').disabled = !checked;
}

function acceptTerms() {
  localStorage.setItem('fixly_terms', '1');
  initApp();
  showScreen('screen-home');
}

function doLogout() {
  currentUser = null;
  reports = [];
  uploadedFile = null;
  showScreen('screen-login');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
}

function initApp() {
  const saved = JSON.parse(localStorage.getItem('fixly_reports') || '[]');
  reports = [...seedReports, ...saved];
  updateProfileUI();
  updateStats();
  renderReports();
  renderNotifications();
  const hour = new Date().getHours();
  let greeting = 'Hola';
  if (hour >= 6 && hour < 12) greeting = 'Buenos días ☀️';
  else if (hour >= 12 && hour < 19) greeting = 'Buenas tardes 🌤️';
  else greeting = 'Buenas noches 🌙';
  document.getElementById('greeting-text').textContent = greeting;
  if (localStorage.getItem('fixly_dark') === '1') {
    document.body.classList.add('dark');
    document.getElementById('dark-mode-toggle').checked = true;
  }
}

function updateProfileUI() {
  if (!currentUser) return;
  const name = currentUser.name || 'Usuario';
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('avatar-initials').textContent = initials;
  document.getElementById('profile-initials').textContent = initials;
  document.getElementById('profile-name').textContent = name;
  const nameDisplay = document.getElementById('profile-name-display');
  if (nameDisplay) nameDisplay.textContent = name;
  document.getElementById('profile-email').textContent = currentUser.email;
  document.getElementById('profile-phone').textContent = currentUser.phone || 'No registrado';
  document.getElementById('profile-location').textContent = currentUser.location || 'No registrada';
  const myReports = reports.filter(r => r.isOwn).length;
  document.getElementById('profile-reports').textContent = myReports;
}

function updateStats() {
  const myReports = reports.filter(r => r.isOwn);
  const resolved = myReports.filter(r => r.status === 'Resuelto').length;
  const sent = myReports.length;
  document.getElementById('stat-sent').textContent = sent;
  document.getElementById('stat-resolved').textContent = resolved;
}

function checkCustomType() {
  const val = document.getElementById('report-type').value;
  document.getElementById('custom-type-group').style.display = val === 'Otro' ? 'flex' : 'none';
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  uploadedFile = { name: file.name, type: file.type };
  const area = document.getElementById('file-preview-area');
  if (file.type.startsWith('image/')) {
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedFile.dataUrl = e.target.result;
      area.innerHTML = `<img src="${e.target.result}" class="file-preview-img" alt="Vista previa" /><p style="font-size:12px;color:var(--text-muted);margin-top:6px">${file.name}</p>`;
    };
    reader.readAsDataURL(file);
  } else {
    const label = getFileLabel(file.type);
    area.innerHTML = `<span class="file-type-label">${label}</span><p style="font-size:13px;color:var(--text-muted);margin-top:6px">${file.name}</p>`;
  }
}

function getFileLabel(mimeType) {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'DOC';
  if (mimeType.includes('image')) return 'IMG';
  if (mimeType.includes('video')) return 'VID';
  return 'FILE';
}

function submitReport() {
  const typeSelect = document.getElementById('report-type').value;
  const customType = document.getElementById('custom-type').value.trim();
  const desc = document.getElementById('report-desc').value.trim();
  const location = document.getElementById('report-location').value.trim();
  const type = typeSelect === 'Otro' ? (customType || 'Otro') : typeSelect;
  if (!type) { showToast('Selecciona el tipo de problema'); return; }
  if (!desc) { showToast('Escribe una descripcion'); return; }
  if (!location) { showToast('Indica la ubicacion'); return; }
  const report = {
    id: 'r-' + Date.now(),
    type,
    user: currentUser.name,
    desc,
    location,
    status: 'Pendiente',
    date: new Date().toISOString().split('T')[0],
    file: uploadedFile ? uploadedFile.name : null,
    fileType: uploadedFile ? uploadedFile.type : null,
    fileDataUrl: uploadedFile ? uploadedFile.dataUrl : null,
    isOwn: true
  };
  reports.unshift(report);
  saveReports();
  updateStats();
  renderReports();
  updateProfileUI();
  document.getElementById('report-type').value = '';
  document.getElementById('report-desc').value = '';
  document.getElementById('report-location').value = '';
  document.getElementById('custom-type').value = '';
  document.getElementById('custom-type-group').style.display = 'none';
  document.getElementById('file-preview-area').innerHTML = `<span class="upload-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg></span><p>Toca para adjuntar imagen o archivo</p>`;
  document.getElementById('report-file').value = '';
  uploadedFile = null;
  showToast('Reporte enviado exitosamente');
  setTimeout(() => {
    switchView('view-inicio');
    setActiveNav('nav-inicio');
  }, 1200);
}

function renderReports() {
  const container = document.getElementById('reports-list');
  container.innerHTML = '';
  if (reports.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:30px 0;font-size:14px">No hay reportes aun. Se el primero en reportar.</p>';
    return;
  }
  reports.forEach(r => {
    const card = document.createElement('div');
    card.className = 'report-card';
    card.id = 'card-' + r.id;
    const statusClass = {
      'Pendiente': 'status-pendiente',
      'En revision': 'status-revision',
      'Resuelto': 'status-resuelto'
    }[r.status] || 'status-pendiente';
    let mediaHTML = '';
    if (r.fileDataUrl && r.fileType && r.fileType.startsWith('image/')) {
      mediaHTML = `<img src="${r.fileDataUrl}" class="report-image" alt="Evidencia" />`;
    } else if (r.file) {
      const label = getFileLabel(r.fileType || '');
      mediaHTML = `<div class="report-file-icon"><span class="file-type-label">${label}</span> ${r.file}</div>`;
    }
    const actionsHTML = r.isOwn ? `<div class="report-actions"><button class="btn-edit" onclick="openEditModal('${r.id}')">Editar</button><button class="btn-delete" onclick="deleteReport('${r.id}')">Eliminar</button></div>` : '';
    card.innerHTML = `
      <div class="report-card-header">
        <span class="report-type-badge">${r.type}</span>
        <span class="report-status ${statusClass}">${r.status}</span>
      </div>
      <div class="report-user">${r.user} &middot; ${r.date}</div>
      <div class="report-desc">${r.desc}</div>
      <div class="report-location">${r.location}</div>
      ${mediaHTML}
      ${actionsHTML}
    `;
    container.appendChild(card);
  });
}

function deleteReport(id) {
  reports = reports.filter(r => r.id !== id);
  saveReports();
  updateStats();
  renderReports();
  updateProfileUI();
  showToast('Reporte eliminado');
}

function openEditModal(id) {
  const r = reports.find(r => r.id === id);
  if (!r) return;
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-type').value = r.type;
  document.getElementById('edit-desc').value = r.desc;
  document.getElementById('edit-location').value = r.location;
  document.getElementById('edit-status').value = r.status;
  document.getElementById('edit-modal').style.display = 'flex';
}

function closeEditModal() {
  document.getElementById('edit-modal').style.display = 'none';
}

function saveEdit() {
  const id = document.getElementById('edit-id').value;
  const idx = reports.findIndex(r => r.id === id);
  if (idx === -1) return;
  reports[idx].type = document.getElementById('edit-type').value;
  reports[idx].desc = document.getElementById('edit-desc').value.trim();
  reports[idx].location = document.getElementById('edit-location').value.trim();
  reports[idx].status = document.getElementById('edit-status').value;
  saveReports();
  updateStats();
  renderReports();
  closeEditModal();
  showToast('Reporte actualizado');
}

function saveReports() {
  const ownReports = reports.filter(r => r.isOwn);
  localStorage.setItem('fixly_reports', JSON.stringify(ownReports));
}

const notifData = [
  { icon: 'check', title: 'Reporte resuelto', body: 'Tu reporte de "Luminaria danada" fue marcado como resuelto.', time: 'Hace 2 horas', unread: true },
  { icon: 'search', title: 'En revision', body: 'Tu reporte de "Basura" esta siendo revisado por el equipo municipal.', time: 'Hace 5 horas', unread: true },
  { icon: 'info', title: 'Bienvenido a Fixly', body: 'Gracias por unirte. Juntos mejoramos nuestra comunidad.', time: 'Ayer', unread: true },
  { icon: 'alert', title: 'Nuevo reporte cercano', body: 'Se reporto un dano vial cerca de tu zona.', time: 'Hace 2 dias', unread: false },
  { icon: 'star', title: 'Reporte destacado', body: 'Tu reporte de "Basura" fue marcado como importante por la comunidad.', time: 'Hace 3 dias', unread: false }
];

const notifIcons = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
};

function renderNotifications() {
  const container = document.getElementById('notif-list');
  container.innerHTML = '';
  notifData.forEach(n => {
    const item = document.createElement('div');
    item.className = 'notif-item' + (n.unread ? ' unread' : '');
    item.innerHTML = `
      <span class="notif-icon">${notifIcons[n.icon] || notifIcons.info}</span>
      <div class="notif-content">
        <div class="notif-title">${n.title}</div>
        <div class="notif-body">${n.body}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    `;
    container.appendChild(item);
  });
  const unreadCount = notifData.filter(n => n.unread).length;
  document.getElementById('notif-count').textContent = unreadCount;
}

function changePassword() {
  const current = document.getElementById('sec-current').value;
  const newPass = document.getElementById('sec-new').value;
  const confirm = document.getElementById('sec-confirm').value;
  if (!current || !newPass) { showToast('Completa todos los campos'); return; }
  if (newPass !== confirm) { showToast('Las contrasenas no coinciden'); return; }
  if (newPass.length < 6) { showToast('La contrasena debe tener al menos 6 caracteres'); return; }
  document.getElementById('sec-current').value = '';
  document.getElementById('sec-new').value = '';
  document.getElementById('sec-confirm').value = '';
  showToast('Contrasena actualizada');
}

function toggleDarkMode() {
  const isDark = document.getElementById('dark-mode-toggle').checked;
  document.body.classList.toggle('dark', isDark);
  localStorage.setItem('fixly_dark', isDark ? '1' : '0');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

document.getElementById('edit-modal').addEventListener('click', function(e) {
  if (e.target === this) closeEditModal();
});

document.getElementById('edit-name-modal').addEventListener('click', function(e) {
  if (e.target === this) closeEditName();
});

document.getElementById('edit-phone-modal').addEventListener('click', function(e) {
  if (e.target === this) closeEditPhone();
});

document.getElementById('edit-location-modal').addEventListener('click', function(e) {
  if (e.target === this) closeEditLocation();
});

function openEditLocation() {
  document.getElementById('edit-location-input').value = currentUser ? (currentUser.location || '') : '';
  document.getElementById('edit-location-modal').style.display = 'flex';
}

function closeEditLocation() {
  document.getElementById('edit-location-modal').style.display = 'none';
}

function saveEditLocation() {
  const newLocation = document.getElementById('edit-location-input').value.trim();
  if (!newLocation) { showToast('Escribe tu ubicación'); return; }
  currentUser.location = newLocation;
  localStorage.setItem('fixly_location', newLocation);
  localStorage.setItem('fixly_user', JSON.stringify(currentUser));
  updateProfileUI();
  closeEditLocation();
  showToast('Ubicación actualizada');
}

function openEditPhone() {
  document.getElementById('edit-phone-input').value = currentUser ? (currentUser.phone || '') : '';
  document.getElementById('edit-phone-modal').style.display = 'flex';
}

function closeEditPhone() {
  document.getElementById('edit-phone-modal').style.display = 'none';
}

function saveEditPhone() {
  const newPhone = document.getElementById('edit-phone-input').value.trim();
  if (!newPhone) { showToast('Escribe un número de teléfono'); return; }
  currentUser.phone = newPhone;
  localStorage.setItem('fixly_phone', newPhone);
  localStorage.setItem('fixly_user', JSON.stringify(currentUser));
  updateProfileUI();
  closeEditPhone();
  showToast('Teléfono actualizado');
}

function openEditName() {
  document.getElementById('edit-name-input').value = currentUser ? currentUser.name : '';
  document.getElementById('edit-name-modal').style.display = 'flex';
}

function closeEditName() {
  document.getElementById('edit-name-modal').style.display = 'none';
}

function saveEditName() {
  const newName = document.getElementById('edit-name-input').value.trim();
  if (!newName) { showToast('Escribe un nombre'); return; }
  currentUser.name = newName;
  localStorage.setItem('fixly_name', newName);
  localStorage.setItem('fixly_user', JSON.stringify(currentUser));
  updateProfileUI();
  closeEditName();
  showToast('Nombre actualizado');
}

window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('fixly_user');
  if (saved) {
    try {
      currentUser = JSON.parse(saved);
      initApp();
      showScreen('screen-home');
    } catch {
      showScreen('screen-login');
    }
  }
});
