/**
 * wishlist.js - User Wishlist Logic
 */

$(document).ready(function() {
    if (!$('#wishlist-page-container').length) return;

    renderWishlist();

    // Event: Remove from Wishlist
    $(document).on('click', '.btn-remove-wishlist', function() {
        const foodId = $(this).data('food-id');
        StorageManager.removeFromWishlist(foodId);
        updateBadgeCounts();
        renderWishlist();
        showToast('Item removed from your wishlist.', 'info');
    });

    // Event: Move to Cart
    $(document).on('click', '.btn-wishlist-to-cart', function() {
        const foodId = $(this).data('food-id');
        const food = StorageManager.getFoodById(foodId);
        if (food) {
            StorageManager.addToCart(foodId, 1);
            StorageManager.removeFromWishlist(foodId);
            updateBadgeCounts();
            renderWishlist();
            showToast(`Moved <strong>${food.name}</strong> to your shopping cart!`, 'success');
        }
    });

    function renderWishlist() {
        const wishlistFoods = StorageManager.getWishlistItemsWithDetails();
        const container = $('#wishlist-items-container');
        const emptyState = $('#wishlist-empty-state');
        const contentState = $('#wishlist-content-state');

        if (wishlistFoods.length === 0) {
            emptyState.removeClass('d-none');
            contentState.addClass('d-none');
            return;
        }

        emptyState.addClass('d-none');
        contentState.removeClass('d-none');
        container.empty();

        wishlistFoods.forEach(food => {
            const cardHtml = `
                <div class="col-12 col-md-6 col-lg-4 mb-4">
                    <div class="card food-card shadow-sm h-100">
                        <div class="food-card-img-wrapper">
                            <img src="${food.image}" class="food-card-img" alt="${food.name}"
                                 onerror="this.onerror=null; this.src=FoodShopDB.getFallbackImage('${food.name.replace(/'/g, "\\'")}', '${food.category}');">
                            <span class="badge bg-dark food-card-badge">${food.category}</span>
                        </div>
                        <div class="food-card-body">
                            <h5 class="food-card-title text-truncate">${food.name}</h5>
                            <div class="food-card-specs">
                                <span><i class="bi bi-fire"></i> ${food.calories} kcal</span>
                                <span><i class="bi bi-egg-fried"></i> ${food.dietType}</span>
                                <span><i class="bi bi-clock"></i> ${food.prepTime}</span>
                            </div>
                            <div class="food-card-price">${formatCurrency(food.price)}</div>
                            <div class="d-flex gap-2 mt-auto">
                                <button class="btn btn-primary btn-sm flex-fill btn-wishlist-to-cart" data-food-id="${food.id}">
                                    <i class="bi bi-cart-plus"></i> Move to Cart
                                </button>
                                <button class="btn btn-outline-danger btn-sm btn-remove-wishlist" data-food-id="${food.id}" title="Remove">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.append(cardHtml);
        });
    }
});
