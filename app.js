// =============================================
// FlexlanceIT - Shared Utilities & Data Layer
// Local Storage Data Management
// =============================================

const DB = {
  // ---- USERS ----
  getUsers: () => JSON.parse(localStorage.getItem('js_users') || '[]'),
  saveUsers: (users) => localStorage.setItem('js_users', JSON.stringify(users)),
  getUserById: (id) => DB.getUsers().find(u => u.id === id),
  getUserByEmail: (email) => DB.getUsers().find(u => u.email === email.toLowerCase()),

  addUser: (user) => {
    const users = DB.getUsers();
    user.id = 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
    user.createdAt = new Date().toISOString();
    users.push(user);
    DB.saveUsers(users);
    return user;
  },

  updateUser: (id, updates) => {
    const users = DB.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates, updatedAt: new Date().toISOString() };
      DB.saveUsers(users);
      return users[idx];
    }
    return null;
  },

  // ---- SESSION ----
  getSession: () => JSON.parse(localStorage.getItem('js_session') || 'null'),
  setSession: (user) => localStorage.setItem('js_session', JSON.stringify(user)),
  clearSession: () => localStorage.removeItem('js_session'),
  isLoggedIn: () => !!DB.getSession(),
  currentUser: () => {
    const session = DB.getSession();
    if (!session) return null;
    return DB.getUserById(session.id) || session;
  },

  // ---- JOBS ----
  getJobs: () => JSON.parse(localStorage.getItem('js_jobs') || '[]'),
  saveJobs: (jobs) => localStorage.setItem('js_jobs', JSON.stringify(jobs)),
  getJobById: (id) => DB.getJobs().find(j => j.id === id),

  addJob: (job) => {
    const jobs = DB.getJobs();
    job.id = 'j_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
    job.postedAt = new Date().toISOString();
    job.applications = [];
    jobs.unshift(job);
    DB.saveJobs(jobs);
    return job;
  },

  updateJob: (id, updates) => {
    const jobs = DB.getJobs();
    const idx = jobs.findIndex(j => j.id === id);
    if (idx !== -1) {
      jobs[idx] = { ...jobs[idx], ...updates };
      DB.saveJobs(jobs);
      return jobs[idx];
    }
    return null;
  },

  deleteJob: (id) => {
    const jobs = DB.getJobs().filter(j => j.id !== id);
    DB.saveJobs(jobs);
  },

  getJobsByEmployer: (employerId) => DB.getJobs().filter(j => j.employerId === employerId),

  // ---- APPLICATIONS ----
  getApplications: () => JSON.parse(localStorage.getItem('js_applications') || '[]'),
  saveApplications: (apps) => localStorage.setItem('js_applications', JSON.stringify(apps)),

  addApplication: (app) => {
    const apps = DB.getApplications();
    app.id = 'a_' + Date.now();
    app.appliedAt = new Date().toISOString();
    app.status = 'pending';
    apps.push(app);
    DB.saveApplications(apps);
    return app;
  },

  getUserApplications: (userId) => DB.getApplications().filter(a => a.userId === userId),
  getJobApplications: (jobId) => DB.getApplications().filter(a => a.jobId === jobId),
  hasApplied: (userId, jobId) => DB.getApplications().some(a => a.userId === userId && a.jobId === jobId),
};

// =============================================
// UI Utilities
// =============================================

