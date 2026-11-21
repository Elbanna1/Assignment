/**
 * car-details.js - Single Car Details Page Logic
 */

$(document).ready(function() {
    if (!$('#car-details-section').length) return;

    // Get car ID from URL query parameters (?id=...)
    const urlParams = new URLSearchParams(window.location.search);
    const carId = parseInt(urlParams.get('id'), 10);

    if (!carId) {
        renderNotFound();
        return;
    }

    const car = StorageManager.getCarById(carId);
    if (!car) {
        renderNotFound();
        return;
    }

    // Populate Page Elements
    $('#breadcrumb-car-name').text(car.name);
    $('#car-title').text(car.name);
    $('#car-brand-badge').text(car.brand);
    $('#car-year-badge').text(car.year);
    $('#car-price').text(formatCurrency(car.price));
    $('#car-description').text(car.description);

    // Specifications
    $('#spec-engine').text(car.engine || 'Standard 4-Cylinder');
    $('#spec-transmission').text(car.transmission || 'Automatic');
    $('#spec-fuel').text(car.fuelType || 'Gasoline');
    $('#spec-mileage').text(car.mileage || '0 km');
    $('#spec-color').text(car.color || 'White');
    $('#spec-status').html(car.isAvailable ? '<span class="text-success"><i class="bi bi-check-circle-fill"></i> In Stock & Ready</span>' : '<span class="text-danger"><i class="bi bi-x-circle-fill"></i> Sold Out</span>');

    // Car Image
    const mainImg = $('#car-main-image');
    mainImg.attr('src', car.image);
    mainImg.on('error', function() {
        $(this).attr('src', CarShopDB.getFallbackImage(car.name, car.brand));
    });

    // Wishlist Button State
    updateWishlistButtonState(car.id);

    // Add to Cart Button Click
    $('#btn-add-car-cart').on('click', function() {
        const qty = parseInt($('#car-order-qty').val(), 10) || 1;
        StorageManager.addToCart(car.id, qty);
        updateBadgeCounts();
        showToast(`Added <strong>${qty}x ${car.name}</strong> to your cart!`, 'success');
    });

    // Add to Wishlist Button Click
    $('#btn-toggle-car-wishlist').on('click', function() {
        const result = StorageManager.toggleWishlist(car.id);
        updateBadgeCounts();
        updateWishlistButtonState(car.id);

        if (result.inWishlist) {
            showToast(`Added <strong>${car.name}</strong> to your wishlist.`, 'success');
        } else {
            showToast(`Removed <strong>${car.name}</strong> from wishlist.`, 'info');
        }
    });

    // Render Similar Cars
    renderSimilarCars(car);

    function updateWishlistButtonState(id) {
        const inWishlist = StorageManager.isInWishlist(id);
        const btn = $('#btn-toggle-car-wishlist');
        if (inWishlist) {
            btn.html('<i class="bi bi-heart-fill text-danger me-1"></i> In Wishlist').addClass('btn-outline-danger').removeClass('btn-outline-secondary');
        } else {
            btn.html('<i class="bi bi-heart me-1"></i> Add to Wishlist').addClass('btn-outline-secondary').removeClass('btn-outline-danger');
        }
    }

    function renderSimilarCars(currentCar) {
        const allCars = StorageManager.getCars();
        // Similar by same brand or close in price, excluding current car
        const similar = allCars
            .filter(c => c.id !== currentCar.id)
            .sort((a, b) => (a.brand === currentCar.brand ? -1 : 1))
            .slice(0, 4);

        const container = $('#similar-cars-container');
        container.empty();

        if (similar.length === 0) {
            $('#similar-cars-section').hide();
            return;
        }

        similar.forEach(car => {
            container.append(createCarCardHtml(car));
        });
    }

    function renderNotFound() {
        $('#car-details-section').html(`
            <div class="container py-5 text-center">
                <i class="bi bi-exclamation-triangle text-warning" style="font-size: 3.5rem;"></i>
                <h2 class="mt-3">Car Not Found</h2>
                <p class="text-muted">The automobile you are looking for does not exist or has been removed.</p>
                <a href="cars.html" class="btn btn-primary mt-2">
                    <i class="bi bi-arrow-left"></i> Return to Cars Catalog
                </a>
            </div>
        `);
    }
});
