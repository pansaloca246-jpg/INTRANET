/* ============================================================
   INTRANET CENTRO ESTUDIANTIL — app.js
   Modular SPA with localStorage persistence
   ============================================================ */

'use strict';

/* ════════════════════════════════════════════════════════════
   1. CONFIGURATION
   ════════════════════════════════════════════════════════════ */
const Config = {
  STORAGE_PREFIX: 'intranet_',
  SESSION_KEY: 'intranet_session',
  THEME_KEY: 'intranet_theme',

  CREDENTIALS: [
    { email: 'admin@escuela.edu',      password: 'admin123',      role: 'admin',      name: 'Administrador General', avatar: 'admin_panel_settings' },
    { email: 'docente@escuela.edu',     password: 'docente123',    role: 'docente',    name: 'Docente Ciencias A',     avatar: 'person' },
    { email: 'estudiante@escuela.edu',  password: 'estudiante123', role: 'estudiante', name: 'Estudiante Primaria 01',  avatar: 'school' }
  ],

  SUBJECTS: ['Matemáticas', 'Ciencias Naturales', 'Lengua y Literatura', 'Historia', 'Inglés'],
  PERIODS: ['Periodo 1', 'Periodo 2', 'Periodo 3'],

  STUDENT_NAMES: [
    'Estudiante Primaria 01', 'Estudiante Primaria 02', 'Estudiante Primaria 03', 'Estudiante Primaria 04', 'Estudiante Primaria 05',
    'Estudiante Primaria 06', 'Estudiante Primaria 07', 'Estudiante Primaria 08', 'Estudiante Primaria 09', 'Estudiante Primaria 10',
    'Estudiante Primaria 11', 'Estudiante Primaria 12', 'Estudiante Primaria 13', 'Estudiante Primaria 14', 'Estudiante Primaria 15'
  ],

  TEACHER_NAMES: [
    { name: 'Docente Ciencias A',     subjects: ['Matemáticas', 'Ciencias Naturales'] },
    { name: 'Docente Humanidades B',  subjects: ['Lengua y Literatura'] },
    { name: 'Docente Historia C',     subjects: ['Historia'] },
    { name: 'Docente Idiomas D',      subjects: ['Inglés'] },
    { name: 'Docente Ciencias E',     subjects: ['Ciencias Naturales', 'Matemáticas'] }
  ]
};

/* ════════════════════════════════════════════════════════════
   2. STORAGE SERVICE
   ════════════════════════════════════════════════════════════ */
const StorageService = {
  get(key) {
    try {
      const raw = localStorage.getItem(Config.STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  set(key, data) {
    try {
      localStorage.setItem(Config.STORAGE_PREFIX + key, JSON.stringify(data));
    } catch (e) {
      console.error('StorageService.set error:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(Config.STORAGE_PREFIX + key);
  },

  clear() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(Config.STORAGE_PREFIX));
    keys.forEach(k => localStorage.removeItem(k));
  },

  /** Populate seed data if first launch */
  seedIfEmpty() {
    if (this.get('seeded')) return;

    // ── Users ──
    const users = [];
    let uid = 1;

    // Admin
    users.push({ id: uid++, name: 'Administrador General', email: 'admin@escuela.edu', role: 'admin', status: 'active', avatar: 'admin_panel_settings' });

    // Teachers
    Config.TEACHER_NAMES.forEach(t => {
      users.push({ id: uid++, name: t.name, email: t.name.toLowerCase().replace(/ /g, '.') + '@escuela.edu', role: 'docente', status: 'active', avatar: 'person', subjects: t.subjects });
    });

    // Students
    Config.STUDENT_NAMES.forEach(s => {
      users.push({ id: uid++, name: s, email: s.toLowerCase().replace(/ /g, '.') + '@escuela.edu', role: 'estudiante', status: 'active', avatar: 'school' });
    });

    this.set('users', users);

    // ── Grades ──
    const grades = [];
    const studentUsers = users.filter(u => u.role === 'estudiante');
    studentUsers.forEach(student => {
      Config.SUBJECTS.forEach(subject => {
        Config.PERIODS.forEach(period => {
          grades.push({
            id: Date.now() + Math.random(),
            studentId: student.id,
            studentName: student.name,
            subject,
            period,
            grade: Math.floor(Math.random() * 51) + 50 // 50-100
          });
        });
      });
    });
    this.set('grades', grades);

    // ── Attendance ──
    const attendance = [];
    const statuses = ['presente', 'presente', 'presente', 'presente', 'presente', 'presente', 'presente', 'ausente', 'tardanza', 'justificado'];
    const today = new Date();
    for (let d = 0; d < 20; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - d);
      if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends
      const dateStr = date.toISOString().split('T')[0];
      studentUsers.forEach(student => {
        Config.SUBJECTS.forEach(subject => {
          attendance.push({
            id: `${dateStr}_${student.id}_${subject}`,
            studentId: student.id,
            studentName: student.name,
            subject,
            date: dateStr,
            status: statuses[Math.floor(Math.random() * statuses.length)]
          });
        });
      });
    }
    this.set('attendance', attendance);

    // ── Announcements ──
    const announcements = [
      { id: 1, title: 'Inicio del Periodo Lectivo 2026',   content: 'Damos la bienvenida a toda la comunidad educativa al nuevo año escolar. Las clases inician el lunes 17 de agosto.', priority: 'alta',   target: 'todos',       date: '2026-08-01', author: 'Dirección' },
      { id: 2, title: 'Reunión de padres de familia',       content: 'Se convoca a reunión general de padres de familia el viernes 21 de agosto a las 15:00 hrs en el auditorio principal.', priority: 'media',  target: 'todos',       date: '2026-08-05', author: 'Dirección' },
      { id: 3, title: 'Capacitación docente — TIC',         content: 'Taller de herramientas digitales para el aula. Obligatorio para todo el cuerpo docente. Sábado 22 de agosto, 9:00-13:00.', priority: 'alta',   target: 'docentes',    date: '2026-08-08', author: 'Coordinación Académica' },
      { id: 4, title: 'Entrega de uniformes escolares',     content: 'Los uniformes estarán disponibles para recoger en la administración a partir del 18 de agosto.', priority: 'info',   target: 'estudiantes', date: '2026-08-10', author: 'Administración' },
      { id: 5, title: 'Horario de biblioteca actualizado',  content: 'La biblioteca estará abierta de lunes a viernes de 7:00 a 17:00 hrs. Se requiere credencial vigente.', priority: 'info',   target: 'todos',       date: '2026-08-12', author: 'Biblioteca' }
    ];
    this.set('announcements', announcements);

    // ── Teacher notices ──
    const notices = [
      { id: 1, title: 'Entrega de planeaciones',     content: 'Recordatorio: las planeaciones del primer bimestre deben entregarse antes del 25 de agosto.', date: '2026-08-10', author: 'Coordinación' },
      { id: 2, title: 'Junta de academia',            content: 'Junta de academia de ciencias el miércoles 19 a las 13:00 en sala de maestros.', date: '2026-08-12', author: 'Subdirección' }
    ];
    this.set('notices', notices);

    this.set('seeded', true);
  }
};

/* ════════════════════════════════════════════════════════════
   3. AUTH SERVICE
   ════════════════════════════════════════════════════════════ */
const AuthService = {
  login(email, password) {
    const cred = Config.CREDENTIALS.find(c => c.email === email && c.password === password);
    if (!cred) return null;

    const token = crypto.randomUUID ? crypto.randomUUID() : 'tok-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    const session = { token, email: cred.email, name: cred.name, role: cred.role, avatar: cred.avatar, loginAt: new Date().toISOString() };
    sessionStorage.setItem(Config.SESSION_KEY, JSON.stringify(session));
    // Also persist to localStorage so refresh works even if sessionStorage is cleared
    localStorage.setItem(Config.SESSION_KEY, JSON.stringify(session));
    return session;
  },

  logout() {
    sessionStorage.removeItem(Config.SESSION_KEY);
    localStorage.removeItem(Config.SESSION_KEY);
  },

  getCurrentUser() {
    try {
      const raw = sessionStorage.getItem(Config.SESSION_KEY) || localStorage.getItem(Config.SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  isAuthenticated() {
    return !!this.getCurrentUser();
  },

  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }
};

/* ════════════════════════════════════════════════════════════
   4. STATE MANAGER
   ════════════════════════════════════════════════════════════ */
const State = {
  _data: {
    currentView: 'dashboard',
    sidebarOpen: false
  },
  _listeners: [],

  get(key) {
    return key ? this._data[key] : { ...this._data };
  },

  set(partial) {
    Object.assign(this._data, partial);
    this._listeners.forEach(fn => fn(this._data));
  },

  subscribe(fn) {
    this._listeners.push(fn);
    return () => { this._listeners = this._listeners.filter(l => l !== fn); };
  }
};

/* ════════════════════════════════════════════════════════════
   5. UI UTILITIES
   ════════════════════════════════════════════════════════════ */
const UI = {
  /* ── Toast ── */
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: '✅', danger: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `<span class="toast__icon">${icons[type] || 'ℹ️'}</span><span>${this.escapeHTML(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3500);
  },

  /* ── Modal ── */
  openModal(title, contentHTML, footerHTML = '') {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-overlay" id="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal">
          <div class="modal__header">
            <h2 class="modal__title" id="modal-title">${this.escapeHTML(title)}</h2>
            <button class="modal__close" id="modal-close-btn" aria-label="Cerrar modal">&times;</button>
          </div>
          <div class="modal__body">${contentHTML}</div>
          ${footerHTML ? `<div class="modal__footer">${footerHTML}</div>` : ''}
        </div>
      </div>`;
    // Focus trap basics
    const closeBtn = document.getElementById('modal-close-btn');
    const overlay = document.getElementById('modal-overlay');
    closeBtn.focus();
    closeBtn.addEventListener('click', () => this.closeModal());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) this.closeModal(); });
    document.addEventListener('keydown', this._modalEscHandler);
  },

  closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
    document.removeEventListener('keydown', this._modalEscHandler);
  },

  _modalEscHandler(e) {
    if (e.key === 'Escape') UI.closeModal();
  },

  /* ── Theme ── */
  initTheme() {
    const saved = localStorage.getItem(Config.THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(Config.THEME_KEY, next);
    // Update toggle icon
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
  },

  getThemeIcon() {
    const current = document.documentElement.getAttribute('data-theme');
    return current === 'dark' ? '☀️' : '🌙';
  },

  /* ── Sidebar Mobile ── */
  toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    if (!sidebar) return;
    const isOpen = sidebar.classList.contains('open');
    sidebar.classList.toggle('open', !isOpen);
    if (overlay) overlay.classList.toggle('active', !isOpen);
    State.set({ sidebarOpen: !isOpen });
  },

  closeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    State.set({ sidebarOpen: false });
  },

  /* ── Helpers ── */
  escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  parseMarkdown(str) {
    if (!str) return '';
    // Primero escapamos el HTML para evitar XSS
    let html = this.escapeHTML(str);

    // Negritas: **texto**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Itálicas: *texto*
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Enlaces: [texto](url) - Sanitizamos la URL para que empiece con http/https/mailto o ruta local
    html = html.replace(/\[(.*?)\]\((https?:\/\/.*?|mailto:.*?|#.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; color: var(--color-primary);">$1</a>');

    // Listas: - elemento
    // Divide por saltos de línea, procesa las líneas que comiencen con "-"
    const lines = html.split('\n');
    let inList = false;
    const processedLines = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ')) {
        const itemContent = trimmed.substring(2);
        if (!inList) {
          inList = true;
          return '<ul><li>' + itemContent + '</li>';
        }
        return '<li>' + itemContent + '</li>';
      } else {
        if (inList) {
          inList = false;
          return '</ul>' + line;
        }
        return line;
      }
    });
    if (inList) {
      processedLines.push('</ul>');
    }

    return processedLines.join('<br>');
  },

  formatDate(dateStr) {
    try {
      const d = new Date(dateStr + 'T12:00:00');
      return d.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch { return dateStr; }
  },

  formatDateShort(dateStr) {
    try {
      const d = new Date(dateStr + 'T12:00:00');
      return d.toLocaleDateString('es-MX', { month: 'short', day: 'numeric' });
    } catch { return dateStr; }
  },

  todayStr() {
    return new Date().toISOString().split('T')[0];
  }
};

