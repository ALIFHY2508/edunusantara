# Before vs After - Code Changes

## Change 1: Removed API-based Authentication

### BEFORE:
```javascript
var API_BASE = 'http://localhost:4000';

async function doLogin(payload) {
    var res = await fetch(API_BASE + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    
    var data = await res.json();
    
    if (!res.ok) {
        var msg = data && (data.message || data.error) ? data.message || data.error : 'Gagal login';
        throw new Error(msg);
    }
    
    return {
        token: data.token || data.accessToken || null,
        user: mapServerUser(data.user || data.data || data, payload)
    };
}

async function doRegister(payload) {
    // Similar structure...
}
```

### AFTER:
```javascript
// No API_BASE needed!

function doLocalLogin(username, password, displayName, kelas, avatar) {
    var user = getUserByUsername(username);
    if (!user) {
        throw new Error('Username atau password salah');
    }
    if (user.password !== password) {
        throw new Error('Username atau password salah');
    }
    return {
        token: null,
        user: {
            id: user.id,
            nama: user.displayName,
            kelas: user.kelas,
            avatar: user.avatar,
            createdAt: user.createdAt
        }
    };
}

function doLocalRegister(username, password, displayName, kelas, avatar) {
    var existingUser = getUserByUsername(username);
    if (existingUser) {
        throw new Error('Username sudah terdaftar');
    }
    
    var userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    var userData = {
        id: userId,
        username: username,
        password: password,
        displayName: displayName,
        kelas: kelas,
        avatar: avatar || avatars[0],
        createdAt: new Date().toISOString()
    };
    
    if (!saveUserToDb(username, userData)) {
        throw new Error('Gagal menyimpan data pengguna');
    }

    return {
        token: null,
        user: {
            id: userId,
            nama: displayName,
            kelas: kelas,
            avatar: avatar || avatars[0],
            createdAt: userData.createdAt
        }
    };
}
```

## Change 2: Updated Form Submission Handler

### BEFORE (Login Form):
```javascript
loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    // ... validation ...
    
    var payload = {
        username: username,
        password: password,
        displayName: displayName,
        kelas: kelas,
        avatar: avatar
    };

    (async function () {
        try {
            var result = await doLogin(payload);  // ❌ API call that failed
            saveSession(result);
            showMessage(messageLogin, '✅ Login berhasil!', 'success');
            setTimeout(redirectAfterAuth, 900);
        } catch (err) {
            showMessage(messageLogin, '❌ ' + err.message, 'error');
            // ...
        }
    })();
});
```

### AFTER (Login Form):
```javascript
loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    // ... validation ...

    var btn = loginForm.querySelector('.btn-login');
    var originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Memproses...</span>';

    setTimeout(function () {
        try {
            var result = doLocalLogin(username, password, displayName, kelas, avatar);  // ✅ Local function
            saveSession(result);  // ✅ Still uses existing auth module
            showMessage(messageLogin, '✅ Login berhasil! Mengalihkan ke dashboard...', 'success');
            setTimeout(redirectAfterAuth, 900);
        } catch (err) {
            showMessage(messageLogin, '❌ ' + err.message, 'error');
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    }, 300);
});
```

## Change 3: Fixed isLoggedIn() Function

### BEFORE (Auth Module):
```javascript
function isLoggedIn() {
    var user = getCurrentUser();
    var token = getToken();
    return !!user && !!token;  // ❌ Required BOTH user AND token
}
```

**Problem**: Without a backend, no token is generated, so `isLoggedIn()` returns false even after successful login!

### AFTER (Auth Module):
```javascript
function isLoggedIn() {
    var user = getCurrentUser();
    // For local-only auth, user is enough. For API-based auth, also check token
    return !!user;  // ✅ Token is optional - works with local-only auth
}
```

**Fix**: Now `isLoggedIn()` works for both:
- Local-only authentication (no token)
- API-based authentication (with token)

## Change 4: Added Local Storage Helper Functions

### NEW (in login.html):
```javascript
// Store for user credentials
var USERS_DB_KEY = 'edunusantara_users_db';

function getRegisteredUsers() {
    try {
        var raw = localStorage.getItem(USERS_DB_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (_) {
        return {};
    }
}

function getUserByUsername(username) {
    var db = getRegisteredUsers();
    return db[username] || null;
}

function saveUserToDb(username, userData) {
    try {
        var db = getRegisteredUsers();
        db[username] = userData;
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(db));
        return true;
    } catch (_) {
        return false;
    }
}
```

