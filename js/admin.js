/**
 * admin.js - Admin Dashboard Management Logic
 * 
 * Features:
 * - Admin Login modal + dashboard view on the SAME page (index.html#admin)
 * - Dashboard Overview Metrics (Total Foods, Orders, Users, Available Foods)
 * - Food CRUD: Add Food, Edit Food, Delete Food with Image Upload & IndexedDB
 * - Order Management: View Orders & Change Status
 * - User Management: View registered users list and modal
 * - Admin Profile & Logout
 */

$(document).ready(function() {
    // The admin dashboard lives inside index.html (same page as the store).
    // Only run when the admin markup is present.
    if (!$('#admin-dashboard-wrapper').length) return;

    // -------------------------------------------------------------
    // 1. Admin Login (Bootstrap modal on the same page)
    // -------------------------------------------------------------
    const adminLoginModalEl = document.getElementById('adminLoginModal');
    const adminLoginModal = adminLoginModalEl ? new bootstrap.Modal(adminLoginModalEl) : null;

    function isAdminLoggedIn() {
        const session = StorageManager.getAdminSession();
        return !!(session && session.isLoggedIn);
    }

    // Switch between the public store view and the admin dashboard view
    function showAdminView() {
        $('#public-store-view').addClass('d-none');
        $('#admin-dashboard-wrapper').removeClass('d-none');
        $('body').addClass('admin-mode');
        document.title = 'Admin Dashboard - Tasty Bites';
        loadOverviewStats();
        renderFoodsTable();
        renderOrdersTable();
        renderUsersTable();
        window.scrollTo(0, 0);
    }

    function showStoreView() {
        $('#admin-dashboard-wrapper').addClass('d-none');
        $('#public-store-view').removeClass('d-none');
        $('body').removeClass('admin-mode');
        document.title = 'Tasty Bites - Online Food Ordering System';
    }

    // Decide which view to show based on the URL hash (#admin)
    function routeByHash() {
        if (window.location.hash === '#admin') {
            if (isAdminLoggedIn()) {
                showAdminView();
            } else {
                showStoreView();
                if (adminLoginModal) adminLoginModal.show();
            }
        } else {
            showStoreView();
        }
    }

    // Quick Fill Demo Credentials Helper
    $('#btn-fill-admin-creds').on('click', function(e) {
        e.preventDefault();
        $('#admin-username').val('admin');
        $('#admin-password').val('admin123');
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
            if (adminLoginModal) adminLoginModal.hide();
            this.reset();
            showToast('Welcome, Administrator!', 'success');
            if (window.location.hash !== '#admin') {
                window.location.hash = 'admin'; // triggers hashchange -> showAdminView()
            } else {
                showAdminView();
            }
        } else {
            alertBox.removeClass('d-none').text('Invalid Administrator credentials. Use admin / admin123');
        }
    });

    // Closing the login modal without signing in returns to the store
    if (adminLoginModalEl) {
        adminLoginModalEl.addEventListener('hidden.bs.modal', function() {
            if (window.location.hash === '#admin' && !isAdminLoggedIn()) {
                history.replaceState(null, '', 'index.html');
            }
        });
    }

    // "Back to Store" button inside the dashboard
    $('#btn-admin-back-store').on('click', function(e) {
        e.preventDefault();
        history.pushState(null, '', 'index.html');
        showStoreView();
    });

    $(window).on('hashchange', routeByHash);

    // -------------------------------------------------------------
    // 2. Admin Dashboard
    // -------------------------------------------------------------
    {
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
            if (targetSection === 'foods') renderFoodsTable();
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
                history.pushState(null, '', 'index.html');
                showStoreView();
                showToast('Administrator logged out.', 'info');
            }
        });

        // Initialize form/action handlers once, then show the right view
        initFoodFormHandlers();
        initOrderActionHandlers();
        routeByHash();
    }

    // -------------------------------------------------------------
    // 3. Overview Statistics
    // -------------------------------------------------------------
    function loadOverviewStats() {
        const foods = StorageManager.getFoods();
        const orders = StorageManager.getOrders();
        const users = StorageManager.getUsers();
        const availableFoods = foods.filter(c => c.isAvailable !== false).length;

        $('#stat-total-foods').text(foods.length);
        $('#stat-total-orders').text(orders.length);
        $('#stat-total-users').text(users.length);
        $('#stat-available-foods').text(availableFoods);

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
    // 4. Manage Foods (CRUD Operations)
    // -------------------------------------------------------------
    let foodImageUploadBase64 = '';

    function renderFoodsTable() {
        const foods = StorageManager.getFoods();
        const tbody = $('#admin-foods-tbody');
        tbody.empty();

        if (foods.length === 0) {
            tbody.append('<tr><td colspan="7" class="text-center py-4 text-muted">No foods in catalog. Click "Add New Food" above.</td></tr>');
            return;
        }

        foods.forEach(food => {
            const row = `
                <tr>
                    <td>
                        <img src="${food.image}" class="admin-food-thumb" alt="${food.name}"
                             onerror="this.onerror=null; this.src=FoodShopDB.getFallbackImage('${food.name.replace(/'/g, "\\'")}', '${food.category}');">
                    </td>
                    <td class="fw-semibold">${food.name}</td>
                    <td><span class="badge bg-secondary">${food.category}</span></td>
                    <td class="fw-bold text-primary">${formatCurrency(food.price)}</td>
                    <td>${food.calories} kcal</td>
                    <td>
                        ${food.isAvailable ? '<span class="badge bg-success">Available</span>' : '<span class="badge bg-danger">Sold</span>'}
                    </td>
                    <td>
                        <button class="btn btn-outline-primary btn-sm btn-edit-food me-1" data-food-id="${food.id}" title="Edit Food">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm btn-delete-food" data-food-id="${food.id}" data-food-name="${food.name}" title="Delete Food">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    function initFoodFormHandlers() {
        // Image Upload Preview in Modal
        $('#food-image-input').on('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(event) {
                foodImageUploadBase64 = event.target.result;
                $('#food-modal-img-preview').attr('src', foodImageUploadBase64).show();
            };
            reader.readAsDataURL(file);
        });

        // Open "Add Food" Modal
        $('#btn-open-add-food-modal').on('click', function() {
            $('#foodModalLabel').text('Add New Menu Item');
            $('#food-form')[0].reset();
            $('#food-id-hidden').val('');
            $('#food-modal-img-preview').attr('src', '').hide();
            foodImageUploadBase64 = '';
            $('#foodModal').modal('show');
        });

        // Open "Edit Food" Modal
        $(document).on('click', '.btn-edit-food', function() {
            const foodId = $(this).data('food-id');
            const food = StorageManager.getFoodById(foodId);
            if (!food) return;

            $('#foodModalLabel').text('Edit Menu Item');
            $('#food-id-hidden').val(food.id);
            $('#food-name-input').val(food.name);
            $('#food-category-input').val(food.category);
            $('#food-price-input').val(food.price);
            $('#food-calories-input').val(food.calories);
            $('#food-ingredients-input').val(food.ingredients);
            $('#food-portion-input').val(food.portion);
            $('#food-diet-input').val(food.dietType);
            $('#food-prepTime-input').val(food.prepTime);
            $('#food-spice-input').val(food.spiceLevel);
            $('#food-status-input').val(food.isAvailable ? 'true' : 'false');
            $('#food-desc-input').val(food.description);

            // Preview current image
            $('#food-modal-img-preview').attr('src', food.image).show();
            foodImageUploadBase64 = '';

            $('#foodModal').modal('show');
        });

        // Save Food (Add or Update)
        $('#food-form').on('submit', async function(e) {
            e.preventDefault();

            const foodId = $('#food-id-hidden').val();
            const name = $('#food-name-input').val().trim();
            const category = $('#food-category-input').val().trim();
            const price = parseFloat($('#food-price-input').val()) || 0;
            const calories = parseInt($('#food-calories-input').val(), 10) || 0;
            const ingredients = $('#food-ingredients-input').val().trim();
            const portion = $('#food-portion-input').val().trim();
            const dietType = $('#food-diet-input').val();
            const prepTime = $('#food-prepTime-input').val().trim();
            const spiceLevel = $('#food-spice-input').val().trim();
            const isAvailable = $('#food-status-input').val() === 'true';
            const description = $('#food-desc-input').val().trim();

            if (!name || !category || !price) {
                alert('Please provide Food Name, Category, and Price.');
                return;
            }

            // Process image: if newly uploaded, save to IndexedDB
            let finalImage = '';
            if (foodImageUploadBase64) {
                try {
                    finalImage = await FoodShopDB.saveImage(foodImageUploadBase64);
                } catch (err) {
                    finalImage = foodImageUploadBase64;
                }
            }

            if (foodId) {
                // UPDATE existing food
                const existingFood = StorageManager.getFoodById(foodId);
                const updatedFields = {
                    name,
                    category,
                    price,
                    calories,
                    ingredients,
                    portion,
                    dietType,
                    prepTime,
                    spiceLevel,
                    isAvailable,
                    description,
                    image: finalImage || (existingFood ? existingFood.image : FoodShopDB.getFallbackImage(name, category))
                };
                StorageManager.updateFood(foodId, updatedFields);
                showToast(`Updated food: <strong>${name}</strong>`, 'success');
            } else {
                // ADD new food
                const newFoodData = {
                    name,
                    category,
                    price,
                    calories,
                    ingredients,
                    portion,
                    dietType,
                    prepTime,
                    spiceLevel,
                    isAvailable,
                    description,
                    image: finalImage || FoodShopDB.getFallbackImage(name, category)
                };
                StorageManager.addFood(newFoodData);
                showToast(`Added new food: <strong>${name}</strong>`, 'success');
            }

            $('#foodModal').modal('hide');
            renderFoodsTable();
            loadOverviewStats();
        });

        // Delete Food
        $(document).on('click', '.btn-delete-food', function() {
            const foodId = $(this).data('food-id');
            const foodName = $(this).data('food-name');

            $('#delete-target-food-id').val(foodId);
            $('#delete-food-name-span').text(foodName);
            $('#deleteFoodConfirmModal').modal('show');
        });

        $('#btn-confirm-food-delete').on('click', function() {
            const foodId = $('#delete-target-food-id').val();
            if (foodId) {
                StorageManager.deleteFood(foodId);
                $('#deleteFoodConfirmModal').modal('hide');
                showToast('Menu item deleted.', 'info');
                renderFoodsTable();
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