/* ════════════════════════════════════════════════════════════
   6. ROUTER / VIEW DISPATCHER
   ════════════════════════════════════════════════════════════ */
const Router = {
  _routes: {},

  register(name, renderFn) {
    this._routes[name] = renderFn;
  },

  navigate(view) {
    if (!AuthService.isAuthenticated() && view !== 'login') {
      this.navigate('login');
      return;
    }
    State.set({ currentView: view });
    UI.closeSidebar();
    this.render();
  },

  render() {
    const view = State.get('currentView');
    if (!AuthService.isAuthenticated()) {
      Components.LoginView.render();
      return;
    }
    const app = document.getElementById('app');
    if (!app) return;

    const user = AuthService.getCurrentUser();

    // Build shell if not present
    if (!document.querySelector('.app-layout')) {
      app.innerHTML = `
        <div class="sidebar-overlay" id="sidebar-overlay"></div>
        <div class="app-layout">
          <aside class="sidebar" id="sidebar" role="navigation" aria-label="Menú principal"></aside>
          <header class="app-header" role="banner" id="app-header"></header>
          <main class="app-main" id="main-content" role="main" tabindex="-1"></main>
        </div>`;
      // Bind sidebar overlay
      document.getElementById('sidebar-overlay').addEventListener('click', () => UI.closeSidebar());
    }

    Components.Sidebar.render(user);
    Components.Header.render(user);

    // Render the active view in main
    const main = document.getElementById('main-content');
    if (!main) return;

    const renderFn = this._routes[view];
    if (renderFn) {
      renderFn(main, user);
    } else {
      // Default to dashboard
      const dashboardFn = this._routes['dashboard'];
      if (dashboardFn) dashboardFn(main, user);
    }

    // Update active nav link
    document.querySelectorAll('.sidebar__link').forEach(link => {
      link.classList.toggle('active', link.dataset.view === view);
    });
  }
};

/* ════════════════════════════════════════════════════════════
   7. COMPONENTS
   ════════════════════════════════════════════════════════════ */
const Components = {};

