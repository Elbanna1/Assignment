/**
 * main.js - Shared Front-End Logic for Public Pages
 * 
 * Manages:
 * - Dynamic Navbar state (Guest vs. Logged-in User)
 * - Cart and Wishlist count badge updates
 * - Toast / Notification messages
 * - Logout handling
 * - Currency and Date formatting
 */

// Flat delivery fee (EGP) added to every order
const DELIVERY_FEE = 30;

$(document).ready(function() {
    // 1. Initialize Navbar User & Badge States
    updateNavbarState();
    updateBadgeCounts();

    // 2. Setup Global Logout Handler
    $(document).on('click', '#nav-logout-btn, .action-logout', function(e) {
        e.preventDefault();
        StorageManager.logoutUser();
        showToast('You have been logged out successfully.', 'info');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 800);
    });

    // 3. Highlight Current Nav Link
    highlightActiveNavLink();

    // 4. Global Search Bar in Header if present
    $('#global-search-form').on('submit', function(e) {
        e.preventDefault();
        const query = $('#global-search-input').val().trim();
        window.location.href = `menu.html?search=${encodeURIComponent(query)}`;
    });
});

/**
 * Format number into Egyptian Pound format (180 EGP)
 */
function formatCurrency(amount) {
    const num = parseFloat(amount) || 0;
    return num.toLocaleString('en-US') + ' EGP';
}

/**
 * Updates the navbar UI depending on whether a user is logged in
 */
function updateNavbarState() {
    const currentUser = StorageManager.getCurrentUser();
    const guestNav = $('#nav-guest-actions');
    const userNav = $('#nav-user-actions');

    if (currentUser) {
        // User is logged in
        if (guestNav.length) guestNav.addClass('d-none');
        if (userNav.length) {
            userNav.removeClass('d-none');
            $('#nav-user-name').text(currentUser.firstName || currentUser.username);
            
            // Avatar
            const avatarImg = $('#nav-user-avatar');
            if (avatarImg.length) {
                if (currentUser.profilePic) {
                    FoodShopDB.getImage(currentUser.profilePic).then(src => {
                        avatarImg.attr('src', src);
                    });
                } else {
                    avatarImg.attr('src', FoodShopDB.getFallbackAvatar(currentUser.firstName || currentUser.username));
                }
            }
        }
    } else {
        // Guest mode
        if (guestNav.length) guestNav.removeClass('d-none');
        if (userNav.length) userNav.addClass('d-none');
    }
}

/**
 * Refresh cart and wishlist badges in navigation
 */
function updateBadgeCounts() {
    const cartCount = StorageManager.getCartCount();
    const wishlistCount = StorageManager.getWishlistCount();

    $('.nav-cart-badge').text(cartCount);
    $('.nav-wishlist-badge').text(wishlistCount);

    if (cartCount > 0) {
        $('.nav-cart-badge').removeClass('d-none');
    } else {
        $('.nav-cart-badge').addClass('d-none');
    }

    if (wishlistCount > 0) {
        $('.nav-wishlist-badge').removeClass('d-none');
    } else {
        $('.nav-wishlist-badge').addClass('d-none');
    }
}

/**
 * Show a clean, non-intrusive toast alert message
 */
function showToast(message, type = 'success') {
    let container = $('#toast-container');
    if (!container.length) {
        $('body').append('<div id="toast-container" class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1090;"></div>');
        container = $('#toast-container');
    }

    const toastId = 'toast_' + Date.now();
    const bgClass = type === 'success' ? 'bg-success text-white' : 
                    type === 'danger' ? 'bg-danger text-white' : 
                    type === 'warning' ? 'bg-warning text-dark' : 'bg-primary text-white';

    const icon = type === 'success' ? 'bi-check-circle-fill' : 
                 type === 'danger' ? 'bi-exclamation-triangle-fill' : 
                 type === 'warning' ? 'bi-exclamation-circle-fill' : 'bi-info-circle-fill';

    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2">
                    <i class="bi ${icon} fs-5"></i>
                    <span>${message}</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;

    container.append(toastHtml);
    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl, { delay: 3500 });
    toast.show();

    toastEl.addEventListener('hidden.bs.toast', function () {
        toastEl.remove();
    });
}

/**
 * Automatically highlight the active navigation link based on current filename
 */
function highlightActiveNavLink() {
    const currentPath = window.location.pathname;
    const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

    $('.navbar-nav .nav-link').each(function() {
        const href = $(this).attr('href');
        if (href === pageName || (pageName === '' && href === 'index.html')) {
            $(this).addClass('active').attr('aria-current', 'page');
        } else {
            $(this).removeClass('active');
        }
    });
}

/**
 * Common HTML generator for a food card in listings
 */
function createFoodCardHtml(food) {
    const inWishlist = StorageManager.isInWishlist(food.id);
    const heartClass = inWishlist ? 'bi-heart-fill text-danger' : 'bi-heart';

    return `
        <div class="col-12 col-md-6 col-lg-3 mb-4">
            <div class="card food-card shadow-sm h-100">
                <div class="food-card-img-wrapper">
                    <img src="${food.image}" class="food-card-img" alt="${food.name}" 
                         onerror="this.onerror=null; this.src=FoodShopDB.getFallbackImage('${food.name.replace(/'/g, "\\'")}', '${food.category}');">
                    <span class="badge bg-dark food-card-badge">${food.category}</span>
                    <button class="food-card-wishlist-btn ${inWishlist ? 'active' : ''}" 
                            data-food-id="${food.id}" title="${inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}">
                        <i class="bi ${heartClass}"></i>
                    </button>
                </div>
                <div class="food-card-body">
                    <h5 class="food-card-title text-truncate" title="${food.name}">${food.name}</h5>
                    <div class="food-card-specs">
                        <span><i class="bi bi-fire"></i> ${food.calories} kcal</span>
                        <span><i class="bi bi-egg-fried"></i> ${food.dietType}</span>
                        <span><i class="bi bi-clock"></i> ${food.prepTime}</span>
                    </div>
                    <div class="food-card-price">${formatCurrency(food.price)}</div>
                    <div class="food-card-actions">
                        <a href="food-details.html?id=${food.id}" class="btn btn-outline-secondary btn-sm flex-fill">
                            <i class="bi bi-eye"></i> Details
                        </a>
                        <button class="btn btn-primary btn-sm flex-fill btn-add-to-cart" data-food-id="${food.id}">
                            <i class="bi bi-cart-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Global delegated event listeners for "Add to Cart" and "Wishlist" from any card
$(document).on('click', '.btn-add-to-cart', function(e) {
    e.preventDefault();
    const foodId = $(this).data('food-id');
    const food = StorageManager.getFoodById(foodId);
    if (food) {
        StorageManager.addToCart(foodId, 1);
        updateBadgeCounts();
        showToast(`Added <strong>${food.name}</strong> to your shopping cart!`, 'success');
    }
});

$(document).on('click', '.food-card-wishlist-btn', function(e) {
    e.preventDefault();
    const foodId = $(this).data('food-id');
    const food = StorageManager.getFoodById(foodId);
    const result = StorageManager.toggleWishlist(foodId);
    updateBadgeCounts();

    const icon = $(this).find('i');
    if (result.inWishlist) {
        $(this).addClass('active');
        icon.removeClass('bi-heart').addClass('bi-heart-fill text-danger');
        showToast(`Added <strong>${food ? food.name : 'Food'}</strong> to your wishlist.`, 'success');
    } else {
        $(this).removeClass('active');
        icon.removeClass('bi-heart-fill text-danger').addClass('bi-heart');
        showToast(`Removed from wishlist.`, 'info');
    }
});
