// basket.js
// Basket page: shows the products in the basket, lets the user change/remove them and shows the total.

function renderBasket() {                                 // draw the basket on the page
  const basket = getBasket();                             // read the basket (main.js)
  const container = document.getElementById('basket-container'); // the box for the table

  if (basket.length === 0) {                              // basket is empty?
    container.innerHTML = `
      <div class="empty-message">
        <div class="emoji">🏐</div>
        <h3>Your basket is empty</h3>
        <p>Find something nice in our shop!</p><br>
        <a href="index.html#products" class="btn btn-green">Go shopping</a>
      </div>`;                                            // show a friendly message with a button
    return;                                               // stop here
  }

  let rows = '';                                          // HTML text for the table rows
  basket.forEach(item => {                                // for each item...
    rows += `
      <tr data-id="${item.id}">
        <td>
          <div class="basket-product">
            <img src="${item.image}" alt="${item.name}">
            <strong>${item.name}</strong>
          </div>
        </td>
        <td>${formatPrice(item.price)}</td>
        <td>
          <div class="qty-box">
            <button class="qty-btn" data-action="minus" aria-label="Remove one">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-action="plus" aria-label="Add one">+</button>
          </div>
        </td>
        <td><strong>${formatPrice(item.price * item.quantity)}</strong></td>
        <td><button class="remove-btn" data-action="remove">Remove ✕</button></td>
      </tr>`;                                             // one row: product, price, quantity, subtotal, remove
  });

  container.innerHTML = `
    <div class="table-wrap">
      <table class="basket-table">
        <thead>
          <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="summary">
      <p class="total">Total: <span>${formatPrice(getBasketTotal())}</span></p>
      <div>
        <a href="index.html#products" class="btn btn-outline">Keep shopping</a>
        <a href="checkout.html" class="btn btn-green">Go to checkout →</a>
      </div>
    </div>`;                                              // ✏️ CHANGED: the table is inside <div class="table-wrap"> (side scroll on phones)
}

function focusTitle() {                                   // ✏️ NEW: move the keyboard focus to the page title
  const title = document.querySelector('.section-title'); // ✏️ NEW: the "Your Basket" title
  title.setAttribute('tabindex', '-1');                   // ✏️ NEW: a title cannot get focus by default; -1 allows it from JavaScript only
  title.focus();                                          // ✏️ NEW: put the focus there
}

document.addEventListener('click', event => {            // listen to every click on the page
  const button = event.target.closest('[data-action]');   // was a basket button clicked?
  if (!button) return;                                    // no -> do nothing
  const row = button.closest('tr');                       // the row of that product
  const id = Number(row.dataset.id);                      // the product id (dataset is text -> turn into a number)
  const action = button.dataset.action;                   // ✏️ NEW: "plus", "minus" or "remove"

  if (action === 'plus' || action === 'minus') {          // ✏️ CHANGED: "+" and "−" in one block
    changeQuantity(id, action === 'plus' ? 1 : -1);       // ✏️ CHANGED: +1 or -1 (main.js stops at 10)
    renderBasket();                                       // draw again
    const same = document.querySelector(`tr[data-id="${id}"] [data-action="${action}"]`); // ✏️ NEW: the same button in the new table
    if (same) same.focus();                               // ✏️ NEW: put the keyboard focus back on it
    else focusTitle();                                    // ✏️ NEW: the product is gone -> focus the page title
  } else if (action === 'remove') {                       // "Remove" button
    if (row.classList.contains('removing')) return;       // ✏️ NEW: already being removed? ignore the second click
    row.classList.add('removing');                        // play the fade-out animation
    setTimeout(() => {                                    // wait for the animation...
      removeFromBasket(id);                               // remove the product
      renderBasket();                                     // draw again
      showToast('Product removed from your basket.');     // show a message
      focusTitle();                                       // ✏️ NEW: the button is gone -> focus the page title
    }, 400);                                              // 0.4 seconds
  }
});

document.addEventListener('DOMContentLoaded', renderBasket); // draw the basket when the page is ready