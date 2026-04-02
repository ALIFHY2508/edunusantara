# Quick Start - Testing the Fixed Login & Register System

## 🚀 Super Quick Test (2 minutes)

### Step 1: Open Login Page
Navigate to: `http://localhost:5500/edunusantara-lms/edunusantara-lms/login.html`

### Step 2: Register New User
1. Click **"Daftar"** (Register) tab
2. Fill the form:
   ```
   Username:       ahmad123
   Nama Tampilan:  Ahmad Rizki
   Password:       password123
   Kelas:          7
   Avatar:         (any)
   ```
3. Click **"Buat Akun Baru"** button
4. Expected result: ✅ Green success message "Pendaftaran berhasil! Mengalihkan ke dashboard..."
5. Should automatically redirect to `index.html` (dashboard)

### Step 3: Login with Same Credentials
1. Navigate back to `http://localhost:5500/edunusantara-lms/edunusantara-lms/login.html`
2. Click **"Masuk"** (Login) tab
3. Fill the form with SAME credentials:
   ```
   Username:       ahmad123
   Nama Tampilan:  Ahmad Rizki
   Password:       password123
   Kelas:          7
   ```
4. Click **"Masuk ke Dashboard"** button
5. Expected result: ✅ Green success message "Login berhasil! Mengalihkan ke dashboard..."
6. Should redirect to `index.html` (dashboard)

### Done! ✅ Both registration and login are now working!

---

## 📋 Detailed Testing Scenarios

### Scenario 1: Register Multiple Users

Register 3 different users and verify all show in leaderboard:

```
User 1:
  Username:       ahmad_class7
  Nama Tampilan:  Ahmad Rizki
  Password:       pass123456
  Kelas:          7

User 2:
  Username:       siti_class8
  Nama Tampilan:  Siti Rahma
  Password:       siti2024pw
  Kelas:          8

User 3:
  Username:       budi_class9
  Nama Tampilan:  Budi Santoso
  Password:       budibud88
  Kelas:          9
```

After registering all 3:
- Go to `index.html` → Check leaderboard
- Should show all 3 users sorted by class
- Each should have their avatar and kelas

### Scenario 2: Test Error Handling

#### 2a: Wrong Username on Login
1. Go to Login page
2. Enter:
   ```
   Username:       nonexistent
   Password:       anything
   Nama Tampilan:  Dummy
   Kelas:          7
   ```
3. Expected error: ❌ "Username atau password salah"

#### 2b: Wrong Password
1. Login page
2. Register user first: `testuser` / `correctpass`
3. Try to login with:
   ```
   Username:       testuser
   Password:       wrongpass
   ```
4. Expected error: ❌ "Username atau password salah"

#### 2c: Duplicate Username
1. Register user: `duplicate123`
2. Try to register again with same username
3. Expected error: ❌ "Username sudah terdaftar"

#### 2d: Missing Fields
1. Try to submit registration with empty fields
2. Expected: Error for each empty field

#### 2e: Password Too Short
1. Try to register with password "12345" (5 characters)
2. Expected error: ❌ "Password harus diisi dengan minimal 6 karakter"

#### 2f: Username Too Short
1. Try to register with username "ab" (2 characters)
2. Expected error: ❌ "Username harus diisi dengan minimal 3 karakter"

### Scenario 3: Test Session Persistence

