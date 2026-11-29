// main.js
// Shared code used by EVERY page: basket storage, header, login status, toast messages and animations.

document.documentElement.classList.add('js');                 // ✏️ NEW: tells the CSS that JavaScript is working (for .js .reveal)

const MAX_QUANTITY = 10;                                      // ✏️ NEW: the same limit as the server (1 to 10 of each product)

// ---------- 1. BASKET (saved in the browser with localStorage) ----------

function getBasket() {                                        // read the basket
  try {                                                       // ✏️ NEW: try to read the saved basket
    const saved = localStorage.getItem('basket');             // get the saved text (or null)
    return saved ? JSON.parse(saved) : [];                    // turn the text into a list, or return an empty list
  } catch (error) {                                           // ✏️ NEW: the saved text is broken...
    return [];                                                // ✏️ NEW: ...so start with an empty basket
  }
}

function saveBasket(basket) {                                 // save the basket
  localStorage.setItem('basket', JSON.stringify(basket));     // turn the list into text and save it
  updateBasketCount();                                        // update the number in the header
}

function addToBasket(product) {                               // add one product to the basket
  const basket = getBasket();                                 // read the current basket
  const item = basket.find(i => i.id === product.id);         // is this product already in the basket?
  if (item) {                                                 // if yes...
    if (item.quantity >= MAX_QUANTITY) {                      // ✏️ NEW: already at the limit?
      showToast('You can buy up to ' + MAX_QUANTITY + ' of each product.', true); // ✏️ NEW: explain why
      return false;                                           // ✏️ NEW: tell the caller it was NOT added
    }
    item.quantity += 1;                                       // add 1 to the quantity
  } else {                                                    // if no...
    basket.push({                                             // add a new item
      id: product.id,                                         // product id
      name: product.name,                                     // product name
      price: product.price,                                   // product price
      image: product.image,                                   // product picture
      quantity: 1                                             // start with 1 unit
    });
  }
  saveBasket(basket);                                         // save the new basket
  return true;                                                // ✏️ NEW: tell the caller it was added
}

function removeFromBasket(id) {                               // remove a product completely
  const basket = getBasket().filter(i => i.id !== id);        // keep every item except this one
  saveBasket(basket);                                         // save the new basket
}

function changeQuantity(id, change) {                         // add or take away units (+1 or -1)
  const basket = getBasket();                                 // read the basket
  const item = basket.find(i => i.id === id);                 // find the item
  if (!item) return;                                          // stop if it does not exist
  if (item.quantity + change > MAX_QUANTITY) {                // ✏️ NEW: would it go over the limit?
    showToast('You can buy up to ' + MAX_QUANTITY + ' of each product.', true); // ✏️ NEW: explain why
    return;                                                   // ✏️ NEW: stop, do not change anything
  }
  item.quantity += change;                                    // change the quantity
  if (item.quantity <= 0) {                                   // if it reaches 0...
    removeFromBasket(id);                                     // remove it
  } else {                                                    // otherwise...
    saveBasket(basket);                                       // save it
  }
}

function getBasketTotal() {                                   // calculate the total price
  return getBasket().reduce((sum, i) => sum + i.price * i.quantity, 0); // add price x quantity of every item
}

function clearBasket() {                                      // empty the basket (after an order)
  saveBasket([]);                                             // save an empty list
}

function formatPrice(value) {                                 // show a number as money, e.g. 49.9 -> €49.90
  return '€' + Number(value).toFixed(2);                      // always 2 decimal places
}

// ---------- 2. HEADER ----------

function updateBasketCount() {                                // update the number next to "Basket"
  const counter = document.getElementById('basket-count');    // find the counter
  if (!counter) return;                                       // stop if the page has no counter
  const totalItems = getBasket().reduce((sum, i) => sum + i.quantity, 0); // count all units
  counter.textContent = totalItems;                           // show the number
  counter.classList.remove('bump');                           // remove the animation class...
  void counter.offsetWidth;                                   // ...force the browser to notice...
  counter.classList.add('bump');                              // ...and add it again so it plays again
}