/* ── 7.1 LOGIN VIEW ──────────────────────────────────────── */
Components.LoginView = {
  render() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div class="login-wrapper">
        <div class="login-card" role="form" aria-labelledby="login-heading">
          <div class="login-card__logo">
            <span class="material-symbols-outlined" style="font-size: 3.5rem; color: var(--color-primary); margin-bottom: 0.5rem;" aria-hidden="true">school</span>
            <h1 id="login-heading">Centro Estudiantil</h1>
            <p>Inicia sesión para acceder al portal</p>
          </div>
          <form class="login-form" id="login-form" novalidate>
            <div class="form-group">
              <label for="login-email">Correo electrónico</label>
              <input type="email" id="login-email" class="form-input" placeholder="usuario@escuela.edu" required autocomplete="email" aria-required="true">
            </div>
            <div class="form-group">
              <label for="login-password">Contraseña</label>
              <input type="password" id="login-password" class="form-input" placeholder="••••••••" required autocomplete="current-password" aria-required="true">
            </div>
            <div class="login-error" id="login-error" role="alert">Credenciales incorrectas. Intenta de nuevo.</div>
            <button type="submit" class="btn btn--primary btn--block" id="login-submit-btn">
              <span class="material-symbols-outlined" style="color: inherit; margin-right: 0.25rem;">login</span> Iniciar Sesión
            </button>
          </form>
          <details class="login-credentials-help">
            <summary><span class="material-symbols-outlined" style="font-size: 1.1rem;">vpn_key</span> Credenciales de prueba</summary>
            <table>
              <thead><tr><th>Rol</th><th>Email</th><th>Contraseña</th></tr></thead>
              <tbody>
                <tr><td>Admin</td><td>admin@escuela.edu</td><td>admin123</td></tr>
                <tr><td>Docente</td><td>docente@escuela.edu</td><td>docente123</td></tr>
                <tr><td>Estudiante</td><td>estudiante@escuela.edu</td><td>estudiante123</td></tr>
              </tbody>
            </table>
          </details>
        </div>
      </div>`;

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const errorEl = document.getElementById('login-error');

      if (!email || !password) {
        errorEl.textContent = 'Por favor completa todos los campos.';
        errorEl.classList.add('visible');
        return;
      }

      const session = AuthService.login(email, password);
      if (session) {
        UI.toast(`¡Bienvenido/a, ${session.name}!`, 'success');
        Router.navigate('dashboard');
      } else {
        errorEl.textContent = 'Credenciales incorrectas. Intenta de nuevo.';
        errorEl.classList.add('visible');
        // Re-trigger shake animation
        errorEl.style.animation = 'none';
        errorEl.offsetHeight; // force reflow
        errorEl.style.animation = '';
      }
    });

    // Focus first input
    setTimeout(() => document.getElementById('login-email')?.focus(), 100);
  }
};

/* ── 7.2 SIDEBAR ─────────────────────────────────────────── */
Components.Sidebar = {
  getNavItems(role) {
    const common = [
      { icon: 'home', label: 'Dashboard', view: 'dashboard' },
      { icon: 'smart_toy', label: 'Asistente IA', view: 'ai-assistant' }
    ];
    const byRole = {
      admin: [
        { icon: 'group', label: 'Gestión de Usuarios', view: 'users' },
        { icon: 'campaign', label: 'Comunicados', view: 'announcements' },
        { icon: 'analytics', label: 'Métricas / KPIs', view: 'kpis' }
      ],
      docente: [
        { icon: 'rule', label: 'Control de Asistencia', view: 'attendance' },
        { icon: 'edit_document', label: 'Calificaciones', view: 'gradebook' },
        { icon: 'assignment', label: 'Tablón de Avisos', view: 'noticeboard' }
      ],
      estudiante: [
        { icon: 'badge', label: 'Mi Boleta', view: 'reportcard' },
        { icon: 'calendar_month', label: 'Mi Asistencia', view: 'myattendance' },
        { icon: 'notifications', label: 'Avisos', view: 'feed' }
      ]
    };
    return [...common, ...(byRole[role] || [])];
  },

  render(user) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const items = this.getNavItems(user.role);
    const currentView = State.get('currentView');

    const roleLabels = { admin: 'Administrador', docente: 'Docente', estudiante: 'Estudiante / Familia' };

    sidebar.innerHTML = `
      <div class="sidebar__brand">
        <span class="material-symbols-outlined sidebar__brand-icon" style="color: var(--color-secondary);" aria-hidden="true">school</span>
        <span class="sidebar__brand-text">Centro Estudiantil</span>
      </div>
      <nav class="sidebar__nav" aria-label="Navegación principal">
        <div class="sidebar__section-title">Menú</div>
        ${items.map(item => `
          <button class="sidebar__link${item.view === currentView ? ' active' : ''}"
                  data-view="${item.view}"
                  aria-current="${item.view === currentView ? 'page' : 'false'}"
                  id="nav-${item.view}">
            <span class="material-symbols-outlined sidebar__link-icon" aria-hidden="true">${item.icon}</span>
            <span>${item.label}</span>
          </button>
        `).join('')}
      </nav>
      <div class="sidebar__user-info">
        <div class="sidebar__user-avatar" aria-hidden="true">
          <span class="material-symbols-outlined" style="margin:0; font-size:1.5rem; color:var(--text-sidebar)">${user.avatar}</span>
        </div>
        <div class="sidebar__user-details">
          <div class="sidebar__user-name">${UI.escapeHTML(user.name)}</div>
          <div class="sidebar__user-role">${roleLabels[user.role] || user.role}</div>
        </div>
      </div>`;

    // Bind nav clicks
    sidebar.querySelectorAll('.sidebar__link').forEach(btn => {
      btn.addEventListener('click', () => Router.navigate(btn.dataset.view));
    });
  }
};

/* ── 7.3 HEADER ──────────────────────────────────────────── */
Components.Header = {
  render(user) {
    const header = document.getElementById('app-header');
    if (!header) return;

    const viewTitles = {
      dashboard: 'Dashboard',
      users: 'Gestión de Usuarios',
      announcements: 'Comunicados',
      kpis: 'Métricas del Centro',
      attendance: 'Control de Asistencia',
      gradebook: 'Registro de Calificaciones',
      noticeboard: 'Tablón de Avisos',
      reportcard: 'Mi Boleta de Calificaciones',
      myattendance: 'Mi Historial de Asistencia',
      feed: 'Avisos Institucionales'
    };

    const currentView = State.get('currentView');

    // Adapt dark/light toggle icon
    const themeIcon = UI.getThemeIcon() === '☀️' ? 'light_mode' : 'dark_mode';

    header.innerHTML = `
      <div style="display:flex;align-items:center;gap:var(--space-sm)">
        <button class="sidebar-toggle" id="sidebar-toggle-btn" aria-label="Abrir menú de navegación" aria-expanded="false">
          <span class="material-symbols-outlined" style="margin:0">menu</span>
        </button>
        <h2 class="app-header__title">${viewTitles[currentView] || 'Dashboard'}</h2>
      </div>
      <div class="app-header__actions">
        <button class="theme-toggle" id="theme-toggle-btn" aria-label="Cambiar tema claro/oscuro" title="Cambiar tema">
          <span class="material-symbols-outlined" style="margin:0">${themeIcon}</span>
        </button>
        <button class="btn-logout" id="logout-btn" aria-label="Cerrar sesión">
          <span class="material-symbols-outlined">logout</span>
          <span>Salir</span>
        </button>
      </div>`;

    document.getElementById('sidebar-toggle-btn').addEventListener('click', () => UI.toggleSidebar());
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      UI.toggleTheme();
      const themeIconSpan = document.querySelector('#theme-toggle-btn .material-symbols-outlined');
      if (themeIconSpan) {
        themeIconSpan.textContent = UI.getThemeIcon() === '☀️' ? 'light_mode' : 'dark_mode';
      }
    });
    document.getElementById('logout-btn').addEventListener('click', () => {
      AuthService.logout();
      UI.toast('Sesión cerrada correctamente', 'info');
      Router.navigate('login');
    });
  }
};

/* ── 7.4 ADMIN: DASHBOARD ───────────────────────────────── */
Components.AdminDashboard = {
  render(container) {
    const users = StorageService.get('users') || [];
    const announcements = StorageService.get('announcements') || [];
    const attendance = StorageService.get('attendance') || [];

    const students = users.filter(u => u.role === 'estudiante');
    const teachers = users.filter(u => u.role === 'docente');

    // Today's attendance
    const todayStr = UI.todayStr();
    const todayAttendance = attendance.filter(a => a.date === todayStr);
    const todayPresent = todayAttendance.filter(a => a.status === 'presente').length;
    const todayTotal = todayAttendance.length;
    const attendancePercent = todayTotal > 0 ? Math.round((todayPresent / todayTotal) * 100) : 0;

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <!-- KPIs -->
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--primary animate-fade-in-up delay-1">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">school</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${students.length}</div>
              <div class="kpi-card__label">Total Alumnos</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--info animate-fade-in-up delay-2">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">person</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${teachers.length}</div>
              <div class="kpi-card__label">Total Docentes</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--success animate-fade-in-up delay-3">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">analytics</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${attendancePercent}%</div>
              <div class="kpi-card__label">Asistencia Hoy</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--warning animate-fade-in-up delay-4">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">campaign</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${announcements.length}</div>
              <div class="kpi-card__label">Comunicados</div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="dashboard-grid dashboard-grid--2col">
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">group</span> Usuarios Recientes</h3>
              <button class="btn btn--primary btn--sm" id="admin-goto-users">Ver todos</button>
            </div>
            <div class="table-wrapper">
              <table class="data-table" aria-label="Usuarios recientes">
                <thead><tr><th>Nombre</th><th>Rol</th><th>Estado</th></tr></thead>
                <tbody>
                  ${users.slice(0, 6).map(u => `
                    <tr>
                      <td>${UI.escapeHTML(u.name)}</td>
                      <td><span class="badge badge--${u.role === 'admin' ? 'danger' : u.role === 'docente' ? 'info' : 'primary'}">${u.role}</span></td>
                      <td><span class="status-dot status-dot--${u.status === 'active' ? 'active' : 'inactive'}"></span>${u.status === 'active' ? 'Activo' : 'Inactivo'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">campaign</span> Últimos Comunicados</h3>
              <button class="btn btn--primary btn--sm" id="admin-goto-announcements">Crear nuevo</button>
            </div>
            ${announcements.slice(0, 4).map(a => `
              <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-color);">
                <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:2px;">
                  <strong style="font-size:var(--font-size-sm)">${UI.escapeHTML(a.title)}</strong>
                  <span class="badge badge--${a.priority === 'alta' ? 'danger' : a.priority === 'media' ? 'warning' : 'info'}">${a.priority}</span>
                </div>
                <div style="font-size:var(--font-size-xs);color:var(--text-secondary);margin:0">${UI.parseMarkdown(a.content).substring(0, 100)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>`;

    document.getElementById('admin-goto-users')?.addEventListener('click', () => Router.navigate('users'));
    document.getElementById('admin-goto-announcements')?.addEventListener('click', () => Router.navigate('announcements'));
  }
};

/* ── 7.5 ADMIN: USER MANAGER ────────────────────────────── */
Components.UserManager = {
  _filter: '',
  _roleFilter: 'all',

  render(container) {
    const users = StorageService.get('users') || [];
    let filtered = users;
    if (this._roleFilter !== 'all') filtered = filtered.filter(u => u.role === this._roleFilter);
    if (this._filter) {
      const q = this._filter.toLowerCase();
      filtered = filtered.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">group</span> Gestión de Usuarios</h3>
            <button class="btn btn--primary btn--sm" id="add-user-btn">
              <span class="material-symbols-outlined">person_add</span> Nuevo Usuario
            </button>
          </div>
          <div class="filter-bar">
            <div class="search-wrapper">
              <span class="material-symbols-outlined search-wrapper__icon" aria-hidden="true">search</span>
              <input type="search" class="form-input" id="user-search" placeholder="Buscar por nombre o email…" value="${UI.escapeHTML(this._filter)}" style="padding-left:2.5rem" aria-label="Buscar usuario">
            </div>
            <select class="form-select" id="user-role-filter" aria-label="Filtrar por rol" style="max-width:180px">
              <option value="all"${this._roleFilter === 'all' ? ' selected' : ''}>Todos los roles</option>
              <option value="admin"${this._roleFilter === 'admin' ? ' selected' : ''}>Administrador</option>
              <option value="docente"${this._roleFilter === 'docente' ? ' selected' : ''}>Docente</option>
              <option value="estudiante"${this._roleFilter === 'estudiante' ? ' selected' : ''}>Estudiante</option>
            </select>
          </div>
          ${filtered.length === 0 ? `
            <div class="empty-state"><div class="material-symbols-outlined empty-state__icon">search</div><div class="empty-state__text">No se encontraron usuarios</div></div>
          ` : `
          <div class="table-wrapper">
            <table class="data-table" aria-label="Lista de usuarios">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(u => `
                  <tr>
                    <td>${u.id}</td>
                    <td style="font-weight:var(--font-weight-medium)">${UI.escapeHTML(u.name)}</td>
                    <td style="font-size:var(--font-size-xs);color:var(--text-secondary)">${UI.escapeHTML(u.email)}</td>
                    <td><span class="badge badge--${u.role === 'admin' ? 'danger' : u.role === 'docente' ? 'info' : 'primary'}">${u.role}</span></td>
                    <td>
                      <button class="btn btn--sm ${u.status === 'active' ? 'btn--success' : 'btn--danger'}" data-toggle-status="${u.id}" aria-label="${u.status === 'active' ? 'Desactivar' : 'Activar'} usuario">
                        <span class="status-dot status-dot--${u.status === 'active' ? 'active' : 'inactive'}"></span>
                        ${u.status === 'active' ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td>
                      <div style="display:flex;gap:var(--space-xs)">
                        <button class="btn btn--secondary btn--sm btn--icon" data-edit-user="${u.id}" aria-label="Editar usuario ${UI.escapeHTML(u.name)}" title="Editar">
                          <span class="material-symbols-outlined" style="margin:0">edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          `}
        </div>
      </div>`;

    // Bind events
    document.getElementById('add-user-btn')?.addEventListener('click', () => this.openUserModal());
    document.getElementById('user-search')?.addEventListener('input', (e) => {
      this._filter = e.target.value;
      this.render(container);
    });
    document.getElementById('user-role-filter')?.addEventListener('change', (e) => {
      this._roleFilter = e.target.value;
      this.render(container);
    });

    container.querySelectorAll('[data-toggle-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.toggleStatus);
        this.toggleStatus(id);
        this.render(container);
      });
    });

    container.querySelectorAll('[data-edit-user]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.editUser);
        const user = (StorageService.get('users') || []).find(u => u.id === id);
        if (user) this.openUserModal(user);
      });
    });
  },

  toggleStatus(userId) {
    const users = StorageService.get('users') || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = user.status === 'active' ? 'inactive' : 'active';
      StorageService.set('users', users);
      UI.toast(`Usuario ${user.name} ahora está ${user.status === 'active' ? 'activo' : 'inactivo'}`, user.status === 'active' ? 'success' : 'warning');
    }
  },

  openUserModal(existingUser = null) {
    const isEdit = !!existingUser;
    const title = isEdit ? 'Editar Usuario' : 'Nuevo Usuario';

    const content = `
      <form id="user-modal-form" class="login-form">
        <div class="form-group">
          <label class="form-label" for="modal-user-name">Nombre completo</label>
          <input class="form-input" type="text" id="modal-user-name" required value="${isEdit ? UI.escapeHTML(existingUser.name) : ''}" placeholder="Nombre Apellido">
        </div>
        <div class="form-group">
          <label class="form-label" for="modal-user-email">Correo electrónico</label>
          <input class="form-input" type="email" id="modal-user-email" required value="${isEdit ? UI.escapeHTML(existingUser.email) : ''}" placeholder="usuario@escuela.edu">
        </div>
        <div class="form-group">
          <label class="form-label" for="modal-user-role">Rol</label>
          <select class="form-select" id="modal-user-role" required>
            <option value="estudiante"${isEdit && existingUser.role === 'estudiante' ? ' selected' : ''}>Estudiante</option>
            <option value="docente"${isEdit && existingUser.role === 'docente' ? ' selected' : ''}>Docente</option>
            <option value="admin"${isEdit && existingUser.role === 'admin' ? ' selected' : ''}>Administrador</option>
          </select>
        </div>
      </form>`;

    const footer = `
      <button class="btn btn--secondary" id="modal-cancel-btn">Cancelar</button>
      <button class="btn btn--primary" id="modal-save-btn">${isEdit ? 'Guardar cambios' : 'Crear usuario'}</button>`;

    UI.openModal(title, content, footer);

    document.getElementById('modal-cancel-btn')?.addEventListener('click', () => UI.closeModal());
    document.getElementById('modal-save-btn')?.addEventListener('click', () => {
      const name = document.getElementById('modal-user-name')?.value.trim();
      const email = document.getElementById('modal-user-email')?.value.trim();
      const role = document.getElementById('modal-user-role')?.value;

      if (!name || !email) {
        UI.toast('Completa todos los campos', 'warning');
        return;
      }

      const users = StorageService.get('users') || [];

      if (isEdit) {
        const idx = users.findIndex(u => u.id === existingUser.id);
        if (idx >= 0) {
          users[idx].name = name;
          users[idx].email = email;
          users[idx].role = role;
        }
        UI.toast('Usuario actualizado correctamente', 'success');
      } else {
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        const avatars = { admin: '👤', docente: '👩‍🏫', estudiante: '🎓' };
        users.push({ id: newId, name, email, role, status: 'active', avatar: avatars[role] || '👤' });
        UI.toast('Usuario creado correctamente', 'success');
      }

      StorageService.set('users', users);
      UI.closeModal();
      Router.render();
    });
  }
};

