# 🔍 Dashboard Not Loading - Debugging Guide

User mengatakan: "Login berhasil, tapi setelah redirect ke dashboard, page tidak load dengan baik. Hanya sidebar yang terlihat."

## ⚡ Quick Diagnostic (5 menit)

### Step 1: Open Debug Tool
- Buka browser ke: `http://localhost:5500/debug-auth.html`
- Ini adalah special debug page yang sudah saya buat untuk cek auth status

### Step 2: Click These Buttons (In Order)
1. **"Check Auth Module"** - Check apakah EDU_AUTH loaded dan user exists?
2. **"Check Local Storage"** - Lihat apa yang tersimpan di browser storage
3. **"Validate User"** - Pastikan user data valid sesuai requirements

### Step 3: Screenshot Results
- Ambil screenshot dari hasil di atas dan share dengan mendiskusikan masalahnya

---

## 🛠️ Manual Debugging (Browser Console)

### Jika ingin trace dengan detail, buka **F12** → **Console** tab:

**Paste satu per satu:**

```javascript
// 1. Check if auth module loaded
console.log('1️⃣ EDU_AUTH loaded?', typeof EDU_AUTH !== 'undefined');
```

```javascript
// 2. Get current user
var user = EDU_AUTH.getCurrentUser();
console.log('2️⃣ Current user:', user);
```

```javascript
// 3. Check login status
var isLoggedIn = EDU_AUTH.isLoggedIn();
console.log('3️⃣ Is logged in?', isLoggedIn);
```

```javascript
// 4. Check storage keys
console.log('4️⃣ Users DB:', localStorage.getItem('edunusantara_users_db'));
```

```javascript
// 5. Check if data is correct type
if (user) {
    console.log('5️⃣ User kelas type:', typeof user.kelas, 'Value:', user.kelas);
}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "User is null/undefined"
- User object tidak tersimpan di localStorage
- **Solution:**
  1. Open `http://localhost:5500/debug-auth.html`
  2. Click "Clear All Storage" button
  3. Go back to login and register again with new credentials
  4. Don't close browser immediately after login

### Issue 2: "Kelas is string not number"
- User.kelas mungkin tersimpan sebagai string "7" bukan number 7
- **Solution:** Browser console run:
  ```javascript
  var user = EDU_AUTH.getCurrentUser();
  if (user) {
    user.kelas = parseInt(user.kelas, 10);  // Convert to number
    localStorage.setItem('edunusantara_current_user', JSON.stringify(user));
    location.reload();
  }
  ```

### Issue 3: "Validation failed"
- User object tidak punya semua required properties
- **Required:** `id` (string), `nama` (string), `kelas` (number 7-9)
- **Optional:** `avatar`, `createdAt`
- **Solution:** Run debug tool dan lihat hasil validation

### Issue 4: "edunusantara_current_user not found in storage"
- Session tidak tersimpan setelah login
- **Possible causes:**
  1. localStorage quota exceeded
  2. Redirect terlalu cepat
  3. Save function error
- **Solution:**
  1. Clear storage via debug tool
  2. Check browser console untuk error messages
  3. Register dengan data yang lebih simple (shorter names)

### Issue 5: "Dashboard page loads tapi main content kosong"
- JavaScript error atau CSS issue
- **Solution:**
  1. Open F12 → Console
  2. Look for red error messages
  3. Scroll up untuk melihat first error
  4. Share screenshot dengan error stack trace

---

## 📋 Detailed Debug Steps

### A. Verify Local Storage

1. Open browser F12 → **Application** (or **Storage**)
2. Click **Local Storage** → localhost
3. Check these keys:

```
✓ edunusantara_current_user  (should have user object)
✓ edunusantara_users_db      (should have all registered users)
✓ edunusantara_session       (should be "1")
```

Expected structure of `edunusantara_current_user`:
```json
{
  "id": "user_1234567890_abc123",
  "nama": "Ahmad Rizki",
  "kelas": 7,
  "avatar": "👨‍🎓",
  "createdAt": "2024-01-02T10:30:45.123Z"
}
```

### B. Test Auth Directly

Browser console:
```javascript
// Create test user
var testUser = {
    id: 'test_' + Date.now(),
    nama: 'Test Ahmad',
    kelas: 7,
    avatar: '👨‍🎓'
};

// Try to set
var ok = EDU_AUTH.setCurrentUser(testUser);
console.log('Set user result:', ok);  // Should be true

// Try to get
var retrieved = EDU_AUTH.getCurrentUser();
console.log('Retrieved user:', retrieved);

// Check if logged in
console.log('Is logged in:', EDU_AUTH.isLoggedIn());  // Should be true
```

### C. Check for JavaScript Errors

During login/redirect:
1. Open F12 → **Console**
2. Clear any existing messages
3. Do the login process
4. Watch console for red error messages
5. Expand error to see full stack trace

Key errors to look for:
- `EDU_AUTH is not defined` → auth.js not loaded
- `Cannot read property 'xxx' of null` → user data missing
- `localStorage quota exceeded` → storage is full

### D. Test Dashboard Load

If you get past login:
1. You should see success message "Login berhasil!"
2. After ~500ms, should redirect to index.html
3. If stuck on login page, check console for error
4. If redirected but page blank, might be initialization error

---

## 🔧 If All Else Fails - Manual Reset

### Full Storage Reset:
```javascript
// Browser console
var keys = ['edunusantara_current_user', 'edunusantara_users_db', 'edunusantara_session', 'edunusantara_token', 'edunusantara_users_registry'];
keys.forEach(k => localStorage.removeItem(k));
console.log('All storage cleared');
location.href = 'edunusantara-lms/edunusantara-lms/login.html';
```

### Re-register Everything:
1. Go to login page (cleared from above)
2. Click register tab
3. Fill with simple credentials:
   - Username: `test123`
   - Nama: `Test User`
   - Password: `test123`
   - Kelas: `7`
4. Click register
5. Don't reload immediately, wait for redirect

---

## 📸 What to Share with Me

When asking for help, provide:

1. **Screenshot of:**
   - Login success message
   - Browser URL after redirect
   - What you see on screen (blank? white? menu only?)

2. **Debug Tool results** from http://localhost:5500/debug-auth.html:
   - Screenshot of output from all 3 checks

3. **Browser Console errors:**
   - F12 → Console → screenshot of any red text

4. **Steps you took:**
   - "I registered with username: X, password: Y"
   - "After clicking register, I saw: [message]"
   - "Then I was redirected to: [URL]"

---

## 🚀 Next Steps

Once you identify the issue from the debug tool:

1. If storage is empty → Data not saved on login
2. If storage has wrong data type → Data corruption
3. If validation fails → Missing required fields
4. If dashboard blank → JavaScript initialization error

Reply with results dan saya bisa fix the exact issue!

---

**Quick Start:** Just go to `http://localhost:5500/debug-auth.html` and click the buttons. That's the fastest way!
