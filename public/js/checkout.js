// checkout.js
// Checkout page: shows the order summary and sends the order to the server (no real payment).

function renderSummary() {                                // show the products and total
  const basket = getBasket();                             // read the basket (main.js)
  const list = document.getElementById('order-list');     // the <ul> list
  list.innerHTML = basket.map(item => `
    <li>
      <span>${item.quantity} × ${item.name}</span>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
    </li>`).join('');                                     // one <li> per product
  document.getElementById('order-total').textContent = formatPrice(getBasketTotal()); // show the total
}

async function startCheckout() {                          // runs when the page opens
  if (getBasket().length === 0) {                         // empty basket?
    window.location.href = 'basket.html';                 // go back to the basket page
    return;                                               // stop
  }

  const user = await checkLogin();                        // ask the server who is logged in (main.js)
  if (!user) {                                            // not logged in?
    showToast('Please log in to finish your order.', true); // show a message
    setTimeout(() => (window.location.href = 'login.html?next=checkout.html'), 1200); // go to login, then come back
    return;                                               // stop
  }

  document.getElementById('full-name').value = user.name; // fill in the name for the user
  renderSummary();                                        // show the summary
}

const checkoutForm = document.getElementById('checkout-form'); // the checkout form

checkoutForm.addEventListener('submit', async event => {  // when "Place order" is clicked...
  event.preventDefault();                                 // stop the page from reloading

  const address = document.getElementById('address');     // address field
  const errorText = document.getElementById('address-error'); // error text under it

  if (address.value.trim().length < 5) {                  // validation: address too short?
    errorText.textContent = 'Please enter your full delivery address.'; // show the error
    address.classList.add('invalid');                     // red border + shake
    address.setAttribute('aria-invalid', 'true');         // ✏️ NEW: tell screen readers the field is wrong
    return;                                               // stop
  }
  errorText.textContent = '';                             // clear the error
  address.classList.remove('invalid');                    // remove the red border
  address.setAttribute('aria-invalid', 'false');          // ✏️ NEW: tell screen readers the field is fine

  const button = checkoutForm.querySelector('button[type="submit"]'); // ✏️ CHANGED: the "Place order" button
  button.disabled = true;                                 // stop double clicks
  button.textContent = 'Placing order...';                // show it is working

  const items = getBasket().map(i => ({ id: i.id, quantity: i.quantity })); // send only id + quantity (server checks prices)

  try {                                                   // ✏️ NEW: try to talk to the server
    const response = await fetch('/api/orders', {         // POST /api/orders
      method: 'POST',                                     // send data
      headers: { 'Content-Type': 'application/json' },    // the data is JSON
      body: JSON.stringify({ items, address: address.value.trim() }) // basket items + address
    });
    const data = await response.json();                   // read the answer

    if (response.ok) {                                    // order saved in the database
      clearBasket();                                      // empty the basket
      const area = document.getElementById('checkout-area'); // the area with the two columns
      area.className = '';                                // remove the two-column layout so the message is centred
      area.innerHTML = `
        <div class="confirmation">
          <div class="check">✓</div>
          <h2 tabindex="-1">Thank you for your order!</h2>
          <p>Your order number is <strong>#${data.orderId}</strong>.</p>
          <p>Total paid: <strong>${formatPrice(data.total)}</strong></p>
          <p>We will send your volleyball gear soon. 🏐</p><br>
          <a href="index.html" class="btn btn-green">Back to the shop</a>
        </div>`;                                          // show the confirmation message
      area.querySelector('h2').focus();                   // ✏️ NEW: the form is gone -> move the keyboard focus to the message
      launchConfetti();                                   // confetti animation (main.js)
      return;                                             // ✏️ NEW: success: stop here (the button is gone)
    }

    if (response.status === 401) {                        // ✏️ NEW: the session ended (e.g. the server restarted)
      showToast('Your session ended. Please log in again.', true); // ✏️ NEW: explain
      setTimeout(() => (window.location.href = 'login.html?next=checkout.html'), 1200); // ✏️ NEW: login, then come back
      return;                                             // ✏️ NEW: stop (the basket is still saved)
    }

    showToast(data.error, true);                          // other error from the server (e.g. quantity over 10)
  } catch (error) {                                       // ✏️ NEW: the server is off or there is no internet
    showToast('Could not connect to the server. Please try again.', true); // ✏️ NEW: explain
  }

  button.disabled = false;                                // something went wrong: turn the button on again
  button.textContent = 'Place order';                     // put the text back
});

document.addEventListener('DOMContentLoaded', startCheckout); // run startCheckout() when the page is ready