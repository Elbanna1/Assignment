/**
 * storage.js - LocalStorage Data Layer & Seed Data
 * 
 * Manages all persistent entities:
 * - Foods / Menu items (default seed of 10 dishes: Burgers, Pizza, Pasta, Salads, Sushi, Chicken, Sandwiches, Grills, Desserts, Drinks)
 * - Registered Users
 * - Current User Session
 * - Shopping Cart
 * - Wishlist
 * - Customer Orders
 * - Admin Demo Session
 */

const StorageManager = (function() {
    // LocalStorage Keys
    const KEYS = {
        FOODS: 'food_shop_foods',
        USERS: 'food_shop_users',
        CURRENT_USER: 'food_shop_current_user',
        CART: 'food_shop_cart',
        WISHLIST: 'food_shop_wishlist',
        ORDERS: 'food_shop_orders',
        ADMIN_SESSION: 'food_shop_admin_session'
    };

    // 10 Sample Menu Items across different food categories
    const INITIAL_FOODS = [
        {
            id: 1,
            name: 'Classic Beef Burger',
            category: 'Burgers',
            price: 180,
            calories: 650,
            description: 'A juicy grilled beef patty with melted cheddar, fresh lettuce, tomato, pickles and our signature house sauce in a toasted brioche bun.',
            ingredients: 'Beef patty, cheddar, lettuce, tomato, pickles, brioche bun',
            portion: 'Single (250g)',
            dietType: 'Beef',
            prepTime: '15 min',
            spiceLevel: 'Mild',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 2,
            name: 'Margherita Pizza',
            category: 'Pizza',
            price: 220,
            calories: 800,
            description: 'Stone-baked Neapolitan pizza with rich tomato sauce, fresh mozzarella and basil leaves, finished with a drizzle of olive oil.',
            ingredients: 'Tomato sauce, mozzarella, fresh basil, olive oil',
            portion: 'Medium (30 cm)',
            dietType: 'Vegetarian',
            prepTime: '20 min',
            spiceLevel: 'Mild',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 3,
            name: 'Creamy Chicken Alfredo',
            category: 'Pasta',
            price: 195,
            calories: 720,
            description: 'Fettuccine tossed in a velvety parmesan cream sauce with grilled chicken strips, garlic and a touch of black pepper.',
            ingredients: 'Fettuccine, chicken breast, cream, parmesan, garlic',
            portion: 'Regular plate',
            dietType: 'Chicken',
            prepTime: '18 min',
            spiceLevel: 'Mild',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 4,
            name: 'Fresh Garden Salad',
            category: 'Salads',
            price: 95,
            calories: 320,
            description: 'A crunchy mix of seasonal greens, cherry tomatoes, cucumber, olives and feta cheese with a light lemon-herb dressing.',
            ingredients: 'Mixed greens, tomato, cucumber, olives, feta, lemon dressing',
            portion: 'Large bowl',
            dietType: 'Vegetarian',
            prepTime: '8 min',
            spiceLevel: 'None',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 5,
            name: 'Salmon Sushi Platter',
            category: 'Sushi',
            price: 340,
            calories: 540,
            description: 'Twelve pieces of hand-rolled sushi with fresh salmon, avocado and cucumber, served with soy sauce, wasabi and pickled ginger.',
            ingredients: 'Salmon, sushi rice, nori, avocado, cucumber',
            portion: '12 pieces',
            dietType: 'Seafood',
            prepTime: '25 min',
            spiceLevel: 'Mild',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 6,
            name: 'Crispy Fried Chicken',
            category: 'Chicken',
            price: 165,
            calories: 880,
            description: 'Golden, crunchy fried chicken marinated in buttermilk and secret spices, served with fries and coleslaw.',
            ingredients: 'Chicken pieces, buttermilk, spice mix, fries, coleslaw',
            portion: '4 pieces',
            dietType: 'Chicken',
            prepTime: '20 min',
            spiceLevel: 'Medium',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 7,
            name: 'Chicken Shawarma Wrap',
            category: 'Sandwiches',
            price: 85,
            calories: 560,
            description: 'Tender marinated chicken shawarma wrapped in warm saj bread with garlic toum, pickles and crispy fries.',
            ingredients: 'Chicken shawarma, saj bread, toum, pickles, fries',
            portion: '1 large wrap',
            dietType: 'Chicken',
            prepTime: '10 min',
            spiceLevel: 'Medium',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 8,
            name: 'Mixed Grill Platter',
            category: 'Grills',
            price: 290,
            calories: 950,
            description: 'A generous platter of kofta, shish tawook and lamb chops grilled over charcoal, served with rice, salad and tahini.',
            ingredients: 'Kofta, shish tawook, lamb chops, rice, tahini',
            portion: 'Serves 2',
            dietType: 'Beef',
            prepTime: '30 min',
            spiceLevel: 'Medium',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 9,
            name: 'Chocolate Lava Cake',
            category: 'Desserts',
            price: 90,
            calories: 480,
            description: 'A warm chocolate cake with a molten gooey center, served with a scoop of vanilla ice cream and fresh berries.',
            ingredients: 'Dark chocolate, butter, eggs, vanilla ice cream, berries',
            portion: '1 piece',
            dietType: 'Vegetarian',
            prepTime: '12 min',
            spiceLevel: 'None',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 10,
            name: 'Fresh Orange Juice',
            category: 'Drinks',
            price: 45,
            calories: 120,
            description: 'Freshly squeezed oranges served chilled with no added sugar - the perfect refreshing companion to any meal.',
            ingredients: 'Fresh oranges, ice',
            portion: 'Large cup (500 ml)',
            dietType: 'Vegan',
            prepTime: '5 min',
            spiceLevel: 'None',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80'
        }
    ];

    // Initial Registered User for quick testing
    const INITIAL_USERS = [
        {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            username: 'user',
            email: 'user@example.com',
            password: 'user123',
            phone: '+20 100 000 0199',
            gender: 'Male',
            dob: '1998-05-15',
            profilePic: '',
            registeredAt: '2024-01-15'
        }
    ];

    // Initial Sample Order for dashboard demo
    const INITIAL_ORDERS = [
        {
            orderId: 'ORD-1001',
            userId: 1,
            customerName: 'John Doe',
            email: 'user@example.com',
            phone: '+20 100 000 0199',
            address: '15 Tahrir Street, Downtown, Cairo',
            paymentMethod: 'Cash on Delivery',
            items: [
                {
                    foodId: 1,
                    name: 'Classic Beef Burger',
                    category: 'Burgers',
                    price: 180,
                    calories: 650,
                    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
                    quantity: 2,
                    subtotal: 360
                }
            ],
            totalPrice: 390,
            orderDate: '2024-10-18 14:30',
            status: 'Delivered'
        }
    ];

    // Helper: Initialize data if not already present
    function initialize() {
        if (!localStorage.getItem(KEYS.FOODS)) {
            localStorage.setItem(KEYS.FOODS, JSON.stringify(INITIAL_FOODS));
        }
        if (!localStorage.getItem(KEYS.USERS)) {
            localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
        }
        if (!localStorage.getItem(KEYS.CART)) {
            // Seed with 2 demo items so Cart and Checkout pages have realistic content
            const defaultCart = [
                { foodId: 1, quantity: 1 },
                { foodId: 4, quantity: 1 }
            ];
            localStorage.setItem(KEYS.CART, JSON.stringify(defaultCart));
        }
        if (!localStorage.getItem(KEYS.WISHLIST)) {
            // Seed with 2 demo items for wishlist
            localStorage.setItem(KEYS.WISHLIST, JSON.stringify([2, 3]));
        }
        if (!localStorage.getItem(KEYS.ORDERS)) {
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
        }
    }

    // Call init immediately
    initialize();

    // -------------------------------------------------------------
    // FOODS CRUD
    // -------------------------------------------------------------
    function getFoods() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.FOODS)) || [];
        } catch (e) {
            return INITIAL_FOODS;
        }
    }

    function getFoodById(id) {
        const foods = getFoods();
        return foods.find(food => food.id === parseInt(id, 10)) || null;
    }

    function addFood(foodData) {
        const foods = getFoods();
        const nextId = foods.length > 0 ? Math.max(...foods.map(c => c.id)) + 1 : 1;
        const newFood = {
            id: nextId,
            name: foodData.name || 'Unnamed Food',
            category: foodData.category || 'Other',
            price: parseFloat(foodData.price) || 0,
            calories: parseInt(foodData.calories, 10) || 0,
            description: foodData.description || 'No description provided.',
            ingredients: foodData.ingredients || 'Chef special ingredients',
            portion: foodData.portion || 'Regular',
            dietType: foodData.dietType || 'Mixed',
            prepTime: foodData.prepTime || '15 min',
            spiceLevel: foodData.spiceLevel || 'Mild',
            isAvailable: foodData.isAvailable !== undefined ? foodData.isAvailable : true,
            image: foodData.image || FoodShopDB.getFallbackImage(foodData.name, foodData.category)
        };
        foods.unshift(newFood); // Add to beginning of array
        localStorage.setItem(KEYS.FOODS, JSON.stringify(foods));
        return newFood;
    }

    function updateFood(id, updatedFields) {
        const foods = getFoods();
        const index = foods.findIndex(c => c.id === parseInt(id, 10));
        if (index === -1) return false;

        foods[index] = {
            ...foods[index],
            ...updatedFields,
            id: parseInt(id, 10), // keep original ID
            price: parseFloat(updatedFields.price !== undefined ? updatedFields.price : foods[index].price),
            calories: parseInt(updatedFields.calories !== undefined ? updatedFields.calories : foods[index].calories, 10)
        };

        localStorage.setItem(KEYS.FOODS, JSON.stringify(foods));
        return foods[index];
    }

    function deleteFood(id) {
        let foods = getFoods();
        const foodToDelete = foods.find(c => c.id === parseInt(id, 10));
        if (foodToDelete && foodToDelete.image) {
            FoodShopDB.deleteImage(foodToDelete.image);
        }
        foods = foods.filter(c => c.id !== parseInt(id, 10));
        localStorage.setItem(KEYS.FOODS, JSON.stringify(foods));

        // Also clean from cart and wishlist
        removeFromCart(id);
        removeFromWishlist(id);
        return true;
    }

    // -------------------------------------------------------------
    // USERS & AUTHENTICATION
    // -------------------------------------------------------------
    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.USERS)) || [];
        } catch (e) {
            return INITIAL_USERS;
        }
    }

    function findUserByUsernameOrEmail(identifier) {
        if (!identifier) return null;
        const users = getUsers();
        const clean = identifier.trim().toLowerCase();
        return users.find(u => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean) || null;
    }

    function registerUser(userData) {
        const users = getUsers();
        // Check duplicate username or email
        const exists = users.some(u => 
            u.username.toLowerCase() === userData.username.trim().toLowerCase() ||
            u.email.toLowerCase() === userData.email.trim().toLowerCase()
        );
        if (exists) {
            return { success: false, message: 'Username or Email is already registered.' };
        }

        const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        const newUser = {
            id: nextId,
            firstName: userData.firstName.trim(),
            lastName: userData.lastName.trim(),
            username: userData.username.trim(),
            email: userData.email.trim(),
            password: userData.password,
            phone: userData.phone || '',
            gender: userData.gender || 'Not specified',
            dob: userData.dob || '',
            profilePic: userData.profilePic || '',
            registeredAt: new Date().toISOString().split('T')[0]
        };

        users.push(newUser);
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        return { success: true, user: newUser };
    }

    function updateUserProfile(userId, updatedFields) {
        const users = getUsers();
        const index = users.findIndex(u => u.id === parseInt(userId, 10));
        if (index === -1) return { success: false, message: 'User not found.' };

        users[index] = {
            ...users[index],
            ...updatedFields,
            id: parseInt(userId, 10)
        };

        localStorage.setItem(KEYS.USERS, JSON.stringify(users));

        // Update current user if it is this user
        const current = getCurrentUser();
        if (current && current.id === parseInt(userId, 10)) {
            setCurrentUser(users[index]);
        }

        return { success: true, user: users[index] };
    }

    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.CURRENT_USER)) || null;
        } catch (e) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (!user) {
            localStorage.removeItem(KEYS.CURRENT_USER);
        } else {
            // Do not store plain password in current session object for cleanliness
            const safeUser = { ...user };
            delete safeUser.password;
            localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(safeUser));
        }
    }

    function logoutUser() {
        localStorage.removeItem(KEYS.CURRENT_USER);
    }

    // -------------------------------------------------------------
    // SHOPPING CART
    // -------------------------------------------------------------
    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.CART)) || [];
        } catch (e) {
            return [];
        }
    }

    function getCartItemsWithDetails() {
        const cart = getCart();
        const foods = getFoods();
        return cart.map(item => {
            const food = foods.find(c => c.id === item.foodId);
            return {
                ...item,
                food: food || {
                    id: item.foodId,
                    name: 'Unavailable Menu Item',
                    category: 'Unknown',
                    price: 0,
                    calories: 0,
                    image: FoodShopDB.getFallbackImage()
                }
            };
        });
    }

    function addToCart(foodId, quantity = 1) {
        const cart = getCart();
        const id = parseInt(foodId, 10);
        const existing = cart.find(item => item.foodId === id);

        if (existing) {
            existing.quantity += parseInt(quantity, 10);
        } else {
            cart.push({ foodId: id, quantity: parseInt(quantity, 10) || 1 });
        }

        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        return cart;
    }

    function updateCartQuantity(foodId, quantity) {
        let cart = getCart();
        const id = parseInt(foodId, 10);
        const qty = parseInt(quantity, 10);

        if (qty <= 0) {
            cart = cart.filter(item => item.foodId !== id);
        } else {
            const item = cart.find(item => item.foodId === id);
            if (item) {
                item.quantity = qty;
            }
        }

        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        return cart;
    }

    function removeFromCart(foodId) {
        const id = parseInt(foodId, 10);
        let cart = getCart();
        cart = cart.filter(item => item.foodId !== id);
        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        return cart;
    }

    function clearCart() {
        localStorage.setItem(KEYS.CART, JSON.stringify([]));
    }

    function getCartCount() {
        const cart = getCart();
        return cart.reduce((total, item) => total + (item.quantity || 1), 0);
    }

    function getCartTotal() {
        const detailed = getCartItemsWithDetails();
        return detailed.reduce((sum, item) => sum + (item.food.price * item.quantity), 0);
    }

    // -------------------------------------------------------------
    // WISHLIST
    // -------------------------------------------------------------
    function getWishlist() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.WISHLIST)) || [];
        } catch (e) {
            return [];
        }
    }

    function getWishlistItemsWithDetails() {
        const wishlist = getWishlist();
        const foods = getFoods();
        return wishlist
            .map(id => foods.find(c => c.id === id))
            .filter(food => food !== undefined);
    }

    function isInWishlist(foodId) {
        const wishlist = getWishlist();
        return wishlist.includes(parseInt(foodId, 10));
    }

    function toggleWishlist(foodId) {
        const id = parseInt(foodId, 10);
        let wishlist = getWishlist();
        let added = false;

        if (wishlist.includes(id)) {
            wishlist = wishlist.filter(item => item !== id);
            added = false;
        } else {
            wishlist.push(id);
            added = true;
        }

        localStorage.setItem(KEYS.WISHLIST, JSON.stringify(wishlist));
        return { inWishlist: added, count: wishlist.length };
    }

    function removeFromWishlist(foodId) {
        const id = parseInt(foodId, 10);
        let wishlist = getWishlist();
        wishlist = wishlist.filter(item => item !== id);
        localStorage.setItem(KEYS.WISHLIST, JSON.stringify(wishlist));
        return wishlist;
    }

    function getWishlistCount() {
        return getWishlist().length;
    }

    // -------------------------------------------------------------
    // ORDERS
    // -------------------------------------------------------------
    function getOrders() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.ORDERS)) || [];
        } catch (e) {
            return INITIAL_ORDERS;
        }
    }

    function getUserOrders(userId) {
        const orders = getOrders();
        return orders.filter(o => o.userId === parseInt(userId, 10));
    }

    function createOrder(orderData) {
        const orders = getOrders();
        const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
        const now = new Date();
        const formattedDate = now.toISOString().replace('T', ' ').substring(0, 16);

        const newOrder = {
            orderId: orderId,
            userId: orderData.userId || null,
            customerName: orderData.customerName || 'Customer',
            email: orderData.email || '',
            phone: orderData.phone || '',
            address: orderData.address || '',
            paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
            items: orderData.items || [],
            totalPrice: parseFloat(orderData.totalPrice) || 0,
            orderDate: formattedDate,
            status: 'Pending'
        };

        orders.unshift(newOrder); // Most recent first
        localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));

        // Clear cart once order is confirmed
        clearCart();

        return newOrder;
    }

    function updateOrderStatus(orderId, newStatus) {
        const orders = getOrders();
        const order = orders.find(o => o.orderId === orderId);
        if (order) {
            order.status = newStatus;
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
            return true;
        }
        return false;
    }

    // -------------------------------------------------------------
    // ADMIN SESSION
    // -------------------------------------------------------------
    function getAdminSession() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.ADMIN_SESSION)) || null;
        } catch (e) {
            return null;
        }
    }

    function setAdminSession(username = 'admin') {
        const session = {
            isLoggedIn: true,
            username: username,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(KEYS.ADMIN_SESSION, JSON.stringify(session));
        return session;
    }

    function logoutAdmin() {
        localStorage.removeItem(KEYS.ADMIN_SESSION);
    }

    // Public API
    return {
        // Foods
        getFoods,
        getFoodById,
        addFood,
        updateFood,
        deleteFood,

        // Users
        getUsers,
        findUserByUsernameOrEmail,
        registerUser,
        updateUserProfile,
        getCurrentUser,
        setCurrentUser,
        logoutUser,

        // Cart
        getCart,
        getCartItemsWithDetails,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        getCartCount,
        getCartTotal,

        // Wishlist
        getWishlist,
        getWishlistItemsWithDetails,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        getWishlistCount,

        // Orders
        getOrders,
        getUserOrders,
        createOrder,
        updateOrderStatus,

        // Admin
        getAdminSession,
        setAdminSession,
        logoutAdmin,

        // Seed data restore utility
        resetToDefault: function() {
            localStorage.setItem(KEYS.FOODS, JSON.stringify(INITIAL_FOODS));
            localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
            localStorage.setItem(KEYS.CART, JSON.stringify([]));
            localStorage.setItem(KEYS.WISHLIST, JSON.stringify([]));
            localStorage.removeItem(KEYS.CURRENT_USER);
            localStorage.removeItem(KEYS.ADMIN_SESSION);
        }
    };
})();
