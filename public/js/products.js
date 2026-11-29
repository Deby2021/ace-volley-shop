// products.js
// Home page: gets the products from the server (database) and shows them as cards.

async function loadProducts() {                           // load and show the products
  const grid = document.getElementById('products-grid');  // the box where cards go
  try {                                                   // try to get the data
    const response = await fetch('/api/products');        // GET /api/products (Express -> database)
    const products = await response.json();               // read the JSON list

    grid.innerHTML = '';                                  // remove the "Loading..." text
    products.forEach((product, index) => {                // for each product...
      const card = document.createElement('article');     // create an <article> card
      card.className = 'card reveal';                     // card style + scroll animation
      card.style.transitionDelay = index * 0.08 + 's';    // cards appear one after another
      card.innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <div class="card-body">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="card-footer">
            <span class="price">${formatPrice(product.price)}</span>
            <button class="btn btn-green btn-small" data-id="${product.id}">Add to basket</button>
          </div>
        </div>`;                                          // HTML of the card: picture, name, description, price, button

      card.querySelector('button').addEventListener('click', event => { // when "Add to basket" is clicked...
        const added = addToBasket(product);               // ✏️ CHANGED: add the product (main.js) and keep the answer
        if (!added) return;                               // ✏️ NEW: at the limit of 10 -> main.js already showed the error
        showToast(product.name + ' added to your basket! 🏐'); // show a message
        const button = event.currentTarget;               // the clicked button
        button.textContent = 'Added ✓';                   // change its text
        setTimeout(() => (button.textContent = 'Add to basket'), 1200); // change it back after 1.2 s
      });

      grid.appendChild(card);                             // put the card on the page
    });

    startReveal();                                        // start the animation for the new cards
  } catch (error) {                                       // if something went wrong...
    grid.innerHTML = '<p>Sorry, we could not load the products. Is the server running?</p>'; // show an error
  }
}

document.addEventListener('DOMContentLoaded', loadProducts); // run loadProducts() when the page is ready