const UI = {
  // Toast notifications
  toast: (message, type = 'info', duration = 3500) => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // Show/hide loading on button
  setLoading: (btn, loading) => {
    if (loading) {
      btn.dataset.origText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span> Please wait...';
      btn.disabled = true;
    } else {
      btn.innerHTML = btn.dataset.origText || btn.innerHTML;
      btn.disabled = false;
    }
  },

  // Format date
  formatDate: (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  // Time ago
  timeAgo: (isoStr) => {
    const diff = Date.now() - new Date(isoStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return UI.formatDate(isoStr);
  },

  // Truncate text
  truncate: (str, len = 120) => str && str.length > len ? str.slice(0, len) + '...' : str,

  // Initials from name
  initials: (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  },

  // Validate email
  isValidEmail: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e),

  // Get job type badge class
  jobTypeBadge: (type) => {
    const map = {
      'Full Time': 'badge-success',
      'Part Time': 'badge-primary',
      'Freelance': 'badge-warning',
      'Contract': 'badge-danger'
    };
    return map[type] || 'badge-ghost';
  },

  // Auth guard - redirect if not logged in
  requireAuth: (role = null) => {
    const user = DB.currentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    if (role && user.role !== role) {
      UI.toast('Access denied for your role.', 'error');
      window.location.href = 'index.html';
      return null;
    }
    return user;
  },

  // Redirect if already logged in
  redirectIfLoggedIn: () => {
    const user = DB.currentUser();
    if (user) {
      window.location.href = user.role === 'employer' ? 'employer-dashboard.html' : 'index.html';
    }
  },

  // Render nav user section
  renderNavUser: () => {
    const user = DB.currentUser();
    const actions = document.getElementById('nav-actions');
    if (!actions) return;
    if (user) {
      const initials = UI.initials(user.firstName + ' ' + user.lastName);
      const avatarHtml = user.profilePhoto
        ? `<img src="${user.profilePhoto}" class="avatar" style="width:34px;height:34px;" />`
        : `<div class="avatar-placeholder" style="width:34px;height:34px;font-size:0.8rem;">${initials}</div>`;

      actions.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="text-align:right;display:flex;flex-direction:column;">
            <span style="font-size:0.82rem;font-weight:600;color:var(--text-primary);">${user.firstName} ${user.lastName}</span>
            <span style="font-size:0.72rem;color:var(--text-muted);text-transform:capitalize;">${user.role}</span>
          </div>
          ${avatarHtml}
          ${user.role === 'jobseeker' ? `<a href="profile.html" class="btn btn-ghost btn-sm">Profile</a>` : `<a href="employer-dashboard.html" class="btn btn-ghost btn-sm">Dashboard</a>`}
          <button onclick="logout()" class="btn btn-outline btn-sm">Logout</button>
        </div>
      `;
    } else {
      actions.innerHTML = `
        <a href="login.html" class="btn btn-ghost btn-sm">Sign In</a>
        <a href="register.html" class="btn btn-primary btn-sm">Get Started</a>
      `;
    }
  }
};

// Scroll navbar effect
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

// Global logout
function logout() {
  DB.clearSession();
  UI.toast('Logged out successfully.', 'success');
  setTimeout(() => window.location.href = 'index.html', 800);
}

// Tags input component
function initTagsInput(wrapId, inputId, hiddenId) {
  const wrap = document.getElementById(wrapId);
  const input = document.getElementById(inputId);
  const hidden = document.getElementById(hiddenId);
  if (!wrap || !input || !hidden) return;

  let tags = hidden.value ? hidden.value.split(',').filter(Boolean) : [];
  renderTags();

  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) {
      e.preventDefault();
      const tag = input.value.trim().replace(/,/g, '');
      if (tag && !tags.includes(tag)) {
        tags.push(tag);
        renderTags();
      }
      input.value = '';
    } else if (e.key === 'Backspace' && !input.value && tags.length) {
      tags.pop();
      renderTags();
    }
  });

  function renderTags() {
    wrap.querySelectorAll('.tag').forEach(t => t.remove());
    tags.forEach(tag => {
      const t = document.createElement('span');
      t.className = 'tag';
      t.innerHTML = `${tag}<span class="tag-remove" data-tag="${tag}">×</span>`;
      wrap.insertBefore(t, input);
    });
    hidden.value = tags.join(',');
  }

  wrap.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag-remove')) {
      tags = tags.filter(t => t !== e.target.dataset.tag);
      renderTags();
    } else {
      input.focus();
    }
  });

  return { getTags: () => tags, setTags: (newTags) => { tags = newTags; renderTags(); } };
}

// Seed sample jobs if none exist
function seedSampleJobs() {
  if (DB.getJobs().length > 0) return;

  const sampleEmployer = {
    email: 'employer@techcorp.io',
    password: 'Demo@1234',
    role: 'employer',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    companyName: 'TechCorp Solutions',
    companyLogo: '',
    industry: 'Technology'
  };
  const employer = DB.addUser(sampleEmployer);

  const jobs = [
    {
      employerId: employer.id,
      employerName: 'TechCorp Solutions',
      positionTitle: 'Senior Frontend Developer',
      locations: [{ city: 'London', country: 'United Kingdom' }],
      jobType: 'Full Time',
      payRateType: 'Monthly',
      payAmount: '£6,000 - £8,000',
      duration: 'Permanent',
      skills: ['React', 'TypeScript', 'CSS', 'Node.js'],
      description: 'We are looking for a passionate Senior Frontend Developer to join our growing team. You will work on exciting products used by millions of users worldwide.\n\nResponsibilities:\n• Build responsive web applications\n• Collaborate with design and backend teams\n• Code reviews and mentoring junior devs\n\nRequirements:\n• 4+ years of React experience\n• Strong TypeScript skills\n• Experience with modern CSS frameworks',
      numPositions: 2,
      workAuthorization: 'UK Right to Work required',
      remote: true,
    },
    {
      employerId: employer.id,
      employerName: 'TechCorp Solutions',
      positionTitle: 'IT Support Specialist',
      locations: [{ city: 'Manchester', country: 'United Kingdom' }, { city: 'Birmingham', country: 'United Kingdom' }],
      jobType: 'Part Time',
      payRateType: 'Hourly',
      payAmount: '£18 - £24 /hr',
      duration: '6 months',
      skills: ['Windows Server', 'Networking', 'Azure AD', 'Helpdesk'],
      description: 'Join our IT support team and help maintain our enterprise infrastructure. This is a hybrid role with occasional on-site visits.\n\nKey Responsibilities:\n• 1st and 2nd line support\n• Hardware/software troubleshooting\n• User onboarding and offboarding\n\nRequirements:\n• CompTIA A+ or similar certification preferred\n• Strong communication skills\n• Experience with Microsoft 365',
      numPositions: 3,
      workAuthorization: 'UK Right to Work required',
      remote: false,
    },
    {
      employerId: employer.id,
      employerName: 'Creative Agency Ltd',
      positionTitle: 'UX/UI Designer',
      locations: [{ city: 'London', country: 'United Kingdom' }],
      jobType: 'Freelance',
      payRateType: 'Weekly',
      payAmount: '£800 - £1,200 /week',
      duration: '3 months',
      skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
      description: 'We need a talented UX/UI Designer for a major product redesign project. You will work closely with our product team to create intuitive, beautiful experiences.\n\nWhat you will do:\n• Lead UX research and user interviews\n• Create wireframes, prototypes, and high-fidelity designs\n• Design a complete design system\n\nRequirements:\n• Strong portfolio demonstrating UX process\n• Proficiency in Figma\n• Experience with design systems',
      numPositions: 1,
      workAuthorization: 'EU/UK',
      remote: true,
    },
    {
      employerId: employer.id,
      employerName: 'DataFlow Analytics',
      positionTitle: 'Data Scientist',
      locations: [{ city: 'Edinburgh', country: 'United Kingdom' }],
      jobType: 'Full Time',
      payRateType: 'Monthly',
      payAmount: '£5,500 - £7,500',
      duration: 'Permanent',
      skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Pandas'],
      description: 'Join DataFlow Analytics as a Data Scientist and work on cutting-edge ML projects that impact business decisions at scale.\n\nResponsibilities:\n• Develop predictive models and ML pipelines\n• Analyse large datasets to extract insights\n• Collaborate with engineering to deploy models\n\nRequirements:\n• MSc or PhD in Data Science, Statistics, or related field\n• Strong Python and SQL skills\n• Experience with deep learning frameworks',
      numPositions: 2,
      workAuthorization: 'Tier 2 Visa Sponsorship Available',
      remote: false,
    },
    {
      employerId: employer.id,
      employerName: 'HealthTech Innovations',
      positionTitle: 'Backend Developer (Node.js)',
      locations: [{ city: 'Bristol', country: 'United Kingdom' }],
      jobType: 'Contract',
      payRateType: 'Daily',
      payAmount: '£350 - £500 /day',
      duration: '12 months',
      skills: ['Node.js', 'PostgreSQL', 'Docker', 'AWS', 'REST APIs'],
      description: 'HealthTech Innovations is seeking an experienced Backend Developer to join our platform team. You will build robust APIs powering our patient management system.\n\nWhat you will build:\n• RESTful and GraphQL APIs\n• Microservices architecture\n• Healthcare data integrations (HL7, FHIR)\n\nRequirements:\n• 5+ years backend development\n• Strong Node.js and PostgreSQL skills\n• Knowledge of healthcare standards a plus',
      numPositions: 1,
      workAuthorization: 'Must be UK-based',
      remote: true,
    },
    {
      employerId: employer.id,
      employerName: 'RetailPro Group',
      positionTitle: 'Digital Marketing Manager',
      locations: [{ city: 'Leeds', country: 'United Kingdom' }],
      jobType: 'Full Time',
      payRateType: 'Monthly',
      payAmount: '£3,500 - £4,500',
      duration: 'Permanent',
      skills: ['SEO', 'Google Ads', 'Social Media', 'Analytics', 'Content Strategy'],
      description: 'Lead our digital marketing efforts and drive growth across all channels. You will own our online presence and develop data-driven campaigns.\n\nKey Areas:\n• SEO/SEM strategy and execution\n• Social media management\n• Email marketing campaigns\n• Performance reporting\n\nRequirements:\n• 3+ years digital marketing experience\n• Google Analytics & Ads certified\n• Strong analytical mindset',
      numPositions: 1,
      workAuthorization: 'UK Right to Work',
      remote: false,
    },
  ];

  jobs.forEach(job => DB.addJob(job));
}

// Init on page load
document.addEventListener('DOMContentLoaded', () => {
  seedSampleJobs();
  UI.renderNavUser();
});

// Inject toast container if not present
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('toast-container')) {
    const tc = document.createElement('div');
    tc.id = 'toast-container';
    document.body.appendChild(tc);
  }
});