async function checkLogin() {                                 // ask the server who is logged in
  const response = await fetch('/api/me');                    // GET /api/me
  const data = await response.json();                         // read the JSON answer
  const userArea = document.getElementById('user-area');      // "Hi, name" area
  const loginLink = document.getElementById('login-link');    // "Login" link
  const registerLink = document.getElementById('register-link'); // "Register" link
  const logoutLink = document.getElementById('logout-link');  // "Logout" link

  if (data.user) {                                            // somebody is logged in
    userArea.textContent = 'Hi, ' + data.user.name;           // show their name
    loginLink.parentElement.style.display = 'none';           // hide "Login"
    registerLink.parentElement.style.display = 'none';        // hide "Register"
    logoutLink.parentElement.style.display = '';              // show "Logout"
  } else {                                                    // nobody is logged in
    userArea.textContent = '';                                // no name
    loginLink.parentElement.style.display = '';               // show "Login"
    registerLink.parentElement.style.display = '';            // show "Register"
    logoutLink.parentElement.style.display = 'none';          // hide "Logout"
  }
  return data.user;                                           // give the user to whoever called this function
}

async function logout(event) {                                // log out
  event.preventDefault();                                     // do not follow the link
  await fetch('/api/logout', { method: 'POST' });             // POST /api/logout
  showToast('You are logged out. See you soon!');             // show a message
  setTimeout(() => (window.location.href = 'index.html'), 900); // go to the home page after 0.9 s
}

// ---------- 3. TOAST MESSAGE ----------

function showToast(message, isError = false) {                // show a small message in the corner
  const toast = document.getElementById('toast');             // find the toast box
  toast.textContent = message;                                // put the text inside
  toast.classList.toggle('error', isError);                   // red style if it is an error
  toast.classList.add('show');                                // slide it in
  clearTimeout(toast.timer);                                  // stop an old timer if there is one
  toast.timer = setTimeout(() => toast.classList.remove('show'), 2800); // slide it out after 2.8 s
}

// ---------- 4. ANIMATIONS ----------

function startReveal() {                                      // show elements when they scroll into view
  const observer = new IntersectionObserver(entries => {      // watch elements on the screen
    entries.forEach(entry => {                                // for each watched element...
      if (entry.isIntersecting) {                             // if it is visible now...
        entry.target.classList.add('visible');                // add the "visible" class (CSS animates it)
        observer.unobserve(entry.target);                     // stop watching it
      }
    });
  }, { threshold: 0.15 });                                    // start when 15% of it is visible
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el)); // watch every .reveal element
}

function launchConfetti() {                                   // confetti party after an order
  const colours = ['#009C3B', '#FFDF00', '#002776', '#FFFFFF']; // Brazil colours
  for (let i = 0; i < 80; i++) {                              // create 80 pieces
    const piece = document.createElement('div');              // new <div>
    piece.className = 'confetti';                             // use the .confetti style
    piece.style.left = Math.random() * 100 + 'vw';            // random position from left to right
    piece.style.background = colours[i % colours.length];     // pick a colour
    piece.style.animationDuration = 2 + Math.random() * 2 + 's'; // fall for 2 to 4 seconds
    piece.style.animationDelay = Math.random() * 0.5 + 's';   // start at slightly different times
    document.body.appendChild(piece);                         // put it on the page
    setTimeout(() => piece.remove(), 5000);                   // delete it after 5 s
  }
}

// ---------- 5. RUN WHEN THE PAGE LOADS ----------

document.addEventListener('DOMContentLoaded', () => {         // wait until the HTML is ready
  updateBasketCount();                                        // show the basket number
  checkLogin();                                               // show login status in the header
  startReveal();                                              // start the scroll animations

  const logoutLink = document.getElementById('logout-link');  // find "Logout"
  if (logoutLink) logoutLink.addEventListener('click', logout); // run logout() when clicked

  const toggle = document.querySelector('.menu-toggle');      // hamburger button (phones)
  const links = document.querySelector('.nav-links');         // the menu
  toggle.addEventListener('click', () => {                    // when the button is clicked...
    const open = links.classList.toggle('open');              // open or close the menu
    toggle.setAttribute('aria-expanded', open);               // tell screen readers if it is open
  });

  links.querySelectorAll('a').forEach(link => {              // ✏️ NEW: for every link in the menu...
    link.addEventListener('click', () => {                    // ✏️ NEW: when it is clicked...
      links.classList.remove('open');                         // ✏️ NEW: close the menu (phones)
      toggle.setAttribute('aria-expanded', 'false');          // ✏️ NEW: tell screen readers it is closed
    });
  });
});