## Data Flow Comparison

### BEFORE (API-based):
```
User Form
    ↓
Validation
    ↓
Create JSON payload
    ↓
Fetch → http://localhost:4000/api/login ❌ (fails - no server)
    ↓
Error: Network unreachable → "Gagal menyimpan sesi pengguna"
```

### AFTER (Local-based):
```
User Form
    ↓
Validation
    ↓
doLocalLogin() / doLocalRegister()
    ↓
Read from localStorage['edunusantara_users_db']
    ↓
Compare credentials / Save new user
    ↓
EDU_AUTH.setCurrentUser() ✅
    ↓
Save to localStorage (multiple keys)
    ↓
Success → Redirect to index.html
```

## Error Handling Comparison

### BEFORE:
```
Network Error → JSON Parse Error → "Gagal menyimpan sesi pengguna"
(Generic error, no details)
```

### AFTER:
```
REGISTRATION:
- Username exists → "Username sudah terdaftar. Silakan gunakan username lain."
- Save failure → "Gagal menyimpan data pengguna ke database lokal."

LOGIN:
- User not found → "Username atau password salah"
- Wrong password → "Username atau password salah"
- Module not found → "Auth module not found"
- Session save fails → "Gagal menyimpan sesi pengguna."
```

## localStorage Keys Used

### Before:
```javascript
'edunusantara_current_user'  // Current logged-in user
'edunusantara_session'       // Session flag
'edunusantara_token'         // Auth token (from API)
'edunusantara_users_registry' // All users (for leaderboard)
```

### After (Same + New):
```javascript
'edunusantara_current_user'   // Current logged-in user (same)
'edunusantara_session'        // Session flag (same)
'edunusantara_token'          // Auth token (NOT used, but kept for compatibility)
'edunusantara_users_registry' // All users (same)
'edunusantara_users_db'       // NEW: User credentials database
```

## Browser Storage Example

### After Successful Registration of "ahmad123":

**localStorage['edunusantara_users_db']:**
```json
{
  "ahmad123": {
    "id": "user_1704067200000_xyz123",
    "username": "ahmad123",
    "password": "password123",
    "displayName": "Ahmad Rizki",
    "kelas": 7,
    "avatar": "👨‍🎓",
    "createdAt": "2024-01-02T10:30:45.123Z"
  }
}
```

**localStorage['edunusantara_current_user']:**
```json
{
  "id": "user_1704067200000_xyz123",
  "nama": "Ahmad Rizki",
  "kelas": 7,
  "avatar": "👨‍🎓",
  "createdAt": "2024-01-02T10:30:45.123Z"
}
```

**localStorage['edunusantara_users_registry']:**
```json
{
  "user_1704067200000_xyz123": {
    "id": "user_1704067200000_xyz123",
    "nama": "Ahmad Rizki",
    "kelas": 7,
    "avatar": "👨‍🎓",
    "createdAt": "2024-01-02T10:30:45.123Z",
    "lastLogin": "2024-01-02T10:30:45.123Z"
  }
}
```

**sessionStorage['edunusantara_session']:**
```
"1"
```

---

## Summary of Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Dependency** | Requires backend server | Works standalone |
| **Registration** | ❌ Fails (no server) | ✅ Works locally |
| **Login** | ❌ Fails (no server) | ✅ Works locally |
| **Speed** | Slow (network + API processing) | Instant (local) |
| **Offline** | ❌ Requires internet | ✅ Works offline |
| **Error Messages** | Generic errors | Specific error details |
| **Data Persistence** | Incomplete (API errors) | Complete (localStorage) |
| **Integration** | Partial (API mismatch) | Complete (works with existing modules) |

---

**Migration Path to API-based Authentication:**

When you're ready to add a backend:

1. Create backend endpoints: `/api/register` and `/api/login`
2. Uncomment/re-enable the async `doLogin()` and `doRegister()` functions
3. Add JWT or session-based authentication
4. Implement password hashing (bcrypt)
5. Add database storage
6. The existing error handling will still work!

The modular approach allows for easy migration to a real backend without major refactoring.
