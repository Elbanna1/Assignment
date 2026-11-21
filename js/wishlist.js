/**
 * wishlist.js - User Wishlist Logic
 */

$(document).ready(function() {
    if (!$('#wishlist-page-container').length) return;

    renderWishlist();

    // Event: Remove from Wishlist
    $(document).on('click', '.btn-remove-wishlist', function() {
        const carId = $(this).data('car-id');
        StorageManager.removeFromWishlist(carId);
        updateBadgeCounts();
        renderWishlist();
        showToast('Item removed from your wishlist.', 'info');
    });

    // Event: Move to Cart
    $(document).on('click', '.btn-wishlist-to-cart', function() {
        const carId = $(this).data('car-id');
        const car = StorageManager.getCarById(carId);
        if (car) {
            StorageManager.addToCart(carId, 1);
            StorageManager.removeFromWishlist(carId);
            updateBadgeCounts();
            renderWishlist();
            showToast(`Moved <strong>${car.name}</strong> to your shopping cart!`, 'success');
        }
    });

    function renderWishlist() {
        const wishlistCars = StorageManager.getWishlistItemsWithDetails();
        const container = $('#wishlist-items-container');
        const emptyState = $('#wishlist-empty-state');
        const contentState = $('#wishlist-content-state');

        if (wishlistCars.length === 0) {
            emptyState.removeClass('d-none');
            contentState.addClass('d-none');
            return;
        }

        emptyState.addClass('d-none');
        contentState.removeClass('d-none');
        container.empty();

        wishlistCars.forEach(car => {
            const cardHtml = `
                <div class="col-12 col-md-6 col-lg-4 mb-4">
                    <div class="card car-card shadow-sm h-100">
                        <div class="car-card-img-wrapper">
                            <img src="${car.image}" class="car-card-img" alt="${car.name}"
                                 onerror="this.onerror=null; this.src=CarShopDB.getFallbackImage('${car.name.replace(/'/g, "\\'")}', '${car.brand}');">
                            <span class="badge bg-dark car-card-badge">${car.brand}</span>
                        </div>
                        <div class="car-card-body">
                            <h5 class="car-card-title text-truncate">${car.name}</h5>
                            <div class="car-card-specs">
                                <span><i class="bi bi-calendar3"></i> ${car.year}</span>
                                <span><i class="bi bi-fuel-pump"></i> ${car.fuelType}</span>
                                <span><i class="bi bi-speedometer2"></i> ${car.mileage}</span>
                            </div>
                            <div class="car-card-price">${formatCurrency(car.price)}</div>
                            <div class="d-flex gap-2 mt-auto">
                                <button class="btn btn-primary btn-sm flex-fill btn-wishlist-to-cart" data-car-id="${car.id}">
                                    <i class="bi bi-cart-plus"></i> Move to Cart
                                </button>
                                <button class="btn btn-outline-danger btn-sm btn-remove-wishlist" data-car-id="${car.id}" title="Remove">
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
