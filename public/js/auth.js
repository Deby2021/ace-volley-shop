// auth.js
// Register and login pages: form validation in the browser + sending data to the server.

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;  // check the email format (text@text.text)

function setError(input, message) {                 // show or clear an error under a field
  const errorText = document.getElementById(input.id + '-error'); // find the error <span> for this field
  errorText.textContent = message;                  // put the message (or empty text)
  input.classList.toggle('invalid', message !== ''); // red border + shake if there is an error
  input.setAttribute('aria-invalid', message !== ''); // tell screen readers if the field is wrong
}

// ---------- REGISTER FORM ----------
const registerForm = document.getElementById('register-form'); // find the register form (only on register.html)

if (registerForm) {                                 // only run on the register page
  registerForm.addEventListener('submit', async event => { // when the form is sent...
    event.preventDefault();                         // stop the page from reloading

    const name = document.getElementById('name');         // name field
    const email = document.getElementById('email');       // email field
    const password = document.getElementById('password'); // password field
    const confirm = document.getElementById('confirm');   // confirm password field

    let valid = true;                               // start by thinking everything is fine

    setError(name, name.value.trim().length < 2 ? 'Please enter your name (min. 2 letters).' : '');   // check name
    setError(email, emailPattern.test(email.value.trim()) ? '' : 'Please enter a valid email.');      // check email
    setError(password, password.value.length < 6 ? 'Password needs at least 6 characters.' : '');    // check password
    setError(confirm, confirm.value !== password.value ? 'Passwords do not match.' : '');            // check both passwords are equal

    [name, email, password, confirm].forEach(i => { if (i.classList.contains('invalid')) valid = false; }); // any field with an error?
    if (!valid) return;                             // stop if there is an error

    const button = registerForm.querySelector('button[type="submit"]'); // ✏️ NEW: the Register button
    button.disabled = true;                         // ✏️ NEW: stop double clicks while we wait
    button.textContent = 'Creating account...';     // ✏️ NEW: show that something is happening

    try {                                           // ✏️ NEW: try to talk to the server
      const response = await fetch('/api/register', { // POST /api/register
        method: 'POST',                             // send data
        headers: { 'Content-Type': 'application/json' }, // the data is JSON
        body: JSON.stringify({                      // the data
          name: name.value.trim(),                  // name
          email: email.value.trim(),                // email
          password: password.value                  // password (the server will hash it)
        })
      });
      const data = await response.json();           // read the answer

      if (response.ok) {                            // success (status 201)
        showToast(data.message);                    // "Account created!"
        setTimeout(() => (window.location.href = 'login.html'), 1200); // go to the login page
        return;                                     // ✏️ NEW: success: keep the button disabled (we are leaving the page)
      }
      showToast(data.error, true);                  // error from the server (e.g. email already registered)
    } catch (error) {                               // ✏️ NEW: the server is off or there is no internet
      showToast('Could not connect to the server. Please try again.', true); // ✏️ NEW: explain
    }

    button.disabled = false;                        // ✏️ NEW: something went wrong: the user can try again
    button.textContent = 'Register';                // ✏️ NEW: original button text
  });
}

// ---------- LOGIN FORM ----------
const loginForm = document.getElementById('login-form'); // find the login form (only on login.html)

if (loginForm) {                                    // only run on the login page
  loginForm.addEventListener('submit', async event => { // when the form is sent...
    event.preventDefault();                         // stop the page from reloading

    const email = document.getElementById('email');       // email field
    const password = document.getElementById('password'); // password field

    setError(email, emailPattern.test(email.value.trim()) ? '' : 'Please enter a valid email.'); // check email
    setError(password, password.value === '' ? 'Please enter your password.' : '');              // check password
    if (email.classList.contains('invalid') || password.classList.contains('invalid')) return;   // stop if there is an error

    const button = loginForm.querySelector('button[type="submit"]'); // ✏️ NEW: the Log in button
    button.disabled = true;                         // ✏️ NEW: stop double clicks while we wait
    button.textContent = 'Logging in...';           // ✏️ NEW: show that something is happening

    try {                                           // ✏️ NEW: try to talk to the server
      const response = await fetch('/api/login', {  // POST /api/login
        method: 'POST',                             // send data
        headers: { 'Content-Type': 'application/json' }, // the data is JSON
        body: JSON.stringify({ email: email.value.trim(), password: password.value }) // email and password
      });
      const data = await response.json();           // read the answer

      if (response.ok) {                            // login worked
        showToast(data.message);                    // "Welcome back, name!"
        const next = new URLSearchParams(window.location.search).get('next'); // was the user going to checkout?
        const safeNext = /^[a-z]+\.html$/.test(next || '') ? next : 'index.html'; // ✏️ NEW: only a page of our own site (stops an open redirect)
        setTimeout(() => (window.location.href = safeNext), 1000); // go there, or to the home page
        return;                                     // ✏️ NEW: success: keep the button disabled (we are leaving the page)
      }
      showToast(data.error, true);                  // "Wrong email or password."
      password.value = '';                          // clear the password field
    } catch (error) {                               // ✏️ NEW: the server is off or there is no internet
      showToast('Could not connect to the server. Please try again.', true); // ✏️ NEW: explain
    }

    button.disabled = false;                        // ✏️ NEW: something went wrong: the user can try again
    button.textContent = 'Log in';                  // ✏️ NEW: original button text
  });
}