/* ── 7.6 ADMIN: ANNOUNCEMENT CREATOR ────────────────────── */
Components.AnnouncementCreator = {
  render(container) {
    const announcements = StorageService.get('announcements') || [];

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card" style="margin-bottom:var(--space-lg)">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">edit_note</span> Crear Comunicado</h3>
          </div>
          <form id="announcement-form" class="login-form">
            <div class="form-group">
              <label class="form-label" for="ann-title">Título</label>
              <input class="form-input" type="text" id="ann-title" required placeholder="Título del comunicado">
            </div>
            <div class="form-group">
              <label class="form-label" for="ann-content">Contenido</label>
              <textarea class="form-input form-textarea" id="ann-content" required placeholder="Escribe el contenido del comunicado…"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="ann-priority">Prioridad</label>
                <select class="form-select" id="ann-priority">
                  <option value="info">ℹ️ Informativa</option>
                  <option value="media">⚠️ Media</option>
                  <option value="alta">🔴 Alta</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ann-target">Destinatario</label>
                <select class="form-select" id="ann-target">
                  <option value="todos">Todos</option>
                  <option value="docentes">Solo Docentes</option>
                  <option value="estudiantes">Solo Estudiantes</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn--primary">
              <span class="material-symbols-outlined">send</span> Publicar comunicado
            </button>
          </form>
        </div>

        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">campaign</span> Comunicados Publicados (${announcements.length})</h3>
          </div>
          ${announcements.length === 0 ? `
            <div class="empty-state"><div class="material-symbols-outlined empty-state__icon">campaign</div><div class="empty-state__text">No hay comunicados publicados</div></div>
          ` : announcements.map(a => `
            <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:var(--space-md) 0;border-bottom:1px solid var(--border-color)">
              <div style="flex:1">
                <div style="display:flex;align-items:center;gap:var(--space-sm);flex-wrap:wrap;margin-bottom:4px">
                  <strong style="font-size:var(--font-size-sm)">${UI.escapeHTML(a.title)}</strong>
                  <span class="badge badge--${a.priority === 'alta' ? 'danger' : a.priority === 'media' ? 'warning' : 'info'}">${a.priority}</span>
                  <span class="badge badge--primary">${a.target}</span>
                </div>
                <div style="font-size:var(--font-size-sm);color:var(--text-secondary);margin:0 0 4px">${UI.parseMarkdown(a.content)}</div>
                <span style="font-size:var(--font-size-xs);color:var(--text-tertiary)">${UI.formatDate(a.date)} · ${UI.escapeHTML(a.author || 'Admin')}</span>
              </div>
              <button class="btn btn--danger btn--sm btn--icon" data-delete-ann="${a.id}" aria-label="Eliminar comunicado" title="Eliminar">
                <span class="material-symbols-outlined" style="margin:0">delete</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>`;

    document.getElementById('announcement-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('ann-title').value.trim();
      const content = document.getElementById('ann-content').value.trim();
      const priority = document.getElementById('ann-priority').value;
      const target = document.getElementById('ann-target').value;

      if (!title || !content) {
        UI.toast('Completa todos los campos', 'warning');
        return;
      }

      const announcements = StorageService.get('announcements') || [];
      const newId = announcements.length > 0 ? Math.max(...announcements.map(a => a.id)) + 1 : 1;
      const user = AuthService.getCurrentUser();
      announcements.unshift({ id: newId, title, content, priority, target, date: UI.todayStr(), author: user?.name || 'Admin' });
      StorageService.set('announcements', announcements);
      UI.toast('Comunicado publicado exitosamente', 'success');
      this.render(container);
    });

    container.querySelectorAll('[data-delete-ann]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.deleteAnn);
        let announcements = StorageService.get('announcements') || [];
        announcements = announcements.filter(a => a.id !== id);
        StorageService.set('announcements', announcements);
        UI.toast('Comunicado eliminado', 'danger');
        this.render(container);
      });
    });
  }
};

