// Wait for DOM to be fully loaded before running any code
document.addEventListener('DOMContentLoaded', function() {
    
    // ==================== PRODUCT DATA ====================
    // Array of all products for the store
    const products = [
        { id: "p1", name: "Graphic Printed T-Shirt", price: 1299, category: "tshirt", image: "images/tshirt-graphic.jpg", description: "Cool graphic print, 100% cotton" },
        { id: "p2", name: "Oversized Streetwear T-Shirt", price: 1499, category: "tshirt", image: "images/street-oversized-tshirt.jpg ", description: "Relaxed fit street style" },
        { id: "p3", name: "Slim Fit Casual Shirt", price: 1799, category: "shirt", image:"images/shirt-slim.jpg", description: "Perfect for casual outings" },
        { id: "p4", name: "Denim Jacket", price: 2999, category: "jacket", image: " images/jacket-denim.jpg", description: "Classic denim jacket" },
        { id: "p5", name: "Ripped Slim Fit Jeans", price: 1999, category: "jeans", image: " images/jeans-ripped.jpg", description: "Trendy ripped design" },
        { id: "p6", name: "Cargo Pants", price: 2199, category: "jeans", image: " images/pants-cargo.jpg", description: "Utility style cargo pants" },
        { id: "p7", name: "Classic Sneakers", price: 2499, category: "shoes", image: "  images/shoes-sneakers.jpg", description: "Comfortable everyday sneakers" },
        { id: "p8", name: "Leather Wallet", price: 999, category: "accessories", image: "  images/wallet-leather.jpg", description: "Genuine leather wallet" }
    ];
    
    // ==================== CART FUNCTIONS ====================
    
    // Get cart from localStorage or return empty cart
    function getCart() {
        try {
            const cart = localStorage.getItem('funkyCart');
            if (cart) {
                return JSON.parse(cart);
            }
        } catch (e) {
            console.error("Error reading cart:", e);
        }
        return { items: [], totalQuantity: 0, totalPrice: 0 };
    }
    
    // Save cart to localStorage
    function saveCart(cart) {
        try {
            localStorage.setItem('funkyCart', JSON.stringify(cart));
            updateCartCountDisplay();
        } catch (e) {
            console.error("Error saving cart:", e);
            alert("Unable to save cart. Please check storage settings.");
        }
    }
    
    // Add product to cart
    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        const cart = getCart();
        const existingItem = cart.items.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                image: product.image
            });
        }
        
        // Recalculate totals
        cart.totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        cart.totalPrice = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        saveCart(cart);
        alert(`${product.name} added to cart!`);
    }
    
    // Update cart count badge on all pages
    function updateCartCountDisplay() {
        const cart = getCart();
        const cartCountElements = document.querySelectorAll('#cart-count, #mobile-cart-count');
        cartCountElements.forEach(el => {
            if (el) el.textContent = cart.totalQuantity;
        });
    }
    
    // Remove item from cart
    function removeFromCart(productId) {
        let cart = getCart();
        cart.items = cart.items.filter(item => item.id !== productId);
        cart.totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        cart.totalPrice = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        saveCart(cart);
        
        // Refresh cart page if we're on it
        if (window.location.pathname.includes('cart.html')) {
            displayCartItems();
        }
        updateCartCountDisplay();
    }
    
    // Update quantity of item in cart
    function updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            removeFromCart(productId);
            return;
        }
        if (newQuantity > 99) newQuantity = 99;
        
        let cart = getCart();
        const item = cart.items.find(i => i.id === productId);
        if (item) {
            item.quantity = newQuantity;
            cart.totalQuantity = cart.items.reduce((sum, i) => sum + i.quantity, 0);
            cart.totalPrice = cart.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            saveCart(cart);
            
            if (window.location.pathname.includes('cart.html')) {
                displayCartItems();
            }
        }
        updateCartCountDisplay();
    }
    
    // ==================== DISPLAY FUNCTIONS ====================
    
    // Display products on shop page with search and filter
    function displayShopProducts() {
        const container = document.getElementById('all-products-grid');
        if (!container) return;
        
        let filteredProducts = [...products];
        
        // Get current search term
        const searchInput = document.getElementById('search-input');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        
        // Get current category filter
        const activeFilter = document.querySelector('.filter-btn.active');
        const category = activeFilter ? activeFilter.getAttribute('data-category') : 'all';
        
        // Apply search filter
        if (searchTerm) {
            filteredProducts = filteredProducts.filter(p => 
                p.name.toLowerCase().includes(searchTerm) || 
                p.category.toLowerCase().includes(searchTerm)
            );
        }
        
        // Apply category filter
        if (category !== 'all') {
            filteredProducts = filteredProducts.filter(p => p.category === category);
        }
        
        const noProductsMsg = document.getElementById('no-products-message');
        if (filteredProducts.length === 0) {
            if (noProductsMsg) noProductsMsg.style.display = 'block';
            container.innerHTML = '';
            return;
        }
        
        if (noProductsMsg) noProductsMsg.style.display = 'none';
        
        // Generate HTML for each product
        container.innerHTML = filteredProducts.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x400?text=Image+Not+Found'">
                <h3>${product.name}</h3>
                <p class="price">₹${product.price}</p>
                <p class="description">${product.description}</p>
                <button onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        `).join('');
    }
    
    // Display featured products on home page
    function displayFeaturedProducts() {
        const container = document.getElementById('featured-products');
        if (!container) return;
        
        const featured = products.slice(0, 4);
        container.innerHTML = featured.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x400?text=Image+Not+Found'">
                <h3>${product.name}</h3>
                <p class="price">₹${product.price}</p>
                <p class="description">${product.description}</p>
                <button onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        `).join('');
    }
    
    // Display cart items on cart page
    function displayCartItems() {
        const container = document.getElementById('cart-items-list');
        const totalItemsSpan = document.getElementById('cart-total-items');
        const totalPriceSpan = document.getElementById('cart-total-price');
        const emptyMsg = document.getElementById('empty-cart-message');
        const cartSummary = document.getElementById('cart-summary');
        const checkoutBtn = document.getElementById('checkout-btn');
        
        const cart = getCart();
        
        if (cart.items.length === 0) {
            if (container) container.innerHTML = '';
            if (emptyMsg) emptyMsg.style.display = 'block';
            if (cartSummary) cartSummary.style.display = 'none';
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }
        
        if (emptyMsg) emptyMsg.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'block';
        if (checkoutBtn) checkoutBtn.disabled = false;
        
        if (totalItemsSpan) totalItemsSpan.textContent = cart.totalQuantity;
        if (totalPriceSpan) totalPriceSpan.textContent = cart.totalPrice;
        
        if (container) {
            container.innerHTML = cart.items.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80x80?text=Image'">
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        <p class="cart-item-price">₹${item.price}</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                    <button class="remove-item" onclick="removeFromCart('${item.id}')">Remove</button>
                </div>
            `).join('');
        }
    }
    
    // ==================== CHECKOUT MODAL ====================
    
    function showCheckoutModal() {
        const cart = getCart();
        if (cart.items.length === 0) {
            alert("Your cart is empty!");
            return;
        }
        
        const modal = document.getElementById('checkout-modal');
        const summaryDiv = document.getElementById('modal-order-summary');
        
        if (summaryDiv) {
            summaryDiv.innerHTML = `
                <strong>Order Summary:</strong><br>
                ${cart.items.map(item => `${item.name} x${item.quantity} - ₹${item.price * item.quantity}`).join('<br>')}
                <br><strong>Total: ₹${cart.totalPrice}</strong>
            `;
        }
        
        if (modal) modal.style.display = 'block';
    }
    
    function closeModal() {
        const modal = document.getElementById('checkout-modal');
        if (modal) modal.style.display = 'none';
    }
    
    function placeOrder(event) {
        event.preventDefault();
        
        // Get form values
        const fullName = document.getElementById('full-name')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();
        const email = document.getElementById('email')?.value.trim();
        const houseNo = document.getElementById('house-no')?.value.trim();
        const building = document.getElementById('building')?.value.trim();
        const street = document.getElementById('street')?.value.trim();
        const area = document.getElementById('area')?.value.trim();
        const landmark = document.getElementById('landmark')?.value.trim();
        const city = document.getElementById('city')?.value.trim();
        const state = document.getElementById('state')?.value.trim();
        const pincode = document.getElementById('pincode')?.value.trim();
        
        // Validation
        if (!fullName || !phone || !houseNo || !building || !street || !area || !city || !state || !pincode) {
            alert("Please fill all required fields!");
            return;
        }
        
        if (!/^\d{10}$/.test(phone)) {
            alert("Please enter a valid 10-digit phone number!");
            return;
        }
        
        if (!/^\d{6}$/.test(pincode)) {
            alert("Please enter a valid 6-digit pincode!");
            return;
        }
        
        const cart = getCart();
        const address = `${houseNo}, ${building}, ${street}, ${area}${landmark ? ', ' + landmark : ''}, ${city}, ${state} - ${pincode}`;
        
        // Build WhatsApp message
        let message = `🛍️ NEW ORDER - 46 Funky Outfit 🛍️%0A%0A`;
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `👤 CUSTOMER DETAILS%0A`;
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `Name: ${fullName}%0A`;
        message += `Phone: ${phone}%0A`;
        if (email) message += `Email: ${email}%0A`;
        message += `%0A`;
        
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `📦 ORDER DETAILS%0A`;
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        cart.items.forEach(item => {
            message += `${item.name} x${item.quantity} - ₹${item.price * item.quantity}%0A`;
        });
        message += `%0A`;
        
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `💰 TOTAL: ₹${cart.totalPrice}%0A`;
        message += `━━━━━━━━━━━━━━━━━━━━━%0A%0A`;
        
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `🏠 DELIVERY LOCATION%0A`;
        message += `━━━━━━━━━━━━━━━━━━━━━%0A`;
        message += `Address: ${address}%0A%0A`;
        message += `🚚 Ready for delivery! Shipping across India.`;
        
        const whatsappUrl = `https://wa.me/918072714199?text=${message}`;
        window.open(whatsappUrl, '_blank');
        
        // Clear cart after order
        saveCart({ items: [], totalQuantity: 0, totalPrice: 0 });
        
        closeModal();
        
        // Redirect to shop or refresh cart page
        if (window.location.pathname.includes('cart.html')) {
            displayCartItems();
            updateCartCountDisplay();
        }
        
        alert("Order placed! You will be redirected to WhatsApp to complete your order.");
    }
    
    // ==================== CONTACT PAGE FUNCTIONS ====================
    
    function setupContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('contact-name')?.value.trim();
            const email = document.getElementById('contact-email')?.value.trim();
            const message = document.getElementById('contact-message')?.value.trim();
            
            if (!name || !email || !message) {
                alert("Please fill all fields!");
                return;
            }
            
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Please enter a valid email address!");
                return;
            }
            
            const successMsg = document.getElementById('form-success');
            if (successMsg) successMsg.style.display = 'block';
            form.reset();
            
            setTimeout(() => {
                if (successMsg) successMsg.style.display = 'none';
            }, 3000);
        });
    }
    
    function copyAddress() {
        const address = "46 Funky Outfit, Bypass Road, Vaniyambadi, Tirupattur District, Tamil Nadu - 635751";
        navigator.clipboard.writeText(address).then(() => {
            alert("Address copied to clipboard!");
        }).catch(() => {
            alert("Unable to copy address. Please copy manually.");
        });
    }
    
    // ==================== SEARCH & FILTER ====================
    
    function setupSearchAndFilter() {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', function() {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    displayShopProducts();
                }, 300);
            });
        }
        
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                displayShopProducts();
            });
        });
    }
    
    // ==================== MOBILE MENU ====================
    
    function setupMobileMenu() {
        const toggleBtn = document.getElementById('menuToggle');
        const navLinks = document.getElementById('navLinks');
        
        if (toggleBtn && navLinks) {
            toggleBtn.addEventListener('click', function() {
                navLinks.classList.toggle('active');
            });
            
            // Close menu when clicking a link
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                });
            });
        }
    }
    
    // ==================== INITIALIZATION ====================
    
    // Make functions globally accessible for onclick handlers
    window.addToCart = addToCart;
    window.removeFromCart = removeFromCart;
    window.updateQuantity = updateQuantity;
    window.showCheckoutModal = showCheckoutModal;
    window.placeOrder = placeOrder;
    window.copyAddress = copyAddress;
    window.closeModal = closeModal;
    
    // Initialize based on current page
    const pagePath = window.location.pathname;
    
    if (pagePath.includes('index.html') || pagePath === '/' || pagePath === '/index.html') {
        displayFeaturedProducts();
    }
    
    if (pagePath.includes('shop.html')) {
        displayShopProducts();
        setupSearchAndFilter();
    }
    
    if (pagePath.includes('cart.html')) {
        displayCartItems();
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', showCheckoutModal);
        }
    }
    
    if (pagePath.includes('contact.html')) {
        setupContactForm();
        const copyBtn = document.getElementById('copy-address-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', copyAddress);
        }
    }
    
    // Modal close handlers
    const modal = document.getElementById('checkout-modal');
    if (modal) {
        const closeBtn = modal.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }
        window.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        const addressForm = document.getElementById('address-form');
        if (addressForm) {
            addressForm.addEventListener('submit', placeOrder);
        }
    }
    
    setupMobileMenu();
    updateCartCountDisplay();
});