// ============================================
// LOGIN SCRIPT - Lumierestory
// ============================================

// Hardcoded credentials
const VALID_USERNAME = 'adminlumiere';
const VALID_PASSWORD = 'lumierestoryadmin';
const AUTH_TOKEN_KEY = 'lumiere_auth_token';

// Check if already logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    if (isUserLoggedIn()) {
        redirectToAdmin();
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('errorMessage');

    // Clear previous error
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';

    // Validate credentials
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
        // Create session token (sessionStorage: expires when tab closes)
        const token = generateAuthToken();
        sessionStorage.setItem(AUTH_TOKEN_KEY, token);

        // Redirect to admin
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 300);
    } else {
        // Show error
        errorDiv.textContent = 'Invalid username or password. Please try again.';
        errorDiv.style.display = 'block';
        // Clear password input
        document.getElementById('password').value = '';
    }
}

function generateAuthToken() {
    // Simple token generation
    return 'tok_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

function isUserLoggedIn() {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
    return !!token;
}

function clearAuthSession() {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

function redirectToAdmin() {
    window.location.href = 'admin.html';
}

function redirectToLogin() {
    clearAuthSession();
    window.location.href = 'login.html';
}

function logout() {
    clearAuthSession();
    window.location.href = 'login.html';
}
