/**
 * storage.js - LocalStorage Data Layer & Seed Data
 * 
 * Manages all persistent entities:
 * - Cars (with default seed of 8+ cars across BMW, Mercedes, Toyota, Hyundai, Kia, Nissan, Audi, Honda)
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
        CARS: 'car_shop_cars',
        USERS: 'car_shop_users',
        CURRENT_USER: 'car_shop_current_user',
        CART: 'car_shop_cart',
        WISHLIST: 'car_shop_wishlist',
        ORDERS: 'car_shop_orders',
        ADMIN_SESSION: 'car_shop_admin_session'
    };

    // 8 Sample Cars across all required brands
    const INITIAL_CARS = [
        {
            id: 1,
            name: 'BMW 3 Series 330i',
            brand: 'BMW',
            price: 45000,
            year: 2023,
            description: 'The BMW 3 Series Sedan delivers sharp handling, an ultra-refined interior, and cutting-edge digital connectivity. Equipped with an M Sport aesthetic and dynamic rear-wheel drive responsiveness.',
            engine: '2.0L TwinPower Turbo 4-Cylinder',
            transmission: '8-Speed Steptronic Automatic',
            fuelType: 'Gasoline',
            mileage: '12,500 km',
            color: 'Alpine White',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 2,
            name: 'Mercedes-Benz C-Class C300',
            brand: 'Mercedes',
            price: 48500,
            year: 2023,
            description: 'The Mercedes-Benz C300 embodies contemporary luxury with an intuitive portrait touchscreen, handcrafted leather cabin, and smooth 48-volt mild hybrid propulsion system.',
            engine: '2.0L Inline-4 Turbo with Mild Hybrid',
            transmission: '9G-TRONIC 9-Speed Automatic',
            fuelType: 'Hybrid',
            mileage: '8,200 km',
            color: 'Obsidian Black Metallic',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 3,
            name: 'Audi A4 S-Line 45 TFSI',
            brand: 'Audi',
            price: 43200,
            year: 2023,
            description: 'The iconic Audi A4 S-Line features legendary quattro all-wheel drive, Audi Virtual Cockpit Plus, Matrix LED headlights, and an exceptionally quiet ride.',
            engine: '2.0L TFSI Turbocharged 4-Cylinder',
            transmission: '7-Speed S tronic Dual-Clutch',
            fuelType: 'Gasoline',
            mileage: '14,100 km',
            color: 'Daytona Gray Pearl',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 4,
            name: 'Toyota Camry XSE',
            brand: 'Toyota',
            price: 34000,
            year: 2024,
            description: 'Unmatched reliability meets athletic sport styling. The Camry XSE boasts a panoramic glass roof, dual exhaust with quad chrome tips, and Toyota Safety Sense 2.5+ suite.',
            engine: '2.5L Dynamic Force 4-Cylinder',
            transmission: 'Direct-Shift 8-Speed Electronically Controlled',
            fuelType: 'Gasoline',
            mileage: '4,500 km',
            color: 'Wind Chill Pearl / Midnight Black Roof',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 5,
            name: 'Hyundai Sonata N Line',
            brand: 'Hyundai',
            price: 35500,
            year: 2024,
            description: 'A performance midsize sedan with aggressive fastback styling, sport-bolstered seating with N badging, Bose 12-speaker audio, and high-octane 290 horsepower output.',
            engine: '2.5L Turbocharged GDI 4-Cylinder',
            transmission: '8-Speed Wet Dual-Clutch (N DCT)',
            fuelType: 'Gasoline',
            mileage: '3,200 km',
            color: 'Curated Silver',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 6,
            name: 'Kia K5 GT',
            brand: 'Kia',
            price: 33800,
            year: 2023,
            description: 'Bold tiger-face grille with heart-beat DRL lights. The Kia K5 GT delivers athletic performance, wireless smartphone charging, and a cockpit tailored for driver enjoyment.',
            engine: '2.5L Turbo 4-Cylinder (290 HP)',
            transmission: '8-Speed Quick-Shift Dual Clutch',
            fuelType: 'Gasoline',
            mileage: '11,000 km',
            color: 'Sapphire Blue',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 7,
            name: 'Nissan Altima SR AWD',
            brand: 'Nissan',
            price: 31200,
            year: 2023,
            description: 'Featuring intelligent All-Wheel Drive for confident handling in any weather, sport-tuned suspension, 19-inch aluminum-alloy wheels, and Nissan Safety Shield 360.',
            engine: '2.5L DOHC 16-Valve 4-Cylinder',
            transmission: 'Xtronic CVT with Paddle Shifters',
            fuelType: 'Gasoline',
            mileage: '16,400 km',
            color: 'Gun Metallic',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 8,
            name: 'Honda Accord Touring Hybrid',
            brand: 'Honda',
            price: 38900,
            year: 2024,
            description: 'Sleek European styling with exceptional fuel economy. Features Google built-in integration, heads-up display, heated and ventilated leather-trimmed front seats.',
            engine: '2.0L 4-Cylinder Two-Motor Hybrid System',
            transmission: 'Electronic Continuously Variable (E-CVT)',
            fuelType: 'Hybrid',
            mileage: '2,900 km',
            color: 'Platinum White Pearl',
            isAvailable: true,
            image: 'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&w=800&q=80'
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
            phone: '+1 555-0199',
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
            phone: '+1 555-0199',
            address: '742 Evergreen Terrace, Springfield, IL 62704',
            paymentMethod: 'Cash on Delivery',
            items: [
                {
                    carId: 4,
                    name: 'Toyota Camry XSE',
                    brand: 'Toyota',
                    price: 34000,
                    year: 2024,
                    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80',
                    quantity: 1,
                    subtotal: 34000
                }
            ],
            totalPrice: 34000,
            orderDate: '2024-10-18 14:30',
            status: 'Delivered'
        }
    ];

    // Helper: Initialize data if not already present
    function initialize() {
        if (!localStorage.getItem(KEYS.CARS)) {
            localStorage.setItem(KEYS.CARS, JSON.stringify(INITIAL_CARS));
        }
        if (!localStorage.getItem(KEYS.USERS)) {
            localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
        }
        if (!localStorage.getItem(KEYS.CART)) {
            // Seed with 2 demo items so Cart and Checkout pages have realistic content
            const defaultCart = [
                { carId: 1, quantity: 1 },
                { carId: 4, quantity: 1 }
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
    // CARS CRUD
    // -------------------------------------------------------------
    function getCars() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.CARS)) || [];
        } catch (e) {
            return INITIAL_CARS;
        }
    }

    function getCarById(id) {
        const cars = getCars();
        return cars.find(car => car.id === parseInt(id, 10)) || null;
    }

    function addCar(carData) {
        const cars = getCars();
        const nextId = cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1;
        const newCar = {
            id: nextId,
            name: carData.name || 'Unnamed Car',
            brand: carData.brand || 'Other',
            price: parseFloat(carData.price) || 0,
            year: parseInt(carData.year, 10) || new Date().getFullYear(),
            description: carData.description || 'No description provided.',
            engine: carData.engine || 'Standard Engine',
            transmission: carData.transmission || 'Automatic',
            fuelType: carData.fuelType || 'Gasoline',
            mileage: carData.mileage || '0 km',
            color: carData.color || 'White',
            isAvailable: carData.isAvailable !== undefined ? carData.isAvailable : true,
            image: carData.image || CarShopDB.getFallbackImage(carData.name, carData.brand)
        };
        cars.unshift(newCar); // Add to beginning of array
        localStorage.setItem(KEYS.CARS, JSON.stringify(cars));
        return newCar;
    }

    function updateCar(id, updatedFields) {
        const cars = getCars();
        const index = cars.findIndex(c => c.id === parseInt(id, 10));
        if (index === -1) return false;

        cars[index] = {
            ...cars[index],
            ...updatedFields,
            id: parseInt(id, 10), // keep original ID
            price: parseFloat(updatedFields.price !== undefined ? updatedFields.price : cars[index].price),
            year: parseInt(updatedFields.year !== undefined ? updatedFields.year : cars[index].year, 10)
        };

        localStorage.setItem(KEYS.CARS, JSON.stringify(cars));
        return cars[index];
    }

    function deleteCar(id) {
        let cars = getCars();
        const carToDelete = cars.find(c => c.id === parseInt(id, 10));
        if (carToDelete && carToDelete.image) {
            CarShopDB.deleteImage(carToDelete.image);
        }
        cars = cars.filter(c => c.id !== parseInt(id, 10));
        localStorage.setItem(KEYS.CARS, JSON.stringify(cars));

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
        const cars = getCars();
        return cart.map(item => {
            const car = cars.find(c => c.id === item.carId);
            return {
                ...item,
                car: car || {
                    id: item.carId,
                    name: 'Discontinued Car Model',
                    brand: 'Unknown',
                    price: 0,
                    year: '-',
                    image: CarShopDB.getFallbackImage()
                }
            };
        });
    }

    function addToCart(carId, quantity = 1) {
        const cart = getCart();
        const id = parseInt(carId, 10);
        const existing = cart.find(item => item.carId === id);

        if (existing) {
            existing.quantity += parseInt(quantity, 10);
        } else {
            cart.push({ carId: id, quantity: parseInt(quantity, 10) || 1 });
        }

        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        return cart;
    }

    function updateCartQuantity(carId, quantity) {
        let cart = getCart();
        const id = parseInt(carId, 10);
        const qty = parseInt(quantity, 10);

        if (qty <= 0) {
            cart = cart.filter(item => item.carId !== id);
        } else {
            const item = cart.find(item => item.carId === id);
            if (item) {
                item.quantity = qty;
            }
        }

        localStorage.setItem(KEYS.CART, JSON.stringify(cart));
        return cart;
    }

    function removeFromCart(carId) {
        const id = parseInt(carId, 10);
        let cart = getCart();
        cart = cart.filter(item => item.carId !== id);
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
        return detailed.reduce((sum, item) => sum + (item.car.price * item.quantity), 0);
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
        const cars = getCars();
        return wishlist
            .map(id => cars.find(c => c.id === id))
            .filter(car => car !== undefined);
    }

    function isInWishlist(carId) {
        const wishlist = getWishlist();
        return wishlist.includes(parseInt(carId, 10));
    }

    function toggleWishlist(carId) {
        const id = parseInt(carId, 10);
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

    function removeFromWishlist(carId) {
        const id = parseInt(carId, 10);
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
        // Cars
        getCars,
        getCarById,
        addCar,
        updateCar,
        deleteCar,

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
            localStorage.setItem(KEYS.CARS, JSON.stringify(INITIAL_CARS));
            localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
            localStorage.setItem(KEYS.CART, JSON.stringify([]));
            localStorage.setItem(KEYS.WISHLIST, JSON.stringify([]));
            localStorage.removeItem(KEYS.CURRENT_USER);
            localStorage.removeItem(KEYS.ADMIN_SESSION);
        }
    };
})();
