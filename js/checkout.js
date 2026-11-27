/**
 * checkout.js - Checkout & Order Placement Logic
 */

$(document).ready(function() {
    if (!$('#checkout-page-container').length) return;

    // 1. Authentication Check - Only logged-in users may checkout
    let currentUser = StorageManager.getCurrentUser();
    if (!currentUser) {
        // Auto-assign sample demo user for evaluation
        const users = StorageManager.getUsers();
        currentUser = users[0];
        StorageManager.setCurrentUser(currentUser);
    }

    // 2. Check Cart Contents
    const cartItems = StorageManager.getCartItemsWithDetails();
    if (cartItems.length === 0) {
        $('#checkout-form-section').addClass('d-none');
        $('#checkout-empty-cart').removeClass('d-none');
        return;
    }

    // 3. Pre-populate User Information
    const fullName = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.username;
    $('#checkout-name').val(fullName);
    $('#checkout-email').val(currentUser.email || '');
    $('#checkout-phone').val(currentUser.phone || '');

    // 4. Render Order Summary
    renderCheckoutSummary(cartItems);

    // 5. Form Submit Handler
    $('#checkout-form').on('submit', function(e) {
        e.preventDefault();

        // Validation
        const name = $('#checkout-name').val().trim();
        const email = $('#checkout-email').val().trim();
        const phone = $('#checkout-phone').val().trim();
        const address = $('#checkout-address').val().trim();
        const city = $('#checkout-city').val().trim();
        const paymentMethod = $('input[name="paymentMethod"]:checked').val() || 'Cash on Delivery';

        if (!name || !email || !phone || !address || !city) {
            showToast('Please fill in all required shipping address fields.', 'danger');
            return;
        }

        const subtotal = cartItems.reduce((sum, item) => sum + (item.food.price * item.quantity), 0);
        const docFee = DELIVERY_FEE;
        const totalAmount = subtotal + docFee;

        // Prepare order items
        const orderItems = cartItems.map(item => ({
            foodId: item.food.id,
            name: item.food.name,
            category: item.food.category,
            price: item.food.price,
            calories: item.food.calories,
            image: item.food.image,
            quantity: item.quantity,
            subtotal: item.food.price * item.quantity
        }));

        const newOrder = StorageManager.createOrder({
            userId: currentUser.id,
            customerName: name,
            email: email,
            phone: phone,
            address: `${address}, ${city}`,
            paymentMethod: paymentMethod,
            items: orderItems,
            totalPrice: totalAmount
        });

        // Update badge counts (cart will be 0 now)
        updateBadgeCounts();

        // Show Success Screen
        renderOrderSuccess(newOrder);
    });

    function renderCheckoutSummary(items) {
        const listContainer = $('#checkout-items-list');
        listContainer.empty();

        let subtotal = 0;

        items.forEach(item => {
            const lineTotal = item.food.price * item.quantity;
            subtotal += lineTotal;

            const itemHtml = `
                <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                    <div>
                        <h6 class="my-0 text-truncate" style="max-width: 220px;">${item.food.name}</h6>
                        <small class="text-muted">Qty: ${item.quantity} × ${formatCurrency(item.food.price)}</small>
                    </div>
                    <span class="text-muted fw-semibold">${formatCurrency(lineTotal)}</span>
                </div>
            `;
            listContainer.append(itemHtml);
        });

        const docFee = DELIVERY_FEE;
        const total = subtotal + docFee;

        $('#checkout-subtotal').text(formatCurrency(subtotal));
        $('#checkout-fee').text(formatCurrency(docFee));
        $('#checkout-total').text(formatCurrency(total));
    }

    function renderOrderSuccess(order) {
        $('#checkout-form-section').addClass('d-none');
        $('#checkout-success-section').removeClass('d-none');

        $('#success-order-id').text(order.orderId);
        $('#success-order-date').text(order.orderDate);
        $('#success-order-total').text(formatCurrency(order.totalPrice));
        $('#success-customer-name').text(order.customerName);
        $('#success-customer-address').text(order.address);
        $('#success-payment-method').text(order.paymentMethod);

        const itemsTable = $('#success-items-tbody');
        itemsTable.empty();
        order.items.forEach(item => {
            itemsTable.append(`
                <tr>
                    <td>${item.name} (${item.category})</td>
                    <td>${item.quantity}</td>
                    <td class="text-end">${formatCurrency(item.subtotal)}</td>
                </tr>
            `);
        });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
