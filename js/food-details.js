/**
 * food-details.js - Single Food Details Page Logic
 */

$(document).ready(function() {
    if (!$('#food-details-section').length) return;

    // Get food ID from URL query parameters (?id=...)
    const urlParams = new URLSearchParams(window.location.search);
    const foodId = parseInt(urlParams.get('id'), 10);

    if (!foodId) {
        renderNotFound();
        return;
    }

    const food = StorageManager.getFoodById(foodId);
    if (!food) {
        renderNotFound();
        return;
    }

    // Populate Page Elements
    $('#breadcrumb-food-name').text(food.name);
    $('#food-title').text(food.name);
    $('#food-category-badge').text(food.category);
    $('#food-calories-badge').text(food.calories + ' kcal');
    $('#food-price').text(formatCurrency(food.price));
    $('#food-description').text(food.description);

    // Specifications
    $('#spec-ingredients').text(food.ingredients || 'Standard 4-Cylinder');
    $('#spec-portion').text(food.portion || 'Automatic');
    $('#spec-diet').text(food.dietType || 'Mixed');
    $('#spec-prepTime').text(food.prepTime || '15 min');
    $('#spec-spice').text(food.spiceLevel || 'White');
    $('#spec-status').html(food.isAvailable ? '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Available Now</span>' : '<span class="text-danger"><i class="bi bi-x-circle-fill"></i> Currently Unavailable</span>');

    // Food Image
    const mainImg = $('#food-main-image');
    mainImg.attr('src', food.image);
    mainImg.on('error', function() {
        $(this).attr('src', FoodShopDB.getFallbackImage(food.name, food.category));
    });

    // Wishlist Button State
    updateWishlistButtonState(food.id);

    // Add to Cart Button Click
    $('#btn-add-food-cart').on('click', function() {
        const qty = parseInt($('#food-order-qty').val(), 10) || 1;
        StorageManager.addToCart(food.id, qty);
        updateBadgeCounts();
        showToast(`Added <strong>${qty}x ${food.name}</strong> to your cart!`, 'success');
    });

    // Add to Wishlist Button Click
    $('#btn-toggle-food-wishlist').on('click', function() {
        const result = StorageManager.toggleWishlist(food.id);
        updateBadgeCounts();
        updateWishlistButtonState(food.id);

        if (result.inWishlist) {
            showToast(`Added <strong>${food.name}</strong> to your wishlist.`, 'success');
        } else {
            showToast(`Removed <strong>${food.name}</strong> from wishlist.`, 'info');
        }
    });

    // Render Similar Foods
    renderSimilarFoods(food);

    function updateWishlistButtonState(id) {
        const inWishlist = StorageManager.isInWishlist(id);
        const btn = $('#btn-toggle-food-wishlist');
        if (inWishlist) {
            btn.html('<i class="bi bi-heart-fill text-danger me-1"></i> In Wishlist').addClass('btn-outline-danger').removeClass('btn-outline-secondary');
        } else {
            btn.html('<i class="bi bi-heart me-1"></i> Add to Wishlist').addClass('btn-outline-secondary').removeClass('btn-outline-danger');
        }
    }

    function renderSimilarFoods(currentFood) {
        const allFoods = StorageManager.getFoods();
        // Similar by same category or close in price, excluding current food
        const similar = allFoods
            .filter(c => c.id !== currentFood.id)
            .sort((a, b) => (a.category === currentFood.category ? -1 : 1))
            .slice(0, 4);

        const container = $('#similar-foods-container');
        container.empty();

        if (similar.length === 0) {
            $('#similar-foods-section').hide();
            return;
        }

        similar.forEach(food => {
            container.append(createFoodCardHtml(food));
        });
    }

    function renderNotFound() {
        $('#food-details-section').html(`
            <div class="container py-5 text-center">
                <i class="bi bi-exclamation-triangle text-warning" style="font-size: 3.5rem;"></i>
                <h2 class="mt-3">Food Not Found</h2>
                <p class="text-muted">The dish you are looking for does not exist or has been removed from the menu.</p>
                <a href="menu.html" class="btn btn-primary mt-2">
                    <i class="bi bi-arrow-left"></i> Return to Foods Catalog
                </a>
            </div>
        `);
    }
});
