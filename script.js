// ========================
// State Management
// ========================
let products = [];
let cart = [];

// ========================
// DOM Elements
// ========================
const productsGrid = document.getElementById('productsGrid');
const cartCount = document.getElementById('cartCount');
const cartEmpty = document.getElementById('cartEmpty');
const cartItems = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const totalAmount = document.getElementById('totalAmount');
const confirmBtn = document.getElementById('confirmBtn');
const modalOverlay = document.getElementById('modalOverlay');
const modalItems = document.getElementById('modalItems');
const modalTotalAmount = document.getElementById('modalTotalAmount');
const newOrderBtn = document.getElementById('newOrderBtn');

// ========================
// Fetch Products
// ========================
async function loadProducts() {
    try {
        const response = await fetch('./data.json');
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// ========================
// Render Products
// ========================
function renderProducts() {
    productsGrid.innerHTML = products.map((product, index) => `
    <article class="product-card" data-index="${index}">
      <div class="product-image-wrapper">
        <picture>
          <source srcset="${product.image.desktop}" media="(min-width: 1024px)">
          <source srcset="${product.image.tablet}" media="(min-width: 640px)">
          <img 
            src="${product.image.mobile}" 
            alt="${product.name}" 
            class="product-image"
            id="productImage-${index}"
          >
        </picture>
        <div class="product-actions">
          <button class="add-to-cart-btn" id="addBtn-${index}" onclick="addToCart(${index})">
            <img src="./assets/images/icon-add-to-cart.svg" alt="Add to cart">
            Add to Cart
          </button>
          <div class="quantity-selector" id="quantitySelector-${index}">
            <button class="quantity-btn" onclick="decreaseQuantity(${index})">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="2" fill="none" viewBox="0 0 10 2">
                <path fill="#fff" d="M0 .375h10v1.25H0V.375Z"/>
              </svg>
            </button>
            <span class="quantity-display" id="quantityDisplay-${index}">1</span>
            <button class="quantity-btn" onclick="increaseQuantity(${index})">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
                <path fill="#fff" d="M10 4.375H5.625V0h-1.25v4.375H0v1.25h4.375V10h1.25V5.625H10v-1.25Z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <span class="product-price">$${product.price.toFixed(2)}</span>
      </div>
    </article>
  `).join('');
}

// ========================
// Cart Functions
// ========================
function addToCart(index) {
    const product = products[index];
    const existingItem = cart.find(item => item.index === index);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            index,
            name: product.name,
            price: product.price,
            quantity: 1,
            thumbnail: product.image.thumbnail
        });
    }

    updateProductUI(index);
    renderCart();
}

function increaseQuantity(index) {
    const item = cart.find(item => item.index === index);
    if (item) {
        item.quantity++;
        updateProductUI(index);
        renderCart();
    }
}

function decreaseQuantity(index) {
    const item = cart.find(item => item.index === index);
    if (item) {
        item.quantity--;
        if (item.quantity <= 0) {
            removeFromCart(index);
        } else {
            updateProductUI(index);
            renderCart();
        }
    }
}

function removeFromCart(index) {
    cart = cart.filter(item => item.index !== index);
    resetProductUI(index);
    renderCart();
}

function updateProductUI(index) {
    const item = cart.find(item => item.index === index);
    const addBtn = document.getElementById(`addBtn-${index}`);
    const quantitySelector = document.getElementById(`quantitySelector-${index}`);
    const quantityDisplay = document.getElementById(`quantityDisplay-${index}`);
    const productImage = document.getElementById(`productImage-${index}`);

    if (item) {
        addBtn.style.display = 'none';
        quantitySelector.classList.add('active');
        quantityDisplay.textContent = item.quantity;
        productImage.classList.add('selected');
    }
}

function resetProductUI(index) {
    const addBtn = document.getElementById(`addBtn-${index}`);
    const quantitySelector = document.getElementById(`quantitySelector-${index}`);
    const productImage = document.getElementById(`productImage-${index}`);

    addBtn.style.display = 'flex';
    quantitySelector.classList.remove('active');
    productImage.classList.remove('selected');
}

// ========================
// Render Cart
// ========================
function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartEmpty.style.display = 'flex';
        cartItems.innerHTML = '';
        cartFooter.style.display = 'none';
    } else {
        cartEmpty.style.display = 'none';
        cartFooter.style.display = 'block';

        cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="cart-item-details">
            <span class="cart-item-quantity">${item.quantity}x</span>
            <span class="cart-item-price">@ $${item.price.toFixed(2)}</span>
            <span class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        </div>
        <button class="remove-item-btn" onclick="removeFromCart(${item.index})">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
            <path fill="#CAAFA7" d="M8.375 9.375 5 6 1.625 9.375l-1-1L4 5 .625 1.625l1-1L5 4 8.375.625l1 1L6 5l3.375 3.375-1 1Z"/>
          </svg>
        </button>
      </div>
    `).join('');

        totalAmount.textContent = `$${totalPrice.toFixed(2)}`;
    }
}

// ========================
// Modal Functions
// ========================
function showConfirmationModal() {
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    modalItems.innerHTML = cart.map(item => `
    <div class="modal-item">
      <img src="${item.thumbnail}" alt="${item.name}" class="modal-item-image">
      <div class="modal-item-info">
        <h4>${item.name}</h4>
        <div class="modal-item-details">
          <span class="modal-item-quantity">${item.quantity}x</span>
          <span class="modal-item-price">@ $${item.price.toFixed(2)}</span>
        </div>
      </div>
      <span class="modal-item-total">$${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');

    modalTotalAmount.textContent = `$${totalPrice.toFixed(2)}`;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function startNewOrder() {
    // Reset all product UIs
    cart.forEach(item => resetProductUI(item.index));

    // Clear cart
    cart = [];
    renderCart();
    hideModal();
}

// ========================
// Event Listeners
// ========================
confirmBtn.addEventListener('click', showConfirmationModal);
newOrderBtn.addEventListener('click', startNewOrder);

modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
        hideModal();
    }
});

// ========================
// Initialize
// ========================
loadProducts();
