/**
 * orders.js - User My Orders Page Logic
 */

$(document).ready(function() {
    if (!$('#my-orders-container').length) return;

    let currentUser = StorageManager.getCurrentUser();
    if (!currentUser) {
        const users = StorageManager.getUsers();
        currentUser = users[0];
        StorageManager.setCurrentUser(currentUser);
    }

    renderOrders();

    function renderOrders() {
        const orders = StorageManager.getUserOrders(currentUser.id);
        const container = $('#orders-list');
        const emptyState = $('#orders-empty-state');

        if (orders.length === 0) {
            emptyState.removeClass('d-none');
            container.addClass('d-none');
            return;
        }

        emptyState.addClass('d-none');
        container.removeClass('d-none').empty();

        orders.forEach(order => {
            const statusBadge = getStatusBadge(order.status);

            let itemsRows = '';
            order.items.forEach(item => {
                itemsRows += `
                    <div class="d-flex align-items-center justify-content-between py-2 border-bottom">
                        <div class="d-flex align-items-center gap-3">
                            <img src="${item.image}" class="cart-thumbnail" style="width: 60px; height: 42px;" alt="${item.name}"
                                 onerror="this.onerror=null; this.src=FoodShopDB.getFallbackImage('${item.name.replace(/'/g, "\\'")}', '${item.category}');">
                            <div>
                                <h6 class="mb-0 fw-semibold">${item.name}</h6>
                                <small class="text-muted">${item.category} | Qty: ${item.quantity}</small>
                            </div>
                        </div>
                        <div class="fw-bold">${formatCurrency(item.subtotal)}</div>
                    </div>
                `;
            });

            const orderCard = `
                <div class="card mb-4 shadow-sm border">
                    <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
                        <div>
                            <span class="text-muted small">Order ID:</span>
                            <span class="fw-bold ms-1">${order.orderId}</span>
                            <span class="text-muted ms-3 small"><i class="bi bi-clock"></i> ${order.orderDate}</span>
                        </div>
                        <div>
                            ${statusBadge}
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="mb-3">
                            ${itemsRows}
                        </div>
                        <div class="row text-muted small mt-3 pt-2 bg-light p-2 rounded">
                            <div class="col-md-6">
                                <strong>Delivery Address:</strong> ${order.address}
                            </div>
                            <div class="col-md-3">
                                <strong>Payment:</strong> ${order.paymentMethod}
                            </div>
                            <div class="col-md-3 text-md-end">
                                <span class="fs-6 fw-bold text-dark">Total: ${formatCurrency(order.totalPrice)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.append(orderCard);
        });
    }

    function getStatusBadge(status) {
        switch (status) {
            case 'Confirmed':
                return '<span class="badge bg-primary px-3 py-2">Confirmed</span>';
            case 'Delivered':
                return '<span class="badge bg-success px-3 py-2">Delivered</span>';
            case 'Cancelled':
                return '<span class="badge bg-danger px-3 py-2">Cancelled</span>';
            default:
                return '<span class="badge bg-warning text-dark px-3 py-2">Pending</span>';
        }
    }
});