1. Register: `persistence123` / `testpass123`
2. You're redirected to index.html (logged in)
3. Refresh the page (F5)
4. Expected: Still logged in, dashboard loads without redirect to login
5. Navigate to another page (e.g., matematika.html)
6. Expected: Can access without re-login
7. Go back to login.html
8. Expected: Redirected to index.html (because you're already logged in)

### Scenario 4: Test Logout & Re-login

1. Logged in as some user
2. Click logout (wherever it is in your app)
3. Expected: Redirected to login.html
4. Try to access index.html directly
5. Expected: Redirected to login.html
6. Re-login with same credentials
7. Expected: Back to dashboard

### Scenario 5: Test Leaderboard Integration

1. Register 5 different users with different classes
2. Go to leaderboard (if available)
3. Expected: All 5 users appear in leaderboard
4. Groups by class should be correct:
   - Kelas 7 users in one section
   - Kelas 8 users in another
   - Kelas 9 users in another

### Scenario 6: Test Avatar Selection

1. During registration, try different avatars
2. Each avatar click should be highlighted
3. Check that the selected avatar appears:
   - In the user's profile
   - In the leaderboard (if shown)

---

## 🔍 Advanced Testing - Check Browser Storage

### Method 1: Using Browser DevTools

1. Open login.html
2. Press **F12** to open Developer Tools
3. Go to **Application** (or **Storage**) tab
4. Click **Local Storage** in left sidebar
5. Click the localhost:5500 entry
6. You should see these keys:
   - `edunusantara_users_db` - List of all registered users
   - `edunusantara_current_user` - Currently logged-in user
   - `edunusantara_users_registry` - User registry for leaderboard

### Method 2: Using Test Page

1. Open: `http://localhost:5500/test-auth.html`
2. Click the following buttons in order:

**Button 1: "Test localStorage Functions"**
- Expected: ✅ "localStorage functions work correctly"

**Button 2: "Test Registration Function"**
- Expected: ✅ "User registered successfully" + User ID + Display Name

**Button 3: "Test Login Function"**
- Expected: ✅ "Login verification passed" + Username + "correct"

**Button 4: "Test Duplicate Registration"**
- Expected: ✅ "Duplicate registration prevention working"

**Button 5: "Check localStorage Content"**
- Expected: Shows all registered users in storage

---

## 🐛 Troubleshooting

### Problem: "Gagal menyimpan sesi pengguna" after registration

**Solution:**
1. Check if EDU_AUTH module is loaded: Open DevTools Console
2. Type: `typeof EDU_AUTH` 
3. If it says "undefined", auth.js didn't load
4. Check that `<script src="utils/auth.js"></script>` is in login.html

### Problem: Login page doesn't appear before dashboard

**Solution:**
1. Check script.js has proper auth checking
2. Make sure script.js runs on every page load
3. Verify EDU_AUTH.isLoggedIn() returns correct value:
   - DevTools Console: `EDU_AUTH.isLoggedIn()`
   - Should return `true` after login, `false` before

### Problem: Users don't appear in leaderboard

**Solution:**
1. Check if leaderboard queries correct key
2. It should use: `EDU_AUTH.getAllRegisteredUsers()`
3. Verify registered users appear in localStorage['edunusantara_users_registry']

### Problem: Password comparison not working

**Note:** Current system uses plain text password comparison:
```javascript
if (user.password !== password) {
    throw new Error('Login failed');
}
```

This is for demo only. For production, use bcrypt or similar.

---

## ✅ Verification Checklist

After running all tests above, verify:

- [ ] Registration works with valid data
- [ ] Login works with correct credentials
- [ ] Wrong username shows error
- [ ] Wrong password shows error
- [ ] Duplicate username prevented
- [ ] Missing fields show errors
- [ ] Users appear in leaderboard
- [ ] Session persists after page refresh
- [ ] Cannot access protected pages without login
- [ ] Already logged-in users can't access login page
- [ ] All avatars selectable during registration
- [ ] localStorage has proper structure
- [ ] Test page shows all green checkmarks

---

## 📊 Test Results Log

Create this file to track your testing:

```
Date: [TODAY]
Tester: [YOUR NAME]

REGISTRATION TESTS:
✅ Register new user - PASS
✅ Duplicate username prevention - PASS
❌ [Any failures here]

LOGIN TESTS:
✅ Login with correct credentials - PASS
✅ Login with wrong password - PASS
❌ [Any failures here]

SESSION TESTS:
✅ Session persists after refresh - PASS
✅ Already logged-in users redirected - PASS
❌ [Any failures here]

INTEGRATION TESTS:
✅ Users appear in leaderboard - PASS
✅ Avatar displays correctly - PASS
❌ [Any failures here]

OVERALL STATUS: ✅ ALL TESTS PASSED / ❌ SOME TESTS FAILED

Notes:
[Add any observations here]
```

---

## 🎯 Expected Behavior Summary

| Action | Expected Behavior |
|--------|-------------------|
| Register new user | ✅ Account created, logged in, redirected to dashboard |
| Login with correct credentials | ✅ Logged in, redirected to dashboard |
| Login with wrong password | ❌ Error message, stay on login page, can retry |
| Access protected page without login | ❌ Redirected to login page |
| Already logged-in access login page | ✅ Redirected to dashboard |
| Refresh page while logged in | ✅ Remain logged in, no re-login needed |
| Explicit logout | ❌ Redirected to login, cannot access protected pages |
| Register with avatar | ✅ Avatar visible in profile and leaderboard |
| Check leaderboard | ✅ All registered users visible, grouped by class |
| Clear browser storage and reload | ❌ Redirected to login (session lost) |

---

## 🎓 Educational Value

This implementation demonstrates:
- ✅ HTML Form handling
- ✅ JavaScript form validation
- ✅ localStorage API usage
- ✅ Session management
- ✅ Error handling & user feedback
- ✅ Page authentication & authorization
- ✅ Data persistence
- ✅ User registry/database concept

Perfect for learning how login systems work before implementing with a real backend!

---

**Happy Testing! 🚀**

If you encounter any issues, check the browser console (F12) for error messages.
All errors should be logged with the prefix: `[EduNusantara Auth]`