/* ── 7.7 ADMIN: KPIs ────────────────────────────────────── */
Components.KPIs = {
  render(container) {
    const users = StorageService.get('users') || [];
    const announcements = StorageService.get('announcements') || [];
    const attendance = StorageService.get('attendance') || [];
    const grades = StorageService.get('grades') || [];

    const students = users.filter(u => u.role === 'estudiante');
    const teachers = users.filter(u => u.role === 'docente');
    const activeUsers = users.filter(u => u.status === 'active');

    const todayStr = UI.todayStr();
    const todayAtt = attendance.filter(a => a.date === todayStr);
    const todayPresent = todayAtt.filter(a => a.status === 'presente').length;
    const todayTotal = todayAtt.length;
    const attendancePct = todayTotal > 0 ? Math.round((todayPresent / todayTotal) * 100) : 0;

    // Grade average
    const avgGrade = grades.length > 0 ? (grades.reduce((s, g) => s + g.grade, 0) / grades.length).toFixed(1) : '—';

    // Attendance distribution
    const presentTotal = attendance.filter(a => a.status === 'presente').length;
    const absentTotal = attendance.filter(a => a.status === 'ausente').length;
    const lateTotal = attendance.filter(a => a.status === 'tardanza').length;
    const justifiedTotal = attendance.filter(a => a.status === 'justificado').length;
    const attTotal = attendance.length;

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--primary">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">school</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${students.length}</div>
              <div class="kpi-card__label">Alumnos Registrados</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--info">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">person</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${teachers.length}</div>
              <div class="kpi-card__label">Docentes</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--success">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">analytics</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${attendancePct}%</div>
              <div class="kpi-card__label">Asistencia Hoy</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--warning">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">trending_up</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${avgGrade}</div>
              <div class="kpi-card__label">Promedio General</div>
            </div>
          </div>
        </div>

        <div class="dashboard-grid dashboard-grid--2col">
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">event_available</span> Distribución de Asistencia Global</h3>
            </div>
            <div class="stat-grid">
              <div class="stat-card">
                <div class="stat-card__value" style="color:var(--color-success)">${attTotal > 0 ? Math.round((presentTotal / attTotal) * 100) : 0}%</div>
                <div class="stat-card__label">Presentes</div>
              </div>
              <div class="stat-card">
                <div class="stat-card__value" style="color:var(--color-danger)">${attTotal > 0 ? Math.round((absentTotal / attTotal) * 100) : 0}%</div>
                <div class="stat-card__label">Ausentes</div>
              </div>
              <div class="stat-card">
                <div class="stat-card__value" style="color:var(--color-warning)">${attTotal > 0 ? Math.round((lateTotal / attTotal) * 100) : 0}%</div>
                <div class="stat-card__label">Tardanzas</div>
              </div>
              <div class="stat-card">
                <div class="stat-card__value" style="color:var(--color-info)">${attTotal > 0 ? Math.round((justifiedTotal / attTotal) * 100) : 0}%</div>
                <div class="stat-card__label">Justificados</div>
              </div>
            </div>
            <div class="progress-bar" style="height:16px" aria-label="Distribución de asistencia">
              <div style="display:flex;height:100%;border-radius:var(--radius-full);overflow:hidden">
                <div style="width:${attTotal > 0 ? (presentTotal / attTotal) * 100 : 0}%;background:var(--color-success);transition:width 0.6s"></div>
                <div style="width:${attTotal > 0 ? (lateTotal / attTotal) * 100 : 0}%;background:var(--color-warning);transition:width 0.6s"></div>
                <div style="width:${attTotal > 0 ? (justifiedTotal / attTotal) * 100 : 0}%;background:var(--color-info);transition:width 0.6s"></div>
                <div style="width:${attTotal > 0 ? (absentTotal / attTotal) * 100 : 0}%;background:var(--color-danger);transition:width 0.6s"></div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">analytics</span> Resumen del Centro</h3>
            </div>
            <div class="table-wrapper">
              <table class="data-table" aria-label="Resumen del centro">
                <tbody>
                  <tr><td style="font-weight:var(--font-weight-medium)">Total de usuarios</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${users.length}</td></tr>
                  <tr><td style="font-weight:var(--font-weight-medium)">Usuarios activos</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${activeUsers.length}</td></tr>
                  <tr><td style="font-weight:var(--font-weight-medium)">Materias registradas</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${Config.SUBJECTS.length}</td></tr>
                  <tr><td style="font-weight:var(--font-weight-medium)">Comunicados activos</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${announcements.length}</td></tr>
                  <tr><td style="font-weight:var(--font-weight-medium)">Registros de asistencia</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${attendance.length}</td></tr>
                  <tr><td style="font-weight:var(--font-weight-medium)">Calificaciones registradas</td><td style="text-align:right;font-weight:var(--font-weight-bold)">${grades.length}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>`;
  }
};

/* ── 7.8 DOCENTE: DASHBOARD ──────────────────────────────── */
Components.DocenteDashboard = {
  render(container) {
    const users = StorageService.get('users') || [];
    const grades = StorageService.get('grades') || [];
    const attendance = StorageService.get('attendance') || [];
    const notices = StorageService.get('notices') || [];

    const students = users.filter(u => u.role === 'estudiante');
    const todayStr = UI.todayStr();
    const todayAtt = attendance.filter(a => a.date === todayStr);
    const todayPresent = todayAtt.filter(a => a.status === 'presente').length;
    const todayTotal = todayAtt.length;

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--primary">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">school</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${students.length}</div>
              <div class="kpi-card__label">Mis Alumnos</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--success">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">fact_check</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${todayPresent}/${todayTotal || '—'}</div>
              <div class="kpi-card__label">Asistencia Hoy</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--info">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">edit_note</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${grades.length}</div>
              <div class="kpi-card__label">Calificaciones</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--warning">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">assignment</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${notices.length}</div>
              <div class="kpi-card__label">Avisos Internos</div>
            </div>
          </div>
        </div>
        <div class="dashboard-grid dashboard-grid--2col">
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon">lists</span> Acceso rápido</h3>
            </div>
            <div style="display:flex;flex-direction:column;gap:var(--space-sm)">
              <button class="btn btn--primary btn--block" id="doc-goto-attendance">
                <span class="material-symbols-outlined">rule</span> Tomar Asistencia
              </button>
              <button class="btn btn--secondary btn--block" id="doc-goto-gradebook">
                <span class="material-symbols-outlined">edit_document</span> Registrar Calificaciones
              </button>
              <button class="btn btn--secondary btn--block" id="doc-goto-noticeboard">
                <span class="material-symbols-outlined">assignment</span> Tablón de Avisos
              </button>
            </div>
          </div>
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon">assignment</span> Últimos Avisos</h3>
            </div>
            ${notices.length === 0 ? '<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">assignment</div><div class="empty-state__text">Sin avisos recientes</div></div>' :
      notices.slice(0, 3).map(n => `
              <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-color)">
                <strong style="font-size:var(--font-size-sm)">${UI.escapeHTML(n.title)}</strong>
                <div style="font-size:var(--font-size-xs);color:var(--text-secondary);margin:4px 0 0">${UI.escapeHTML(n.content).substring(0, 100)}…</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>`;

    document.getElementById('doc-goto-attendance')?.addEventListener('click', () => Router.navigate('attendance'));
    document.getElementById('doc-goto-gradebook')?.addEventListener('click', () => Router.navigate('gradebook'));
    document.getElementById('doc-goto-noticeboard')?.addEventListener('click', () => Router.navigate('noticeboard'));
  }
};

/* ── 7.9 DOCENTE: ATTENDANCE TRACKER ─────────────────────── */
Components.AttendanceTracker = {
  _subject: '',
  _date: '',

  render(container) {
    const users = StorageService.get('users') || [];
    const students = users.filter(u => u.role === 'estudiante' && u.status === 'active');
    if (!this._date) this._date = UI.todayStr();
    if (!this._subject) this._subject = Config.SUBJECTS[0];

    const attendance = StorageService.get('attendance') || [];
    const todayRecords = {};
    attendance.filter(a => a.date === this._date && a.subject === this._subject).forEach(a => {
      todayRecords[a.studentId] = a.status;
    });

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">rule</span> Control de Asistencia Diaria</h3>
          </div>
          <div class="filter-bar">
            <div class="form-group">
              <label class="form-label" for="att-subject">Asignatura</label>
              <select class="form-select" id="att-subject">
                ${Config.SUBJECTS.map(s => `<option value="${s}"${s === this._subject ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="att-date">Fecha</label>
              <input class="form-input" type="date" id="att-date" value="${this._date}">
            </div>
          </div>
          ${students.length === 0 ? `<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">school</div><div class="empty-state__text">No hay alumnos registrados</div></div>` : `
          <div class="table-wrapper">
            <table class="data-table" id="attendance-table" aria-label="Tabla de asistencia">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Alumno</th>
                  <th>Presente</th>
                  <th>Ausente</th>
                  <th>Tardanza</th>
                  <th>Justificado</th>
                </tr>
              </thead>
              <tbody>
                ${students.map((s, i) => {
      const current = todayRecords[s.id] || '';
      return `
                  <tr>
                    <td>${i + 1}</td>
                    <td style="font-weight:var(--font-weight-medium)">${UI.escapeHTML(s.name)}</td>
                    ${['presente', 'ausente', 'tardanza', 'justificado'].map(status => `
                      <td style="text-align:center">
                        <input type="radio" class="attendance-radio" name="att-${s.id}" id="att-${s.id}-${status}" value="${status}" ${current === status ? 'checked' : ''}>
                        <label for="att-${s.id}-${status}" class="attendance-radio-label" title="${status}">
                          <span class="material-symbols-outlined" style="margin:0; font-size:1.1rem;">
                            ${status === 'presente' ? 'check_circle' : status === 'ausente' ? 'cancel' : status === 'tardanza' ? 'schedule' : 'assignment'}
                          </span>
                        </label>
                      </td>
                    `).join('')}
                  </tr>`;
    }).join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:var(--space-lg);display:flex;justify-content:flex-end">
            <button class="btn btn--primary" id="save-attendance-btn">
              <span class="material-symbols-outlined">save</span> Guardar Asistencia
            </button>
          </div>
          `}
        </div>
      </div>`;

    document.getElementById('att-subject')?.addEventListener('change', (e) => { this._subject = e.target.value; this.render(container); });
    document.getElementById('att-date')?.addEventListener('change', (e) => { this._date = e.target.value; this.render(container); });

    document.getElementById('save-attendance-btn')?.addEventListener('click', () => {
      const allAttendance = StorageService.get('attendance') || [];
      let saved = 0;

      students.forEach(s => {
        const checked = document.querySelector(`input[name="att-${s.id}"]:checked`);
        if (checked) {
          const existingIdx = allAttendance.findIndex(a => a.studentId === s.id && a.date === this._date && a.subject === this._subject);
          const record = {
            id: `${this._date}_${s.id}_${this._subject}`,
            studentId: s.id,
            studentName: s.name,
            subject: this._subject,
            date: this._date,
            status: checked.value
          };
          if (existingIdx >= 0) {
            allAttendance[existingIdx] = record;
          } else {
            allAttendance.push(record);
          }
          saved++;
        }
      });

      StorageService.set('attendance', allAttendance);
      UI.toast(`Asistencia guardada para ${saved} alumnos`, 'success');
    });
  }
};

/* ── 7.10 DOCENTE: GRADEBOOK ─────────────────────────────── */
Components.GradeBook = {
  _subject: '',
  _period: '',

  render(container) {
    if (!this._subject) this._subject = Config.SUBJECTS[0];
    if (!this._period) this._period = Config.PERIODS[0];

    const users = StorageService.get('users') || [];
    const students = users.filter(u => u.role === 'estudiante' && u.status === 'active');
    const grades = StorageService.get('grades') || [];

    // Build grade map for this subject/period
    const gradeMap = {};
    grades.filter(g => g.subject === this._subject && g.period === this._period).forEach(g => {
      gradeMap[g.studentId] = g.grade;
    });

    // Calculate averages per student (all periods for this subject)
    const avgMap = {};
    students.forEach(s => {
      const studentGrades = grades.filter(g => g.studentId === s.id && g.subject === this._subject);
      if (studentGrades.length > 0) {
        avgMap[s.id] = (studentGrades.reduce((sum, g) => sum + g.grade, 0) / studentGrades.length).toFixed(1);
      }
    });

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">edit_document</span> Registro de Calificaciones</h3>
          </div>
          <div class="filter-bar">
            <div class="form-group">
              <label class="form-label" for="gb-subject">Asignatura</label>
              <select class="form-select" id="gb-subject">
                ${Config.SUBJECTS.map(s => `<option value="${s}"${s === this._subject ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="gb-period">Periodo</label>
              <select class="form-select" id="gb-period">
                ${Config.PERIODS.map(p => `<option value="${p}"${p === this._period ? ' selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
          </div>
          ${students.length === 0 ? `<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">edit_document</div><div class="empty-state__text">No hay alumnos registrados</div></div>` : `
          <div class="table-wrapper">
            <table class="data-table" id="gradebook-table" aria-label="Tabla de calificaciones">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Alumno</th>
                  <th>Calificación (0-100)</th>
                  <th>Promedio Materia</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                ${students.map((s, i) => {
      const grade = gradeMap[s.id] !== undefined ? gradeMap[s.id] : '';
      const avg = avgMap[s.id] || '—';
      const passed = avg !== '—' && parseFloat(avg) >= 60;
      return `
                  <tr>
                    <td>${i + 1}</td>
                    <td style="font-weight:var(--font-weight-medium)">${UI.escapeHTML(s.name)}</td>
                    <td><input type="number" class="grade-input" name="grade-${s.id}" min="0" max="100" value="${grade}" placeholder="—" aria-label="Calificación de ${UI.escapeHTML(s.name)}"></td>
                    <td style="font-weight:var(--font-weight-semibold)">${avg}</td>
                    <td>${avg !== '—' ? `<span class="badge badge--${passed ? 'success' : 'danger'}">${passed ? 'Aprobado' : 'Reprobado'}</span>` : '—'}</td>
                  </tr>`;
    }).join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:var(--space-lg);display:flex;justify-content:flex-end">
            <button class="btn btn--primary" id="save-grades-btn">
              <span class="material-symbols-outlined">save</span> Guardar Calificaciones
            </button>
          </div>
          `}
        </div>
      </div>`;

    document.getElementById('gb-subject')?.addEventListener('change', (e) => { this._subject = e.target.value; this.render(container); });
    document.getElementById('gb-period')?.addEventListener('change', (e) => { this._period = e.target.value; this.render(container); });

    document.getElementById('save-grades-btn')?.addEventListener('click', () => {
      const allGrades = StorageService.get('grades') || [];
      let saved = 0;

      students.forEach(s => {
        const input = document.querySelector(`input[name="grade-${s.id}"]`);
        if (input && input.value !== '') {
          const gradeVal = Math.max(0, Math.min(100, parseInt(input.value) || 0));
          const existingIdx = allGrades.findIndex(g => g.studentId === s.id && g.subject === this._subject && g.period === this._period);
          const record = {
            id: `${s.id}_${this._subject}_${this._period}`,
            studentId: s.id,
            studentName: s.name,
            subject: this._subject,
            period: this._period,
            grade: gradeVal
          };
          if (existingIdx >= 0) {
            allGrades[existingIdx] = record;
          } else {
            allGrades.push(record);
          }
          saved++;
        }
      });

      StorageService.set('grades', allGrades);
      UI.toast(`${saved} calificaciones guardadas correctamente`, 'success');
      this.render(container);
    });
  }
};

/* ── 7.11 DOCENTE: NOTICE BOARD ──────────────────────────── */
Components.NoticeBoard = {
  render(container) {
    const notices = StorageService.get('notices') || [];

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card" style="margin-bottom:var(--space-lg)">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">assignment</span> Publicar Aviso Académico</h3>
          </div>
          <form id="notice-form" class="login-form">
            <div class="form-group">
              <label class="form-label" for="notice-title">Título</label>
              <input class="form-input" type="text" id="notice-title" required placeholder="Título del aviso">
            </div>
            <div class="form-group">
              <label class="form-label" for="notice-content">Contenido</label>
              <textarea class="form-input form-textarea" id="notice-content" required placeholder="Detalle del aviso…"></textarea>
            </div>
            <button type="submit" class="btn btn--primary">
              <span class="material-symbols-outlined">send</span> Publicar Aviso
            </button>
          </form>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">assignment</span> Tablón de Avisos (${notices.length})</h3>
          </div>
          ${notices.length === 0 ? `<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">assignment</div><div class="empty-state__text">No hay avisos publicados</div></div>` :
      notices.map(n => `
            <div style="padding:var(--space-md) 0;border-bottom:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:flex-start">
              <div>
                <strong style="font-size:var(--font-size-base)">${UI.escapeHTML(n.title)}</strong>
                <div style="font-size:var(--font-size-sm);color:var(--text-secondary);margin:4px 0 0">${UI.parseMarkdown(n.content)}</div>
                <span style="font-size:var(--font-size-xs);color:var(--text-tertiary)">${UI.formatDate(n.date)} · ${UI.escapeHTML(n.author || 'Docente')}</span>
              </div>
              <button class="btn btn--danger btn--sm btn--icon" data-delete-notice="${n.id}" aria-label="Eliminar aviso" title="Eliminar">
                <span class="material-symbols-outlined" style="margin:0">delete</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>`;

    document.getElementById('notice-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('notice-title').value.trim();
      const content = document.getElementById('notice-content').value.trim();
      if (!title || !content) { UI.toast('Completa todos los campos', 'warning'); return; }

      const notices = StorageService.get('notices') || [];
      const user = AuthService.getCurrentUser();
      const newId = notices.length > 0 ? Math.max(...notices.map(n => n.id)) + 1 : 1;
      notices.unshift({ id: newId, title, content, date: UI.todayStr(), author: user?.name || 'Docente' });
      StorageService.set('notices', notices);
      UI.toast('Aviso publicado exitosamente', 'success');
      this.render(container);
    });

    container.querySelectorAll('[data-delete-notice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.deleteNotice);
        let notices = StorageService.get('notices') || [];
        notices = notices.filter(n => n.id !== id);
        StorageService.set('notices', notices);
        UI.toast('Aviso eliminado', 'danger');
        this.render(container);
      });
    });
  }
};

/* ── 7.12 ESTUDIANTE: DASHBOARD ──────────────────────────── */
Components.EstudianteDashboard = {
  render(container) {
    const grades = StorageService.get('grades') || [];
    const attendance = StorageService.get('attendance') || [];
    const announcements = StorageService.get('announcements') || [];

    // For the student view we use Pedro Ramírez (id 7, the first student)
    const users = StorageService.get('users') || [];
    const studentUser = users.find(u => u.role === 'estudiante') || {};
    const studentId = studentUser.id;

    const myGrades = grades.filter(g => g.studentId === studentId);
    const myAttendance = attendance.filter(a => a.studentId === studentId);

    // Calc overall average
    const avgGrade = myGrades.length > 0 ? (myGrades.reduce((s, g) => s + g.grade, 0) / myGrades.length).toFixed(1) : '—';

    // Calc attendance %
    const totalAtt = myAttendance.length;
    const presentCount = myAttendance.filter(a => a.status === 'presente').length;
    const attPct = totalAtt > 0 ? Math.round((presentCount / totalAtt) * 100) : 0;

    // Announcements for students
    const myAnnouncements = announcements.filter(a => a.target === 'todos' || a.target === 'estudiantes');

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--primary animate-fade-in-up delay-1">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">trending_up</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${avgGrade}</div>
              <div class="kpi-card__label">Promedio General</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--success animate-fade-in-up delay-2">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">event_available</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${attPct}%</div>
              <div class="kpi-card__label">Asistencia</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--info animate-fade-in-up delay-3">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">book</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${Config.SUBJECTS.length}</div>
              <div class="kpi-card__label">Materias</div>
            </div>
          </div>
          <div class="kpi-card kpi-card--warning animate-fade-in-up delay-4">
            <div class="kpi-card__icon"><span class="material-symbols-outlined" style="font-size: 2rem; margin:0">notifications</span></div>
            <div class="kpi-card__content">
              <div class="kpi-card__value">${myAnnouncements.length}</div>
              <div class="kpi-card__label">Avisos</div>
            </div>
          </div>
        </div>
        <div class="dashboard-grid dashboard-grid--2col">
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon">lists</span> Acceso rápido</h3>
            </div>
            <div style="display:flex;flex-direction:column;gap:var(--space-sm)">
              <button class="btn btn--primary btn--block" id="est-goto-reportcard">
                <span class="material-symbols-outlined">badge</span> Ver Mi Boleta
              </button>
              <button class="btn btn--secondary btn--block" id="est-goto-attendance">
                <span class="material-symbols-outlined">calendar_month</span> Mi Asistencia
              </button>
              <button class="btn btn--secondary btn--block" id="est-goto-feed">
                <span class="material-symbols-outlined">notifications</span> Avisos
              </button>
            </div>
          </div>
          <div class="card">
            <div class="card__header">
              <h3 class="card__title"><span class="material-symbols-outlined card__title-icon">campaign</span> Últimos Avisos</h3>
            </div>
            ${myAnnouncements.slice(0, 3).map(a => `
              <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-color)">
                <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:4px;">
                  <strong style="font-size:var(--font-size-sm)">${UI.escapeHTML(a.title)}</strong>
                  <span class="badge badge--${a.priority === 'alta' ? 'danger' : a.priority === 'media' ? 'warning' : 'info'}">${a.priority}</span>
                </div>
                <div style="font-size:var(--font-size-xs);color:var(--text-secondary);margin:0">${UI.parseMarkdown(a.content).substring(0, 100)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>`;

    document.getElementById('est-goto-reportcard')?.addEventListener('click', () => Router.navigate('reportcard'));
    document.getElementById('est-goto-attendance')?.addEventListener('click', () => Router.navigate('myattendance'));
    document.getElementById('est-goto-feed')?.addEventListener('click', () => Router.navigate('feed'));
  }
};

/* ── 7.13 ESTUDIANTE: REPORT CARD ────────────────────────── */
Components.ReportCard = {
  render(container) {
    const grades = StorageService.get('grades') || [];
    const users = StorageService.get('users') || [];
    const studentUser = users.find(u => u.role === 'estudiante') || {};
    const studentId = studentUser.id;
    const myGrades = grades.filter(g => g.studentId === studentId);

    // Group by subject
    const bySubject = {};
    Config.SUBJECTS.forEach(s => { bySubject[s] = {}; });
    myGrades.forEach(g => {
      if (!bySubject[g.subject]) bySubject[g.subject] = {};
      bySubject[g.subject][g.period] = g.grade;
    });

    // Overall average
    const allGrades = myGrades.map(g => g.grade);
    const overallAvg = allGrades.length > 0 ? (allGrades.reduce((a, b) => a + b, 0) / allGrades.length).toFixed(1) : '—';

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">badge</span> Boleta de Calificaciones</h3>
            <div style="text-align:right">
              <div style="font-size:var(--font-size-xs);color:var(--text-secondary)">Promedio General</div>
              <div style="font-size:var(--font-size-2xl);font-weight:var(--font-weight-bold);color:${overallAvg !== '—' && parseFloat(overallAvg) >= 60 ? 'var(--color-success)' : 'var(--color-danger)'}">${overallAvg}</div>
            </div>
          </div>
          <div class="table-wrapper">
            <table class="data-table" aria-label="Boleta de calificaciones">
              <thead>
                <tr>
                  <th>Asignatura</th>
                  ${Config.PERIODS.map(p => `<th style="text-align:center">${p}</th>`).join('')}
                  <th style="text-align:center">Promedio</th>
                  <th style="text-align:center">Estado</th>
                </tr>
              </thead>
              <tbody>
                ${Config.SUBJECTS.map(subject => {
      const periodGrades = Config.PERIODS.map(p => bySubject[subject]?.[p]);
      const validGrades = periodGrades.filter(g => g !== undefined);
      const avg = validGrades.length > 0 ? (validGrades.reduce((a, b) => a + b, 0) / validGrades.length).toFixed(1) : '—';
      const passed = avg !== '—' && parseFloat(avg) >= 60;
      return `
                  <tr>
                    <td style="font-weight:var(--font-weight-medium)">${subject}</td>
                    ${periodGrades.map(g => `<td style="text-align:center;font-weight:var(--font-weight-semibold)">${g !== undefined ? g : '—'}</td>`).join('')}
                    <td style="text-align:center;font-weight:var(--font-weight-bold);color:${passed ? 'var(--color-success)' : avg !== '—' ? 'var(--color-danger)' : 'var(--text-tertiary)'}">${avg}</td>
                    <td style="text-align:center">${avg !== '—' ? `<span class="badge badge--${passed ? 'success' : 'danger'}">${passed ? 'Aprobado' : 'Reprobado'}</span>` : '<span class="badge badge--primary">Pendiente</span>'}</td>
                  </tr>`;
    }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }
};

/* ── 7.14 ESTUDIANTE: ATTENDANCE HISTORY ─────────────────── */
Components.AttendanceHistory = {
  render(container) {
    const attendance = StorageService.get('attendance') || [];
    const users = StorageService.get('users') || [];
    const studentUser = users.find(u => u.role === 'estudiante') || {};
    const studentId = studentUser.id;
    const myAttendance = attendance.filter(a => a.studentId === studentId);

    const total = myAttendance.length;
    const present = myAttendance.filter(a => a.status === 'presente').length;
    const absent = myAttendance.filter(a => a.status === 'ausente').length;
    const late = myAttendance.filter(a => a.status === 'tardanza').length;
    const justified = myAttendance.filter(a => a.status === 'justificado').length;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;

    const progressClass = pct >= 80 ? 'success' : pct >= 60 ? 'warning' : 'danger';

    // Group by date (most recent first)
    const byDate = {};
    myAttendance.forEach(a => {
      if (!byDate[a.date]) byDate[a.date] = [];
      byDate[a.date].push(a);
    });
    const sortedDates = Object.keys(byDate).sort((a, b) => b.localeCompare(a));

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card" style="margin-bottom:var(--space-lg)">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">calendar_month</span> Resumen de Asistencia</h3>
          </div>
          <div style="text-align:center;margin-bottom:var(--space-lg)">
            <div style="font-size:var(--font-size-3xl);font-weight:var(--font-weight-bold);color:var(--color-${progressClass})">${pct}%</div>
            <div style="font-size:var(--font-size-sm);color:var(--text-secondary)">Porcentaje de asistencia</div>
          </div>
          <div class="progress-bar" style="height:20px;margin-bottom:var(--space-lg)" aria-label="Barra de asistencia ${pct}%">
            <div class="progress-bar__fill progress-bar__fill--${progressClass}" style="width:${pct}%"></div>
          </div>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="stat-card__value" style="color:var(--color-success)">${present}</div>
              <div class="stat-card__label">Presentes</div>
            </div>
            <div class="stat-card">
              <div class="stat-card__value" style="color:var(--color-danger)">${absent}</div>
              <div class="stat-card__label">Ausentes</div>
            </div>
            <div class="stat-card">
              <div class="stat-card__value" style="color:var(--color-warning)">${late}</div>
              <div class="stat-card__label">Tardanzas</div>
            </div>
            <div class="stat-card">
              <div class="stat-card__value" style="color:var(--color-info)">${justified}</div>
              <div class="stat-card__label">Justificados</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">lists</span> Detalle por Fecha</h3>
          </div>
          ${sortedDates.length === 0 ? `<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">calendar_today</div><div class="empty-state__text">Sin registros de asistencia</div></div>` : `
          <div class="table-wrapper" style="max-height:400px;overflow-y:auto">
            <table class="data-table" aria-label="Detalle de asistencia por fecha">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Asignatura</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                ${sortedDates.slice(0, 50).map(date =>
      byDate[date].map(a => `
                    <tr>
                      <td>${UI.formatDateShort(a.date)}</td>
                      <td>${UI.escapeHTML(a.subject)}</td>
                      <td>
                        <span class="badge badge--${a.status === 'presente' ? 'success' : a.status === 'ausente' ? 'danger' : a.status === 'tardanza' ? 'warning' : 'info'}">
                          ${a.status === 'presente' ? 'Presente' : a.status === 'ausente' ? 'Ausente' : a.status === 'tardanza' ? 'Tardanza' : 'Justificado'}
                        </span>
                      </td>
                    </tr>
                  `).join('')
    ).join('')}
              </tbody>
            </table>
          </div>
          `}
        </div>
      </div>`;
  }
};

/* ── 7.15 ESTUDIANTE: ANNOUNCEMENT FEED ──────────────────── */
Components.AnnouncementFeed = {
  _filter: 'all',

  render(container) {
    const announcements = StorageService.get('announcements') || [];
    let filtered = announcements.filter(a => a.target === 'todos' || a.target === 'estudiantes');
    if (this._filter !== 'all') {
      filtered = filtered.filter(a => a.priority === this._filter);
    }

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card" style="margin-bottom:var(--space-lg)">
          <div class="card__header">
            <h3 class="card__title"><span class="material-symbols-outlined card__title-icon" aria-hidden="true">campaign</span> Avisos Institucionales</h3>
          </div>
          <div class="tabs" role="tablist" aria-label="Filtrar por prioridad">
            <button class="tab-btn${this._filter === 'all' ? ' active' : ''}" data-filter="all" role="tab" aria-selected="${this._filter === 'all'}">Todos</button>
            <button class="tab-btn${this._filter === 'alta' ? ' active' : ''}" data-filter="alta" role="tab" aria-selected="${this._filter === 'alta'}">Alta</button>
            <button class="tab-btn${this._filter === 'media' ? ' active' : ''}" data-filter="media" role="tab" aria-selected="${this._filter === 'media'}">Media</button>
            <button class="tab-btn${this._filter === 'info' ? ' active' : ''}" data-filter="info" role="tab" aria-selected="${this._filter === 'info'}">Info</button>
          </div>
          ${filtered.length === 0 ? `<div class="empty-state"><div class="material-symbols-outlined empty-state__icon">campaign</div><div class="empty-state__text">No hay avisos con este filtro</div></div>` : `
          <div class="timeline">
            ${filtered.map(a => `
              <div class="timeline__item">
                <div class="timeline__dot timeline__dot--${a.priority}"></div>
                <div class="timeline__card">
                  <div class="timeline__meta">
                    <span class="badge badge--${a.priority === 'alta' ? 'danger' : a.priority === 'media' ? 'warning' : 'info'}">${a.priority === 'alta' ? 'Urgente' : a.priority === 'media' ? 'Media' : 'Info'}</span>
                    <span class="timeline__date">${UI.formatDate(a.date)}</span>
                  </div>
                  <h4 class="timeline__title">${UI.escapeHTML(a.title)}</h4>
                  <div class="timeline__body">${UI.parseMarkdown(a.content)}</div>
                  <span style="font-size:var(--font-size-xs);color:var(--text-tertiary);margin-top:var(--space-xs);display:block">Publicado por: ${UI.escapeHTML(a.author || 'Dirección')}</span>
                </div>
              </div>
            `).join('')}
          </div>
          `}
        </div>
      </div>`;

    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._filter = btn.dataset.filter;
        this.render(container);
      });
    });
  }
};

/* ── 7.16 ASISTENTE DE IA ────────────────────────────────── */
const AIService = {
  validarEntrada(texto) {
    const t = (texto || '').trim();
    if (t.length < 3) return 'La consulta debe tener al menos 3 caracteres.';
    
    // Validar repeticiones excesivas de caracteres sin sentido (ej: aaaaaa)
    if (/(.)\1{4,}/.test(t)) {
      return 'Por favor, introduce una pregunta clara y estructurada.';
    }
    return null;
  },

  // Simulación interactiva del System Prompt y motor semántico 100% cliente
  async consultar(mensaje) {
    return new Promise((resolve, reject) => {
      // Simular retardo de red de 1 segundo para mostrar el loader
      setTimeout(() => {
        try {
          const t = mensaje.toLowerCase().trim();

          // Palabras clave para simular fallos de red o errores HTTP (para testing robusto)
          if (t.includes('forzar_error_red')) {
            throw new Error('Fallo de conexión de red simulado.');
          }
          if (t.includes('forzar_timeout')) {
            return reject(new Error('Timeout de la solicitud (superado límite de 10s).'));
          }

          // System instruction: Si el usuario pregunta cosas irrelevantes
          const noContextWords = ['receta', 'clima', 'chiste', 'deporte', 'futbol', 'código', 'javascript', 'crear app', 'tiempo', 'quien gano', 'politica'];
          const greetings = ['hola', 'buenos dias', 'buenos días', 'buenas tardes', 'buenas noches', 'que tal', 'qué tal', 'saludos', 'hi', 'hello'];

          const isGreeting = greetings.some(g => t === g || t.startsWith(g + ' ') || g.startsWith(t));
          const isIrrelevant = !isGreeting && (noContextWords.some(w => t.includes(w)) || 
                              (!t.includes('nota') && !t.includes('calificacion') && !t.includes('asistencia') && 
                               !t.includes('usuario') && !t.includes('contraseña') && !t.includes('aviso') && 
                               !t.includes('comunicado') && !t.includes('intranet') && !t.includes('ayuda') && 
                               !t.includes('sesion') && !t.includes('cambiar') && !t.includes('menu') && 
                               !t.includes('boleta') && !t.includes('docente') && !t.includes('tardanza') &&
                               !t.includes('alumno')));

          if (isIrrelevant) {
            return resolve('Lo siento, solo puedo asistirte con consultas relacionadas a la intranet y herramientas internas.');
          }

          if (isGreeting) {
            return resolve('¡Hola! Qué gusto saludarte. Soy tu Asistente Escolar de confianza. 😊\n\n¿En qué puedo orientarte hoy? Puedo ayudarte a:\n• 📊 Consultar o registrar **Calificaciones** (boletas, promedios).\n• 📅 Revisar o tomar **Asistencia** (porcentajes, retardos, justificaciones).\n• 📢 Publicar y ver **Avisos o Comunicados** oficiales.\n• 👤 Gestionar perfiles de **Usuarios** (si eres administrador).\n\n¿De qué módulo te gustaría obtener información?');
          }

          // Respuesta inteligente contextual basada en el rol de la intranet
          if (t.includes('asistencia') || t.includes('tardanza') || t.includes('falta')) {
            return resolve('Para consultar o justificar asistencias, dirígete al módulo **Control de Asistencia** en el menú lateral. Si eres estudiante, verás tu porcentaje y desglose diario en **Mi Asistencia**.');
          }
          if (t.includes('nota') || t.includes('calificacion') || t.includes('boleta') || t.includes('promedio')) {
            return resolve('Las calificaciones se gestionan en el módulo **Calificaciones** (para docentes) o se visualizan en **Mi Boleta** (para estudiantes). El promedio general se calcula de forma automática.');
          }
          if (t.includes('usuario') || t.includes('contraseña') || t.includes('sesion') || t.includes('login')) {
            return resolve('La gestión de usuarios y roles (RBAC) está disponible exclusivamente para el rol de Administrador en el panel **Gestión de Usuarios**. Los datos se persisten localmente de forma segura.');
          }
          if (t.includes('aviso') || t.includes('comunicado') || t.includes('anuncio') || t.includes('noticia')) {
            return resolve('Puedes ver y filtrar avisos en la sección de **Avisos** en tu panel. Los docentes pueden publicar avisos académicos y los administradores anuncios institucionales generales.');
          }

          resolve('¡Hola! Soy el asistente de la Intranet. Puedo orientarte sobre cómo revisar tus calificaciones, registrar asistencias, ver comunicados oficiales o administrar usuarios de la plataforma. ¿En qué te puedo ayudar hoy?');
        } catch (error) {
          reject(error);
        }
      }, 1000);
    });
  }
};

Components.AIAssistant = {
  _history: null,

  render(container) {
    // Si no hay historial en memoria, se inicializa con el saludo inicial guiado
    if (!this._history) {
      this._history = [
        { sender: 'bot', text: '¡Hola! Soy el asistente oficial de la Intranet. Estoy aquí para resolver tus dudas sobre trámites, calificaciones, asistencia y herramientas de la plataforma.' }
      ];
    }

    container.innerHTML = `
      <div class="animate-fade-in-up">
        <div class="card" style="display:flex; flex-direction:column; height: calc(100vh - var(--header-height) - var(--space-xl) - 70px);">
          <div class="card__header" style="margin-bottom: var(--space-md)">
            <h3 class="card__title">
              <span class="material-symbols-outlined card__title-icon" aria-hidden="true">smart_toy</span>
              Asistente de IA Escolar
            </h3>
            <button class="btn btn--secondary btn--sm" id="clear-chat-btn" title="Limpiar Conversación">
              <span class="material-symbols-outlined" style="margin:0">delete</span>
            </button>
          </div>
          
          <!-- Area de chat -->
          <div id="ai-chat-box" style="flex:1; overflow-y:auto; padding:var(--space-md); border:1px solid var(--border-color); border-radius:var(--radius-md); background:var(--bg-body); display:flex; flex-direction:column; gap:var(--space-md); margin-bottom:var(--space-md);">
            ${this._history.map(msg => `
              <div style="align-self: ${msg.sender === 'user' ? 'flex-end' : 'flex-start'}; max-width: 80%; background: ${msg.sender === 'user' ? 'var(--color-accent)' : 'var(--bg-surface)'}; color: ${msg.sender === 'user' ? 'white' : 'var(--text-primary)'}; padding: 0.75rem 1rem; border-radius: var(--radius-md); box-shadow: var(--shadow-xs); border: ${msg.sender === 'user' ? 'none' : '1px solid var(--border-color)'};">
                <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); margin-bottom: 4px; color: ${msg.sender === 'user' ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)'}">
                  ${msg.sender === 'user' ? 'Tú' : 'Asistente IA'}
                </div>
                <div style="font-size: var(--font-size-sm); line-height: 1.5; white-space: pre-wrap;">${UI.escapeHTML(msg.text)}</div>
              </div>
            `).join('')}
            <div id="chat-loading-indicator" style="display:none; align-self: flex-start; background:var(--bg-surface); padding:0.75rem 1rem; border-radius:var(--radius-md); border:1px solid var(--border-color); box-shadow:var(--shadow-xs); align-items:center; gap:8px;">
              <span class="material-symbols-outlined" style="animation: pulse 1s infinite">smart_toy</span>
              <span style="font-size: var(--font-size-sm); color:var(--text-secondary)">Pensando...</span>
            </div>
          </div>

          <!-- Formulario de envío -->
          <form id="ai-chat-form" style="display:flex; gap:var(--space-sm);">
            <input type="text" id="ai-chat-input" class="form-input" style="flex:1" placeholder="Escribe tu consulta sobre la intranet aquí..." autocomplete="off" required>
            <button type="submit" id="ai-chat-send-btn" class="btn btn--primary" style="min-width: 100px;">
              <span class="material-symbols-outlined">send</span> Enviar
            </button>
          </form>
          <div id="ai-validation-error" style="color:var(--color-danger); font-size:var(--font-size-xs); margin-top:4px; display:none;"></div>
        </div>
      </div>`;

    const chatBox = document.getElementById('ai-chat-box');
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const sendBtn = document.getElementById('ai-chat-send-btn');
    const errorEl = document.getElementById('ai-validation-error');
    const loader = document.getElementById('chat-loading-indicator');

    // Scroll to bottom
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

    // Handler de envío de mensajes
    chatForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawText = chatInput.value;
      
      // Sanitización básica (trim y sanitización contra inyección)
      const cleanText = rawText.trim();
      errorEl.style.display = 'none';

      // 1. Filtrado Previo
      const validationError = AIService.validarEntrada(cleanText);
      if (validationError) {
        errorEl.textContent = validationError;
        errorEl.style.display = 'block';
        return;
      }

      // Render user message in UI
      this._history.push({ sender: 'user', text: cleanText });
      
      const userMsgHtml = `
        <div style="align-self: flex-end; max-width: 80%; background: var(--color-accent); color: white; padding: 0.75rem 1rem; border-radius: var(--radius-md); box-shadow: var(--shadow-xs);">
          <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); margin-bottom: 4px; color: rgba(255,255,255,0.85)">Tú</div>
          <div style="font-size: var(--font-size-sm); line-height: 1.5; white-space: pre-wrap;">${UI.escapeHTML(cleanText)}</div>
        </div>`;
      
      loader.insertAdjacentHTML('beforebegin', userMsgHtml);
      chatInput.value = '';
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      // 2. Estado de Carga (Spinner) y desactivación del botón
      sendBtn.disabled = true;
      chatInput.disabled = true;
      loader.style.display = 'flex';
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      try {
        // 3. Consultar Servicio de IA con manejo de errores robusto
        const botResponse = await AIService.consultar(cleanText);
        
        this._history.push({ sender: 'bot', text: botResponse });

        const botMsgHtml = `
          <div style="align-self: flex-start; max-width: 80%; background: var(--bg-surface); color: var(--text-primary); padding: 0.75rem 1rem; border-radius: var(--radius-md); box-shadow: var(--shadow-xs); border: 1px solid var(--border-color);">
            <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); margin-bottom: 4px; color: var(--text-secondary)">Asistente IA</div>
            <div style="font-size: var(--font-size-sm); line-height: 1.5; white-space: pre-wrap;">${UI.escapeHTML(botResponse)}</div>
          </div>`;
        
        loader.insertAdjacentHTML('beforebegin', botMsgHtml);
      } catch (err) {
        // Manejo robusto de errores de red o timeout
        const errorMsg = `Error: ${err.message || 'No se pudo contactar al servidor de IA.'}`;
        const botErrorHtml = `
          <div style="align-self: flex-start; max-width: 80%; background: #fee2e2; color: #b91c1c; padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid #fca5a5;">
            <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); margin-bottom: 4px;">Asistente IA (Error de Sistema)</div>
            <div style="font-size: var(--font-size-sm); line-height: 1.5; white-space: pre-wrap;">${UI.escapeHTML(errorMsg)}</div>
          </div>`;
        loader.insertAdjacentHTML('beforebegin', botErrorHtml);
      } finally {
        // Reactivar controles
        loader.style.display = 'none';
        sendBtn.disabled = false;
        chatInput.disabled = false;
        chatInput.focus();
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
      }
    });

    // Limpiar chat
    document.getElementById('clear-chat-btn')?.addEventListener('click', () => {
      this._history = null;
      this.render(container);
    });
  }
};

