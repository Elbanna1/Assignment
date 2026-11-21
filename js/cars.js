/**
 * cars.js - Cars Catalog Page Logic
 * 
 * Features:
 * - Search by car name, brand, or description
 * - Filter by Brand (All, BMW, Mercedes, Toyota, etc.)
 * - Filter by Price Range (dynamic min/max)
 * - Sort by Price (Low-to-High, High-to-Low), Year (Newest), Name (A-Z)
 * - Responsive Car Cards with View Details, Add to Cart, Add to Wishlist
 */

$(document).ready(function() {
    // Only run if we are on the cars catalog page
    if (!$('#cars-container').length) return;

    let allCars = StorageManager.getCars();

    // Populate Brand Filter dynamically based on available cars
    populateBrandFilter(allCars);

    // Read URL search params if navigated from global search
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get('search');
    const initialBrand = urlParams.get('brand');

    if (initialSearch) {
        $('#search-input').val(initialSearch);
    }
    if (initialBrand) {
        $('#filter-brand').val(initialBrand);
    }

    // Initialize display
    applyFiltersAndRender();

    // Event Listeners for Filters, Search & Sorting
    $('#search-input').on('input', applyFiltersAndRender);
    $('#filter-brand').on('change', applyFiltersAndRender);
    $('#filter-price-range').on('input', function() {
        $('#price-display').text(formatCurrency($(this).val()));
        applyFiltersAndRender();
    });
    $('#sort-select').on('change', applyFiltersAndRender);

    // Reset Filters Button
    $('#btn-reset-filters').on('click', function() {
        $('#search-input').val('');
        $('#filter-brand').val('all');
        $('#filter-price-range').val(100000);
        $('#price-display').text(formatCurrency(100000));
        $('#sort-select').val('default');
        applyFiltersAndRender();
    });

    function populateBrandFilter(cars) {
        const brandSelect = $('#filter-brand');
        const brands = [...new Set(cars.map(c => c.brand))].sort();
        brands.forEach(brand => {
            brandSelect.append(`<option value="${brand}">${brand}</option>`);
        });
    }

    function applyFiltersAndRender() {
        // Always refresh from storage to catch newly added admin cars
        allCars = StorageManager.getCars();

        const searchQuery = $('#search-input').val().toLowerCase().trim();
        const selectedBrand = $('#filter-brand').val();
        const maxPrice = parseFloat($('#filter-price-range').val()) || 100000;
        const sortBy = $('#sort-select').val();

        // 1. Filter
        let filtered = allCars.filter(car => {
            // Text search
            const matchesSearch = !searchQuery || 
                car.name.toLowerCase().includes(searchQuery) ||
                car.brand.toLowerCase().includes(searchQuery) ||
                car.description.toLowerCase().includes(searchQuery) ||
                car.year.toString().includes(searchQuery);

            // Brand match
            const matchesBrand = (selectedBrand === 'all' || !selectedBrand) || 
                car.brand.toLowerCase() === selectedBrand.toLowerCase();

            // Price match
            const matchesPrice = car.price <= maxPrice;

            return matchesSearch && matchesBrand && matchesPrice;
        });

        // 2. Sort
        if (sortBy === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'year-new') {
            filtered.sort((a, b) => b.year - a.year);
        } else if (sortBy === 'name-asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        // 3. Render
        renderCars(filtered);
    }

    function renderCars(cars) {
        const container = $('#cars-container');
        const countSpan = $('#cars-count');
        container.empty();

        countSpan.text(cars.length);

        if (cars.length === 0) {
            container.html(`
                <div class="col-12 text-center py-5">
                    <i class="bi bi-search text-muted" style="font-size: 3rem;"></i>
                    <h4 class="mt-3">No cars match your criteria</h4>
                    <p class="text-muted">Try clearing filters or searching for another keyword or brand.</p>
                    <button class="btn btn-outline-primary" id="btn-clear-empty-filters">Clear All Filters</button>
                </div>
            `);
            $('#btn-clear-empty-filters').on('click', function() {
                $('#btn-reset-filters').trigger('click');
            });
            return;
        }

        cars.forEach(car => {
            container.append(createCarCardHtml(car));
        });
    }
});
