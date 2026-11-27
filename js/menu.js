/**
 * menu.js - Menu Page Logic
 * 
 * Features:
 * - Search by food name, category, or description
 * - Filter by Category (All, Burgers, Pizza, Desserts, etc.)
 * - Filter by Price Range (dynamic min/max)
 * - Sort by Price (Low-to-High, High-to-Low), Calories (Lowest), Name (A-Z)
 * - Responsive Food Cards with View Details, Add to Cart, Add to Wishlist
 */

$(document).ready(function() {
    // Only run if we are on the foods catalog page
    if (!$('#foods-container').length) return;

    let allFoods = StorageManager.getFoods();

    // Populate Category Filter dynamically based on available foods
    populateBrandFilter(allFoods);

    // Read URL search params if navigated from global search
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get('search');
    const initialBrand = urlParams.get('category');

    if (initialSearch) {
        $('#search-input').val(initialSearch);
    }
    if (initialBrand) {
        $('#filter-category').val(initialBrand);
    }

    // Initialize display
    applyFiltersAndRender();

    // Event Listeners for Filters, Search & Sorting
    $('#search-input').on('input', applyFiltersAndRender);
    $('#filter-category').on('change', applyFiltersAndRender);
    $('#filter-price-range').on('input', function() {
        $('#price-display').text(formatCurrency($(this).val()));
        applyFiltersAndRender();
    });
    $('#sort-select').on('change', applyFiltersAndRender);

    // Reset Filters Button
    $('#btn-reset-filters').on('click', function() {
        $('#search-input').val('');
        $('#filter-category').val('all');
        $('#filter-price-range').val(500);
        $('#price-display').text(formatCurrency(500));
        $('#sort-select').val('default');
        applyFiltersAndRender();
    });

    function populateBrandFilter(foods) {
        const brandSelect = $('#filter-category');
        const categories = [...new Set(foods.map(c => c.category))].sort();
        categories.forEach(category => {
            brandSelect.append(`<option value="${category}">${category}</option>`);
        });
    }

    function applyFiltersAndRender() {
        // Always refresh from storage to catch newly added admin foods
        allFoods = StorageManager.getFoods();

        const searchQuery = $('#search-input').val().toLowerCase().trim();
        const selectedBrand = $('#filter-category').val();
        const maxPrice = parseFloat($('#filter-price-range').val()) || 500;
        const sortBy = $('#sort-select').val();

        // 1. Filter
        let filtered = allFoods.filter(food => {
            // Text search
            const matchesSearch = !searchQuery || 
                food.name.toLowerCase().includes(searchQuery) ||
                food.category.toLowerCase().includes(searchQuery) ||
                food.description.toLowerCase().includes(searchQuery) ||
                food.calories.toString().includes(searchQuery);

            // Category match
            const matchesBrand = (selectedBrand === 'all' || !selectedBrand) || 
                food.category.toLowerCase() === selectedBrand.toLowerCase();

            // Price match
            const matchesPrice = food.price <= maxPrice;

            return matchesSearch && matchesBrand && matchesPrice;
        });

        // 2. Sort
        if (sortBy === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'calories-low') {
            filtered.sort((a, b) => a.calories - b.calories);
        } else if (sortBy === 'name-asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        // 3. Render
        renderFoods(filtered);
    }

    function renderFoods(foods) {
        const container = $('#foods-container');
        const countSpan = $('#foods-count');
        container.empty();

        countSpan.text(foods.length);

        if (foods.length === 0) {
            container.html(`
                <div class="col-12 text-center py-5">
                    <i class="bi bi-search text-muted" style="font-size: 3rem;"></i>
                    <h4 class="mt-3">No foods match your criteria</h4>
                    <p class="text-muted">Try clearing filters or searching for another keyword or category.</p>
                    <button class="btn btn-outline-primary" id="btn-clear-empty-filters">Clear All Filters</button>
                </div>
            `);
            $('#btn-clear-empty-filters').on('click', function() {
                $('#btn-reset-filters').trigger('click');
            });
            return;
        }

        foods.forEach(food => {
            container.append(createFoodCardHtml(food));
        });
    }
});