/* ════════════════════════════════════════════════════════════
   8. ROUTE REGISTRATION
   ════════════════════════════════════════════════════════════ */
function registerRoutes() {
  // Dashboard routes per role
  Router.register('dashboard', (container, user) => {
    switch (user.role) {
      case 'admin':      Components.AdminDashboard.render(container); break;
      case 'docente':    Components.DocenteDashboard.render(container); break;
      case 'estudiante': Components.EstudianteDashboard.render(container); break;
    }
  });

  // Admin routes
  Router.register('users', (container, user) => {
    if (user.role !== 'admin') { Router.navigate('dashboard'); return; }
    Components.UserManager.render(container);
  });
  Router.register('announcements', (container, user) => {
    if (user.role !== 'admin') { Router.navigate('dashboard'); return; }
    Components.AnnouncementCreator.render(container);
  });
  Router.register('kpis', (container, user) => {
    if (user.role !== 'admin') { Router.navigate('dashboard'); return; }
    Components.KPIs.render(container);
  });

  // Docente routes
  Router.register('attendance', (container, user) => {
    if (user.role !== 'docente') { Router.navigate('dashboard'); return; }
    Components.AttendanceTracker.render(container);
  });
  Router.register('gradebook', (container, user) => {
    if (user.role !== 'docente') { Router.navigate('dashboard'); return; }
    Components.GradeBook.render(container);
  });
  Router.register('noticeboard', (container, user) => {
    if (user.role !== 'docente') { Router.navigate('dashboard'); return; }
    Components.NoticeBoard.render(container);
  });

  // Estudiante routes
  Router.register('reportcard', (container, user) => {
    if (user.role !== 'estudiante') { Router.navigate('dashboard'); return; }
    Components.ReportCard.render(container);
  });
  Router.register('myattendance', (container, user) => {
    if (user.role !== 'estudiante') { Router.navigate('dashboard'); return; }
    Components.AttendanceHistory.render(container);
  });
  Router.register('feed', (container, user) => {
    if (user.role !== 'estudiante') { Router.navigate('dashboard'); return; }
    Components.AnnouncementFeed.render(container);
  });

  // AI Assistant route (available for all roles)
  Router.register('ai-assistant', (container, user) => {
    Components.AIAssistant.render(container);
  });
}

/* ════════════════════════════════════════════════════════════
   9. APPLICATION BOOTSTRAP
   ════════════════════════════════════════════════════════════ */
function init() {
  // Initialize theme
  UI.initTheme();

  // Si hay datos semilla antiguos (con nombres reales previos), forzamos limpieza
  const existingUsers = StorageService.get('users') || [];
  const hasLegacyData = existingUsers.some(u => u.name.includes('Carlos') || u.name.includes('Ana García') || u.name.includes('Pedro Ramírez'));
  if (hasLegacyData) {
    StorageService.clear();
  }

  // Seed data if first launch
  StorageService.seedIfEmpty();

  // Register all routes
  registerRoutes();

  // Check for existing session
  if (AuthService.isAuthenticated()) {
    Router.navigate('dashboard');
  } else {
    Components.LoginView.render();
  }
}

// Launch the application
document.addEventListener('DOMContentLoaded', init);