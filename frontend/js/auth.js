document.querySelectorAll('[data-password-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.parentElement.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
  });
});

(() => {
  const api = window.flyraApi;
  const msgEl = document.getElementById('authMessage');
  const params = new URLSearchParams(window.location.search);
  const redirectTarget = params.get('redirect');
  let loginMode = params.get('mode') === 'employee' ? 'employee' : 'customer';

  function showMessage(text, isError = false) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.classList.toggle('error', isError);
    msgEl.style.display = 'block';
  }

  function resolvePostLoginUrl(session) {
    if (redirectTarget) {
      try {
        const parsed = new URL(redirectTarget, window.location.href);
        if (parsed.origin === window.location.origin) {
          return parsed.href;
        }
      } catch (_) {}
    }
    if (session.userType === 'Customer') {
      return '../../index.html';
    }
    const role = (session.role || '').toLowerCase();
    if (role === 'flight manager') return '../flight-manager/dashboard.html';
    if (role === 'finance') return '../finance/dashboard.html';
    if (role === 'customer service') return '../admin/bookings.html';
    return '../admin/dashboard.html';
  }

  // Mode tabs on login.html
  const modeButtons = document.querySelectorAll('[data-login-mode]');
  if (modeButtons.length) {
    const emailInput = document.getElementById('loginEmail');
    const applyMode = (mode) => {
      loginMode = mode;
      modeButtons.forEach((btn) => {
        const active = btn.dataset.loginMode === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      if (emailInput) {
        emailInput.placeholder = mode === 'employee' ? 'admin@flyra.local' : 'customer@example.com';
      }
    };
    applyMode(loginMode);
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyMode(btn.dataset.loginMode));
    });
  }

  // Login form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const btn = document.getElementById('loginSubmitBtn');

      if (!email || !password) {
        showMessage('Please enter your email and password.', true);
        return;
      }

      btn.disabled = true;
      showMessage('Signing in...', false);
      try {
        const authData = loginMode === 'employee'
          ? await api.auth.employeeLogin({ email, password })
          : await api.auth.customerLogin({ email, password });

        api.setSession(authData);
        showMessage(`Welcome, ${authData.fullName}! Redirecting...`, false);
        setTimeout(() => {
          window.location.href = resolvePostLoginUrl(authData);
        }, 400);
      } catch (err) {
        showMessage(err.message || 'Invalid email or password.', true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Register form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fullName = document.getElementById('regFullName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const phoneNumber = document.getElementById('regPhone').value.trim();
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;
      const btn = document.getElementById('registerSubmitBtn');

      if (password.length < 8) {
        showMessage('Password must be at least 8 characters.', true);
        return;
      }
      if (password !== confirmPassword) {
        showMessage('Passwords do not match.', true);
        return;
      }

      btn.disabled = true;
      showMessage('Creating your account...', false);
      try {
        const authData = await api.auth.customerRegister({
          fullName,
          email,
          phoneNumber,
          password
        });
        api.setSession(authData);
        showMessage('Account created! Redirecting...', false);
        setTimeout(() => {
          window.location.href = resolvePostLoginUrl(authData);
        }, 450);
      } catch (err) {
        showMessage(err.message || 'Registration failed.', true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Forgot password form (no password-reset endpoint in backend)
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      if (!email) {
        showMessage('Please enter your email address.', true);
        return;
      }
      showMessage('Password reset is managed by the system administrator. Please contact support if you need your password reset.', false);
    });
  }
})();
