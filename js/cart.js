/**
 * cart.js - Shopping Cart Logic
 * 
 * Features:
 * - List cart items with image, name, category, price, quantity controls
 * - Live update subtotal and total calculations
 * - Remove item & Clear Cart
 * - Empty cart placeholder
 * - Proceed to checkout with authentication check
 */

$(document).ready(function() {
    if (!$('#cart-view-container').length) return;

    renderCart();

    // Event Delegation: Quantity Increment
    $(document).on('click', '.btn-qty-plus', function() {
        const foodId = $(this).data('food-id');
        const input = $(`#qty-input-${foodId}`);
        let currentQty = parseInt(input.val(), 10) || 1;
        currentQty++;
        input.val(currentQty);
        StorageManager.updateCartQuantity(foodId, currentQty);
        updateBadgeCounts();
        renderCart();
    });

    // Event Delegation: Quantity Decrement
    $(document).on('click', '.btn-qty-minus', function() {
        const foodId = $(this).data('food-id');
        const input = $(`#qty-input-${foodId}`);
        let currentQty = parseInt(input.val(), 10) || 1;
        if (currentQty > 1) {
            currentQty--;
            input.val(currentQty);
            StorageManager.updateCartQuantity(foodId, currentQty);
            updateBadgeCounts();
            renderCart();
        } else {
            // Confirm deletion when reducing below 1
            if (confirm('Do you want to remove this food from your cart?')) {
                StorageManager.removeFromCart(foodId);
                updateBadgeCounts();
                renderCart();
                showToast('Item removed from cart.', 'info');
            }
        }
    });

    // Event Delegation: Remove Item Button
    $(document).on('click', '.btn-remove-cart-item', function() {
        const foodId = $(this).data('food-id');
        const foodName = $(this).data('food-name') || 'this food';
        if (confirm(`Remove "${foodName}" from your shopping cart?`)) {
            StorageManager.removeFromCart(foodId);
            updateBadgeCounts();
            renderCart();
            showToast('Item removed from cart.', 'info');
        }
    });

    // Clear Cart Button
    $('#btn-clear-cart').on('click', function() {
        if (confirm('Are you sure you want to clear your entire shopping cart?')) {
            StorageManager.clearCart();
            updateBadgeCounts();
            renderCart();
            showToast('Shopping cart cleared.', 'info');
        }
    });

    // Proceed to Checkout Button
    $('#btn-proceed-checkout').on('click', function(e) {
        e.preventDefault();
        const cart = StorageManager.getCart();
        if (cart.length === 0) {
            showToast('Your shopping cart is empty.', 'warning');
            return;
        }

        const currentUser = StorageManager.getCurrentUser();
        if (!currentUser) {
            // Guest attempted to checkout -> prompt with Auth Modal or Redirect
            $('#authRequiredModal').modal('show');
        } else {
            // Logged-in user -> proceed directly
            window.location.href = 'checkout.html';
        }
    });

    function renderCart() {
        const cartItems = StorageManager.getCartItemsWithDetails();
        const cartTableBody = $('#cart-items-tbody');
        const emptyState = $('#cart-empty-state');
        const contentState = $('#cart-content-state');

        if (cartItems.length === 0) {
            emptyState.removeClass('d-none');
            contentState.addClass('d-none');
            return;
        }

        emptyState.addClass('d-none');
        contentState.removeClass('d-none');
        cartTableBody.empty();

        let subtotal = 0;

        cartItems.forEach(item => {
            const food = item.food;
            const lineTotal = food.price * item.quantity;
            subtotal += lineTotal;

            const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center gap-3">
                            <img src="${food.image}" class="cart-thumbnail" alt="${food.name}"
                                 onerror="this.onerror=null; this.src=FoodShopDB.getFallbackImage('${food.name.replace(/'/g, "\\'")}', '${food.category}');">
                            <div>
                                <h6 class="mb-0 fw-bold">
                                    <a href="food-details.html?id=${food.id}" class="text-dark text-decoration-none">${food.name}</a>
                                </h6>
                                <small class="text-muted"><span class="badge bg-secondary">${food.category}</span> ${food.calories} kcal</small>
                            </div>
                        </div>
                    </td>
                    <td class="align-middle fw-semibold">${formatCurrency(food.price)}</td>
                    <td class="align-middle">
                        <div class="input-group qty-control">
                            <button class="btn btn-outline-secondary btn-sm btn-qty-minus" data-food-id="${food.id}" type="button">-</button>
                            <input type="text" class="form-control form-control-sm text-center" id="qty-input-${food.id}" value="${item.quantity}" readonly>
                            <button class="btn btn-outline-secondary btn-sm btn-qty-plus" data-food-id="${food.id}" type="button">+</button>
                        </div>
                    </td>
                    <td class="align-middle fw-bold text-primary">${formatCurrency(lineTotal)}</td>
                    <td class="align-middle text-end">
                        <button class="btn btn-outline-danger btn-sm btn-remove-cart-item" data-food-id="${food.id}" data-food-name="${food.name}" title="Remove Item">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            cartTableBody.append(row);
        });

        // Summary Calculations (Simple University Assignment Level)
        const docFee = subtotal > 0 ? DELIVERY_FEE : 0; // Flat delivery fee
        const grandTotal = subtotal + docFee;

        $('#cart-subtotal-display').text(formatCurrency(subtotal));
        $('#cart-fee-display').text(formatCurrency(docFee));
        $('#cart-total-display').text(formatCurrency(grandTotal));
    }
});
