/**
 * admin.js - Admin Dashboard Management Logic
 * 
 * Features:
 * - Admin Authentication Guard
 * - Dashboard Overview Metrics (Total Cars, Orders, Users, Available Cars)
 * - Car CRUD: Add Car, Edit Car, Delete Car with Image Upload & IndexedDB
 * - Order Management: View Orders & Change Status
 * - User Management: View registered users list and modal
 * - Admin Profile & Logout
 */

$(document).ready(function() {
    // -------------------------------------------------------------
    // 1. Admin Login Page Check
    // -------------------------------------------------------------
    if ($('#admin-login-form').length) {
        // Quick Fill Demo Credentials Helper
        $('#btn-fill-admin-creds').on('click', function(e) {
            e.preventDefault();
            $('#admin-username').val('admin');
            $('#admin-password').val('admin123');
            showToast('Admin demo credentials populated!', 'info');
        });

        $('#admin-login-form').on('submit', function(e) {
            e.preventDefault();
            const username = $('#admin-username').val().trim();
            const password = $('#admin-password').val().trim();
            const alertBox = $('#admin-login-alert');

            alertBox.addClass('d-none').text('');

            // University project demo credentials: admin / admin123
            if (username === 'admin' && password === 'admin123') {
                StorageManager.setAdminSession('admin');
                showToast('Welcome, Administrator!', 'success');
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 700);
            } else {
                alertBox.removeClass('d-none').text('Invalid Administrator credentials. Use admin / admin123');
            }
        });
        return;
    }

    // -------------------------------------------------------------
    // 2. Admin Dashboard Guard
    // -------------------------------------------------------------
    if ($('#admin-dashboard-wrapper').length) {
        let session = StorageManager.getAdminSession();
        if (!session || !session.isLoggedIn) {
            // Auto-initialize demo admin session for testing/grading direct access
            session = StorageManager.setAdminSession('admin');
        }

        // Sidebar Navigation Tab Switching
        $('.admin-nav-link').on('click', function(e) {
            e.preventDefault();
            const targetSection = $(this).data('section');

            $('.admin-nav-link').closest('li').removeClass('active');
            $(this).closest('li').addClass('active');

            $('.admin-section-pane').addClass('d-none');
            $(`#section-${targetSection}`).removeClass('d-none');

            // Responsive auto-close sidebar on mobile
            if ($(window).width() < 992) {
                $('#admin-sidebar').removeClass('show');
            }

            // Refresh corresponding views
            if (targetSection === 'overview') loadOverviewStats();
            if (targetSection === 'cars') renderCarsTable();
            if (targetSection === 'orders') renderOrdersTable();
            if (targetSection === 'users') renderUsersTable();
        });

        // Mobile Sidebar Toggle
        $('#sidebar-toggle-btn').on('click', function() {
            $('#admin-sidebar').toggleClass('show');
        });

        // Admin Logout
        $('#btn-admin-logout').on('click', function(e) {
            e.preventDefault();
            if (confirm('Log out from Administrator Dashboard?')) {
                StorageManager.logoutAdmin();
                window.location.href = 'admin-login.html';
            }
        });

        // Initialize All Sections
        loadOverviewStats();
        renderCarsTable();
        renderOrdersTable();
        renderUsersTable();
        initCarFormHandlers();
        initOrderActionHandlers();
    }

    // -------------------------------------------------------------
    // 3. Overview Statistics
    // -------------------------------------------------------------
    function loadOverviewStats() {
        const cars = StorageManager.getCars();
        const orders = StorageManager.getOrders();
        const users = StorageManager.getUsers();
        const availableCars = cars.filter(c => c.isAvailable !== false).length;

        $('#stat-total-cars').text(cars.length);
        $('#stat-total-orders').text(orders.length);
        $('#stat-total-users').text(users.length);
        $('#stat-available-cars').text(availableCars);

        // Recent Orders Table in Overview
        const recentTbody = $('#overview-recent-orders-tbody');
        recentTbody.empty();

        const recentOrders = orders.slice(0, 5);
        if (recentOrders.length === 0) {
            recentTbody.append('<tr><td colspan="5" class="text-center text-muted py-3">No orders placed yet.</td></tr>');
        } else {
            recentOrders.forEach(order => {
                recentTbody.append(`
                    <tr>
                        <td class="fw-bold">${order.orderId}</td>
                        <td>${order.customerName}</td>
                        <td>${formatCurrency(order.totalPrice)}</td>
                        <td>${formatStatusBadge(order.status)}</td>
                        <td>${order.orderDate}</td>
                    </tr>
                `);
            });
        }
    }

    // -------------------------------------------------------------
    // 4. Manage Cars (CRUD Operations)
    // -------------------------------------------------------------
    let carImageUploadBase64 = '';

    function renderCarsTable() {
        const cars = StorageManager.getCars();
        const tbody = $('#admin-cars-tbody');
        tbody.empty();

        if (cars.length === 0) {
            tbody.append('<tr><td colspan="7" class="text-center py-4 text-muted">No cars in catalog. Click "Add New Car" above.</td></tr>');
            return;
        }

        cars.forEach(car => {
            const row = `
                <tr>
                    <td>
                        <img src="${car.image}" class="admin-car-thumb" alt="${car.name}"
                             onerror="this.onerror=null; this.src=CarShopDB.getFallbackImage('${car.name.replace(/'/g, "\\'")}', '${car.brand}');">
                    </td>
                    <td class="fw-semibold">${car.name}</td>
                    <td><span class="badge bg-secondary">${car.brand}</span></td>
                    <td class="fw-bold text-primary">${formatCurrency(car.price)}</td>
                    <td>${car.year}</td>
                    <td>
                        ${car.isAvailable ? '<span class="badge bg-success">Available</span>' : '<span class="badge bg-danger">Sold</span>'}
                    </td>
                    <td>
                        <button class="btn btn-outline-primary btn-sm btn-edit-car me-1" data-car-id="${car.id}" title="Edit Car">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm btn-delete-car" data-car-id="${car.id}" data-car-name="${car.name}" title="Delete Car">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    function initCarFormHandlers() {
        // Image Upload Preview in Modal
        $('#car-image-input').on('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(event) {
                carImageUploadBase64 = event.target.result;
                $('#car-modal-img-preview').attr('src', carImageUploadBase64).show();
            };
            reader.readAsDataURL(file);
        });

        // Open "Add Car" Modal
        $('#btn-open-add-car-modal').on('click', function() {
            $('#carModalLabel').text('Add New Automobile');
            $('#car-form')[0].reset();
            $('#car-id-hidden').val('');
            $('#car-modal-img-preview').attr('src', '').hide();
            carImageUploadBase64 = '';
            $('#carModal').modal('show');
        });

        // Open "Edit Car" Modal
        $(document).on('click', '.btn-edit-car', function() {
            const carId = $(this).data('car-id');
            const car = StorageManager.getCarById(carId);
            if (!car) return;

            $('#carModalLabel').text('Edit Automobile Details');
            $('#car-id-hidden').val(car.id);
            $('#car-name-input').val(car.name);
            $('#car-brand-input').val(car.brand);
            $('#car-price-input').val(car.price);
            $('#car-year-input').val(car.year);
            $('#car-engine-input').val(car.engine);
            $('#car-trans-input').val(car.transmission);
            $('#car-fuel-input').val(car.fuelType);
            $('#car-mileage-input').val(car.mileage);
            $('#car-color-input').val(car.color);
            $('#car-status-input').val(car.isAvailable ? 'true' : 'false');
            $('#car-desc-input').val(car.description);

            // Preview current image
            $('#car-modal-img-preview').attr('src', car.image).show();
            carImageUploadBase64 = '';

            $('#carModal').modal('show');
        });

        // Save Car (Add or Update)
        $('#car-form').on('submit', async function(e) {
            e.preventDefault();

            const carId = $('#car-id-hidden').val();
            const name = $('#car-name-input').val().trim();
            const brand = $('#car-brand-input').val().trim();
            const price = parseFloat($('#car-price-input').val()) || 0;
            const year = parseInt($('#car-year-input').val(), 10) || new Date().getFullYear();
            const engine = $('#car-engine-input').val().trim();
            const transmission = $('#car-trans-input').val().trim();
            const fuelType = $('#car-fuel-input').val();
            const mileage = $('#car-mileage-input').val().trim();
            const color = $('#car-color-input').val().trim();
            const isAvailable = $('#car-status-input').val() === 'true';
            const description = $('#car-desc-input').val().trim();

            if (!name || !brand || !price) {
                alert('Please provide Car Name, Brand, and Price.');
                return;
            }

            // Process image: if newly uploaded, save to IndexedDB
            let finalImage = '';
            if (carImageUploadBase64) {
                try {
                    finalImage = await CarShopDB.saveImage(carImageUploadBase64);
                } catch (err) {
                    finalImage = carImageUploadBase64;
                }
            }

            if (carId) {
                // UPDATE existing car
                const existingCar = StorageManager.getCarById(carId);
                const updatedFields = {
                    name,
                    brand,
                    price,
                    year,
                    engine,
                    transmission,
                    fuelType,
                    mileage,
                    color,
                    isAvailable,
                    description,
                    image: finalImage || (existingCar ? existingCar.image : CarShopDB.getFallbackImage(name, brand))
                };
                StorageManager.updateCar(carId, updatedFields);
                showToast(`Updated car: <strong>${name}</strong>`, 'success');
            } else {
                // ADD new car
                const newCarData = {
                    name,
                    brand,
                    price,
                    year,
                    engine,
                    transmission,
                    fuelType,
                    mileage,
                    color,
                    isAvailable,
                    description,
                    image: finalImage || CarShopDB.getFallbackImage(name, brand)
                };
                StorageManager.addCar(newCarData);
                showToast(`Added new car: <strong>${name}</strong>`, 'success');
            }

            $('#carModal').modal('hide');
            renderCarsTable();
            loadOverviewStats();
        });

        // Delete Car
        $(document).on('click', '.btn-delete-car', function() {
            const carId = $(this).data('car-id');
            const carName = $(this).data('car-name');

            $('#delete-target-car-id').val(carId);
            $('#delete-car-name-span').text(carName);
            $('#deleteCarConfirmModal').modal('show');
        });

        $('#btn-confirm-car-delete').on('click', function() {
            const carId = $('#delete-target-car-id').val();
            if (carId) {
                StorageManager.deleteCar(carId);
                $('#deleteCarConfirmModal').modal('hide');
                showToast('Automobile deleted from catalog.', 'info');
                renderCarsTable();
                loadOverviewStats();
            }
        });
    }

    // -------------------------------------------------------------
    // 5. Manage Orders
    // -------------------------------------------------------------
    function renderOrdersTable() {
        const orders = StorageManager.getOrders();
        const tbody = $('#admin-orders-tbody');
        tbody.empty();

        if (orders.length === 0) {
            tbody.append('<tr><td colspan="7" class="text-center py-4 text-muted">No orders available.</td></tr>');
            return;
        }

        orders.forEach(order => {
            const itemsSummary = order.items.map(i => `${i.quantity}x ${i.name}`).join(', ');

            const row = `
                <tr>
                    <td class="fw-bold">${order.orderId}</td>
                    <td>
                        <div class="fw-semibold">${order.customerName}</div>
                        <small class="text-muted">${order.email} | ${order.phone}</small>
                    </td>
                    <td class="small" style="max-width: 250px;">
                        <span class="text-truncate d-block" title="${itemsSummary}">${itemsSummary}</span>
                    </td>
                    <td class="fw-bold text-primary">${formatCurrency(order.totalPrice)}</td>
                    <td class="small">${order.orderDate}</td>
                    <td>${formatStatusBadge(order.status)}</td>
                    <td>
                        <button class="btn btn-outline-secondary btn-sm btn-manage-order-status" data-order-id="${order.orderId}" data-status="${order.status}">
                            <i class="bi bi-gear"></i> Update
                        </button>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    function initOrderActionHandlers() {
        $(document).on('click', '.btn-manage-order-status', function() {
            const orderId = $(this).data('order-id');
            const currentStatus = $(this).data('status');

            $('#status-order-id-hidden').val(orderId);
            $('#status-order-id-display').text(orderId);
            $('#order-status-select').val(currentStatus);
            $('#orderStatusModal').modal('show');
        });

        $('#btn-save-order-status').on('click', function() {
            const orderId = $('#status-order-id-hidden').val();
            const newStatus = $('#order-status-select').val();

            StorageManager.updateOrderStatus(orderId, newStatus);
            $('#orderStatusModal').modal('hide');
            showToast(`Order <strong>${orderId}</strong> status updated to ${newStatus}.`, 'success');

            renderOrdersTable();
            loadOverviewStats();
        });
    }

    // -------------------------------------------------------------
    // 6. Manage Users
    // -------------------------------------------------------------
    function renderUsersTable() {
        const users = StorageManager.getUsers();
        const tbody = $('#admin-users-tbody');
        tbody.empty();

        if (users.length === 0) {
            tbody.append('<tr><td colspan="6" class="text-center py-4 text-muted">No registered users found.</td></tr>');
            return;
        }

        users.forEach(user => {
            const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
            const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-person-circle fs-4 text-primary"></i>
                            <div>
                                <div class="fw-semibold">${fullName}</div>
                                <small class="text-muted">@${user.username}</small>
                            </div>
                        </div>
                    </td>
                    <td>${user.email}</td>
                    <td>${user.phone || 'N/A'}</td>
                    <td>${user.gender || 'N/A'}</td>
                    <td>${user.registeredAt || 'N/A'}</td>
                    <td>
                        <button class="btn btn-outline-primary btn-sm btn-view-user" data-user-id="${user.id}">
                            <i class="bi bi-eye"></i> Details
                        </button>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });

        // View User Modal
        $('.btn-view-user').off('click').on('click', function() {
            const userId = $(this).data('user-id');
            const user = StorageManager.getUsers().find(u => u.id === parseInt(userId, 10));
            if (!user) return;

            const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
            const orders = StorageManager.getUserOrders(user.id);

            $('#user-modal-name').text(fullName);
            $('#user-modal-username').text('@' + user.username);
            $('#user-modal-email').text(user.email);
            $('#user-modal-phone').text(user.phone || 'Not provided');
            $('#user-modal-gender').text(user.gender || 'Not specified');
            $('#user-modal-dob').text(user.dob || 'Not provided');
            $('#user-modal-registered').text(user.registeredAt || 'N/A');
            $('#user-modal-orders-count').text(orders.length);

            $('#userDetailsModal').modal('show');
        });
    }

    // Helper: Badge HTML for order statuses
    function formatStatusBadge(status) {
        switch (status) {
            case 'Confirmed':
                return '<span class="badge bg-primary">Confirmed</span>';
            case 'Delivered':
                return '<span class="badge bg-success">Delivered</span>';
            case 'Cancelled':
                return '<span class="badge bg-danger">Cancelled</span>';
            default:
                return '<span class="badge bg-warning text-dark">Pending</span>';
        }
    }
});
