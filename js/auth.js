/**
 * IT Inventory System - Auth helpers (session / redirect)
 * Replace with real backend (e.g. Supabase) when ready.
 */
(function(global) {
  var STORAGE_KEY = 'grainpro_user';
  var REMEMBER_DAYS = 30;

  function saveUser(email, name, remember, role) {
    var payload = { email: email, name: name || email, role: role || 'user' };
    if (remember) {
      var exp = new Date();
      exp.setDate(exp.getDate() + REMEMBER_DAYS);
      payload.exp = exp.toISOString();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function getStoredUser() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data.exp && new Date(data.exp) < new Date()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return data;
    } catch (e) {
      return null;
    }
  }

  function redirect(path) {
    path = path || 'dashboard.html';
    window.location.href = path;
  }

  var Auth = {
    login: function(email, password, remember, isAdmin) {
      // Demo: accept any non-empty email/password
      if (!email || !password) return;
      var role = (isAdmin || (typeof isAdmin === 'boolean' && isAdmin)) ? 'admin' : 'user';
      saveUser(email, null, remember, role);
      redirect('dashboard.html');
    },
    signup: function(name, email, password) {
      if (!name || !email || !password) return;
      saveUser(email, name, true, 'user');
      redirect('dashboard.html');
    },
    loginWithGoogle: function() {
      // Placeholder for OAuth; redirect to dashboard for demo
      saveUser('user@gmail.com', 'Google User', true, 'user');
      redirect('dashboard.html');
    },
    logout: function() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      redirect('login.html');
    },
    getCurrentUser: function() {
      return getStoredUser();
    },
    requireAuth: function() {
      var user = getStoredUser();
      if (!user && !/login\.html|signup\.html/.test(window.location.pathname || '')) {
        redirect('login.html');
        return null;
      }
      return user;
    },
    isAdmin: function() {
      var user = getStoredUser();
      return !!(user && user.role === 'admin');
    }
  };

  global.Auth = Auth;
})(typeof window !== 'undefined' ? window : this);
