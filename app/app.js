document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. THEME SWITCHING (Visual Regression Test Target)
  // ==========================================
  const themeToggle = document.getElementById('theme-toggle');
  const themeStatus = document.getElementById('theme-status');

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    if (document.body.classList.contains('light-theme')) {
      themeStatus.textContent = 'Light Mode';
    } else {
      themeStatus.textContent = 'Dark Mode';
    }
  });

  // ==========================================
  // 2. PROFILE SETTINGS FORM & VALIDATION
  // ==========================================
  const profileForm = document.getElementById('profile-form');
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const experienceSelect = document.getElementById('experience');
  const subscribeCheckbox = document.getElementById('subscribe');
  const formSuccess = document.getElementById('form-success');
  const profilesHistory = document.getElementById('profiles-history');

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Reset validations
    usernameInput.parentElement.classList.remove('error-visible');
    emailInput.parentElement.classList.remove('error-visible');
    formSuccess.classList.add('hidden');

    // Username validation (min 5 chars)
    if (usernameInput.value.trim().length < 5) {
      usernameInput.parentElement.classList.add('error-visible');
      isValid = false;
    }

    // Email validation (simple regex)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      emailInput.parentElement.classList.add('error-visible');
      isValid = false;
    }

    if (isValid) {
      // Add profile to history list
      if (profilesHistory.querySelector('.empty-state')) {
        profilesHistory.innerHTML = '';
      }

      const li = document.createElement('li');
      const experienceText = experienceSelect.value ? experienceSelect.options[experienceSelect.selectedIndex].text : 'Not Specified';
      const newsletterText = subscribeCheckbox.checked ? 'Subscribed' : 'Not Subscribed';
      
      li.innerHTML = `
        <div>
          <strong>${escapeHTML(usernameInput.value)}</strong> (${escapeHTML(emailInput.value)})<br>
          <span style="font-size: 0.75rem; color: var(--text-muted);">Exp: ${experienceText} | ${newsletterText}</span>
        </div>
        <span class="badge badge-indigo">Saved</span>
      `;
      profilesHistory.prepend(li);

      // Show success message
      formSuccess.classList.remove('hidden');

      // Reset form fields
      profileForm.reset();
    }
  });

  // ==========================================
  // 3. KANBAN SYSTEM (Drag & Drop + Async Simulation)
  // ==========================================
  const taskInput = document.getElementById('task-input');
  const addTaskBtn = document.getElementById('add-task-btn');
  const listBacklog = document.getElementById('list-backlog');
  const listDone = document.getElementById('list-done');
  const countBacklog = document.getElementById('count-backlog');
  const countDone = document.getElementById('count-done');
  const asyncSpinner = document.getElementById('async-spinner');

  // Initialize count elements
  updateKanbanCounts();

  // Populate dynamic initial items
  addTaskDirectly('Setup Playwright Config', 'list-backlog');
  addTaskDirectly('Write basic web test', 'list-backlog');

  addTaskBtn.addEventListener('click', () => {
    const taskName = taskInput.value.trim();
    if (!taskName) return;

    // Show spinner & delay to practice Playwright waitForSelector/waitForElement tests
    asyncSpinner.classList.remove('hidden');
    addTaskBtn.disabled = true;

    setTimeout(() => {
      addTaskDirectly(taskName, 'list-backlog');
      taskInput.value = '';
      asyncSpinner.classList.add('hidden');
      addTaskBtn.disabled = false;
    }, 1500); // 1.5 seconds simulated network latency
  });

  function addTaskDirectly(name, columnId) {
    const column = document.getElementById(columnId);
    const taskId = 'task-' + Date.now() + Math.random().toString(36).substr(2, 4);

    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    taskItem.id = taskId;
    taskItem.draggable = true;
    taskItem.innerHTML = `
      <span>${escapeHTML(name)}</span>
      <button class="task-delete-btn" aria-label="Delete task">&times;</button>
    `;

    // HTML5 Drag Event Listeners
    taskItem.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', taskId);
      taskItem.style.opacity = '0.5';
    });

    taskItem.addEventListener('dragend', () => {
      taskItem.style.opacity = '1';
    });

    // Delete Event Listener
    taskItem.querySelector('.task-delete-btn').addEventListener('click', () => {
      taskItem.remove();
      updateKanbanCounts();
    });

    column.appendChild(taskItem);
    updateKanbanCounts();
  }

  // Setup column dropzones
  [listBacklog, listDone].forEach(listZone => {
    listZone.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    listZone.addEventListener('drop', (e) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('text/plain');
      const taskItem = document.getElementById(taskId);
      if (taskItem) {
        listZone.appendChild(taskItem);
        updateKanbanCounts();
      }
    });
  });

  function updateKanbanCounts() {
    countBacklog.textContent = listBacklog.children.length;
    countDone.textContent = listDone.children.length;
  }

  // ==========================================
  // 4. API ROUTING & INTERCEPTION HUB
  // ==========================================
  const fetchUserBtn = document.getElementById('fetch-user-btn');
  const triggerErrorBtn = document.getElementById('trigger-error-btn');
  const apiLoader = document.getElementById('api-loader');
  const userDetailsCard = document.getElementById('user-details-card');
  const apiErrorAlert = document.getElementById('api-error-alert');
  
  const userName = document.getElementById('user-name');
  const userEmail = document.getElementById('user-email');
  const userCompany = document.getElementById('user-company');
  const userCity = document.getElementById('user-city');
  const errorCodeSpan = document.getElementById('error-code');

  fetchUserBtn.addEventListener('click', async () => {
    // Hide previous responses
    userDetailsCard.classList.add('hidden');
    apiErrorAlert.classList.add('hidden');
    apiLoader.classList.remove('hidden');

    try {
      // In tests, Playwright will intercept this exact fetch URL and return custom mock payloads
      const response = await fetch('https://jsonplaceholder.typicode.com/users/1');
      
      if (!response.ok) {
        throw new Error(`HTTP Error Status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update UI elements
      userName.textContent = data.name || 'Anonymous User';
      userEmail.textContent = data.email || 'N/A';
      userCompany.textContent = data.company?.name || data.company || 'Independent';
      userCity.textContent = data.address?.city || data.city || 'Unknown';

      // Small artificial delay for visual feedback
      setTimeout(() => {
        apiLoader.classList.add('hidden');
        userDetailsCard.classList.remove('hidden');
      }, 500);

    } catch (error) {
      console.error(error);
      errorCodeSpan.textContent = error.message;
      apiLoader.classList.add('hidden');
      apiErrorAlert.classList.remove('hidden');
    }
  });

  triggerErrorBtn.addEventListener('click', async () => {
    userDetailsCard.classList.add('hidden');
    apiErrorAlert.classList.add('hidden');
    apiLoader.classList.remove('hidden');

    try {
      // A route built specifically to teach handling error responses in test suites
      const response = await fetch('/api/simulated-error');
      if (!response.ok) {
        throw new Error(`${response.status}`);
      }
    } catch (error) {
      setTimeout(() => {
        errorCodeSpan.textContent = error.message.includes('Fetch') ? '500' : error.message;
        apiLoader.classList.add('hidden');
        apiErrorAlert.classList.remove('hidden');
      }, 500);
    }
  });

  // ==========================================
  // 5. NATIVE DIALOGS & CUSTOM MODAL PANEL
  // ==========================================
  const alertBtn = document.getElementById('alert-btn');
  const confirmBtn = document.getElementById('confirm-btn');
  const promptBtn = document.getElementById('prompt-btn');
  const dialogResult = document.getElementById('dialog-result');

  alertBtn.addEventListener('click', () => {
    alert('This is a browser native Alert dialog. Clicking OK closes it.');
    dialogResult.textContent = 'Triggered Native Alert.';
  });

  confirmBtn.addEventListener('click', () => {
    const approved = confirm('Would you like to complete this action?');
    dialogResult.textContent = approved ? 'User clicked: OK (True)' : 'User clicked: Cancel (False)';
  });

  promptBtn.addEventListener('click', () => {
    const value = prompt('What is your favorite test automation tool?', 'Playwright');
    if (value === null) {
      dialogResult.textContent = 'User cancelled the prompt.';
    } else {
      dialogResult.textContent = `User entered: "${value}"`;
      if (value.toLowerCase().includes('playwright')) {
        // Trigger the beautiful custom modal popup!
        showCustomModal();
      }
    }
  });

  // Custom Animated Modal Logic
  const customModal = document.getElementById('custom-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalConfirmBtn = document.getElementById('modal-confirm-btn');

  function showCustomModal() {
    customModal.classList.remove('hidden');
  }

  function hideCustomModal() {
    customModal.classList.add('hidden');
  }

  closeModalBtn.addEventListener('click', hideCustomModal);
  modalConfirmBtn.addEventListener('click', hideCustomModal);

  // Close modal when clicking outside contents
  customModal.addEventListener('click', (e) => {
    if (e.target === customModal) {
      hideCustomModal();
    }
  });

  // ==========================================
  // 6. COOKIE ACTIONS
  // ==========================================
  const cookieSetBtn = document.getElementById('cookie-set-btn');
  const cookieClearBtn = document.getElementById('cookie-clear-btn');
  const cookieStatus = document.getElementById('cookie-status');

  updateCookieStatus();

  cookieSetBtn.addEventListener('click', () => {
    // Set a learning cookie for Playwright assertions
    document.cookie = "learning_playwright=TypeScript_Rulez; path=/; max-age=3600; SameSite=Lax";
    updateCookieStatus();
  });

  cookieClearBtn.addEventListener('click', () => {
    document.cookie = "learning_playwright=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    updateCookieStatus();
  });

  function updateCookieStatus() {
    const cookies = document.cookie.split(';').map(c => c.trim());
    const learningCookie = cookies.find(c => c.startsWith('learning_playwright='));
    
    if (learningCookie) {
      const val = learningCookie.split('=')[1];
      cookieStatus.innerHTML = `🍪 Cookie Found! Key: <code>learning_playwright</code>, Value: <strong>${val}</strong>`;
      cookieStatus.style.borderColor = 'rgba(16, 185, 129, 0.3)';
      cookieStatus.style.backgroundColor = 'var(--accent-emerald-glow)';
      cookieStatus.style.color = 'var(--accent-emerald)';
    } else {
      cookieStatus.innerHTML = `Cookie <code>learning_playwright</code> is not set.`;
      cookieStatus.style.borderColor = 'rgba(245, 158, 11, 0.2)';
      cookieStatus.style.backgroundColor = 'var(--accent-amber-glow)';
      cookieStatus.style.color = 'var(--accent-amber)';
    }
  }

  // Helper function to escape HTML payloads and prevent XSS injection in history list
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
