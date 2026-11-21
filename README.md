# AutoVerse Motors — Car Online Shopping System

A complete, beginner-friendly, university-level **Car Online Shopping System** built strictly on the Front-End. This project requires no back-end server, no database installation, no PHP, and no Node.js runtime. It runs natively in any modern web browser.

---

## 1. Project Overview

**AutoVerse Motors** is an e-commerce platform dedicated exclusively to automobiles. It allows guests to browse real-time inventory from premier manufacturers (BMW, Mercedes, Toyota, Audi, Hyundai, Kia, Nissan, Honda), filter by brand and budget, inspect detailed technical specifications, save favorites to a personal wishlist, and manage their shopping cart.

Simulated authentication and order processing are supported, along with a dedicated Administrator Portal featuring full Create, Read, Update, and Delete (CRUD) controls for inventory management.

---

## 2. Technologies Used

- **HTML5**: Semantic web page structure, forms, inputs, and accessible elements.
- **CSS3**: Custom styles, responsive flexbox/grid layout, and clean typography.
- **Bootstrap 5 (v5.3.3)**: Grid system, responsive navigation, cards, tables, badges, modals, and toasts.
- **Bootstrap Icons (v1.11.3)**: Vector iconography for cars, specifications, and UI actions.
- **JavaScript (ES6+)**: Business logic, DOM manipulation, state management, and validation.
- **jQuery (v3.7.1)**: Event handling, DOM traversal, and dynamic UI updates.
- **LocalStorage**: Persistent client-side data storage for cars, users, current session, cart, wishlist, and orders.
- **IndexedDB**: High-capacity browser storage for uploaded car photos and profile pictures via HTML5 FileReader, preventing LocalStorage 5MB quota exhaustion.

---

## 3. Key Features

### Public Website
- **Home Page (`index.html`)**: Responsive navbar, hero showcase with CTA, quick search bar, featured cars grid, value propositions, and university footer.
- **Inventory Page (`cars.html`)**: Real-time live search, brand filtering, interactive price range slider, multi-criteria sorting (Price, Year, Name), and results count.
- **Car Details Page (`car-details.html`)**: High-resolution imagery, comprehensive technical specifications (Engine, Transmission, Fuel Type, Mileage, Color, Stock Status), quantity selector, and similar car recommendations.
- **Shopping Cart (`cart.html`)**: Quantity adjustment (`+` / `-`), line-item subtotal calculation, dealer prep fee computation, item removal, clear cart, and guest checkout restriction.
- **Checkout Page (`checkout.html`)**: Pre-populated customer details, address fields, simulated payment options (Cash on Delivery, Wire, Card on Delivery), order summary review, and order confirmation receipt generation.
- **Wishlist Page (`wishlist.html`)**: Save favorite cars, remove items, or move them directly into the shopping cart.
- **About Us & Contact Us (`about.html`, `contact.html`)**: University project background, tech stack overview, contact details, and simulated message submission form.

### Simulated Authentication & Customer Profile
- **Registration (`register.html`)**: First/Last Name, Username, Email, Password verification, Phone, Gender, DOB, and Profile Picture upload with live preview.
- **Login (`login.html`)**: Username/Email login, password toggle, "Remember Me", and a quick-fill demo button (`user` / `user123`).
- **Forgot Password (`forgot-password.html`)**: Simulated reset dispatch.
- **User Profile (`profile.html`)**: View profile details, update personal info with image replacement, and change password with verification.
- **My Orders (`my-orders.html`)**: Historical archive of placed orders with status badges and itemized totals.

### Administrator Dashboard
- **Admin Login (`admin-login.html`)**: Separate security gate for administrators.
- **Admin Dashboard (`admin-dashboard.html`)**:
  - **Overview**: Real-time statistics (Total Cars, Orders, Users, Available Cars) and recent orders log.
  - **Manage Cars (CRUD)**:
    - **Create**: Add new vehicles with image upload stored via IndexedDB.
    - **Read**: Bootstrap table displaying photos, specifications, and prices.
    - **Update**: Edit vehicle price, model year, specifications, or photos.
    - **Delete**: Remove vehicles with confirmation dialog.
  - **Manage Orders**: Review customer orders and update status (Pending, Confirmed, Delivered, Cancelled).
  - **Manage Users**: Review registered student accounts and inspect profile modals.
  - **Reset Demo Data**: One-click restore button to revert sample data to defaults.

---

## 4. How to Run the Project

No web server or compilation step is required!

1. **Direct Browser Execution**:
   - Double-click `index.html` in your file explorer (or right-click -> "Open with" -> Google Chrome, Microsoft Edge, or Mozilla Firefox).
2. **Local HTTP Server (Optional)**:
   - If using VS Code: install the **Live Server** extension and click **Go Live**.
   - Or using Python (if installed): `python -m http.server 8000`.

---

## 5. Demo Credentials

### Customer Account
- **Username**: `user`
- **Password**: `user123`
*(Or register a new account on `register.html`)*

### Administrator Account
- **Username**: `admin`
- **Password**: `admin123`

---

## 6. Project Structure

```
Online Shopping System/
├── index.html               # Home page with hero & featured cars
├── cars.html                # Products catalog with search, filter & sort
├── car-details.html         # Detailed vehicle specifications & actions
├── cart.html                # Shopping cart with quantity & totals
├── checkout.html            # Checkout form & simulated order confirmation
├── login.html               # Customer login
├── register.html            # Customer registration with photo upload
├── forgot-password.html     # Simulated password reset
├── profile.html             # Customer profile & edit information
├── my-orders.html           # Customer order history
├── wishlist.html            # Customer saved wishlist
├── admin-login.html         # Administrator login portal
├── admin-dashboard.html     # Administrator CRUD & management console
├── about.html               # Project overview & university background
├── contact.html             # Contact information & message form
├── css/
│   ├── style.css            # Main public stylesheet
│   └── admin.css            # Administrator dashboard layout styles
├── js/
│   ├── db.js                # IndexedDB image storage & SVG fallback generator
│   ├── storage.js           # LocalStorage data layer & seed dataset
│   ├── main.js              # Navbar state, badge counter & global toasts
│   ├── cars.js              # Catalog search, brand filter & sort logic
│   ├── car-details.js       # Car details view & similar car suggestions
│   ├── cart.js              # Cart management & calculations
│   ├── checkout.js          # Order submission & receipt generator
│   ├── auth.js              # Authentication forms & validation
│   ├── profile.js           # Profile editing & password change
│   ├── orders.js            # Customer orders renderer
│   ├── wishlist.js          # Wishlist management
│   └── admin.js             # Administrator CRUD, metrics & order status
├── images/                  # Project assets folder
├── report.html              # University Project Report (Print/PDF Ready)
├── university-project-report.pdf # Generated 3-page University Report
└── README.md                # Project documentation
```

---

## 8. Captured Project Screenshots

All 15 project screenshots have been captured at desktop resolution (1366×850) and saved into the [`images/`](file:///e:/Online%20Shopping%20System/images/) folder:

1. **Home Page**: [`images/01_home_page.png`](file:///e:/Online%20Shopping%20System/images/01_home_page.png) — Hero showcase, CTA, and featured cars grid.
2. **Cars Inventory**: [`images/02_cars_catalog.png`](file:///e:/Online%20Shopping%20System/images/02_cars_catalog.png) — Live search, brand filter dropdown, price slider, and sorting.
3. **Car Details**: [`images/03_car_details.png`](file:///e:/Online%20Shopping%20System/images/03_car_details.png) — High-res photo, full specs grid, quantity selector, and similar cars.
4. **Shopping Cart**: [`images/04_shopping_cart.png`](file:///e:/Online%20Shopping%20System/images/04_shopping_cart.png) — Selected vehicles, quantity `+`/`-`, subtotal, and checkout trigger.
5. **Order Checkout**: [`images/05_checkout.png`](file:///e:/Online%20Shopping%20System/images/05_checkout.png) — Customer shipping form, simulated payment methods, and order summary.
6. **Customer Login**: [`images/06_login.png`](file:///e:/Online%20Shopping%20System/images/06_login.png) — Sign-in card with one-click demo filler (`user` / `user123`).
7. **Customer Register**: [`images/07_register.png`](file:///e:/Online%20Shopping%20System/images/07_register.png) — Full registration form with photo upload and validation.
8. **Forgot Password**: [`images/08_forgot_password.png`](file:///e:/Online%20Shopping%20System/images/08_forgot_password.png) — Simulated password reset dispatch.
9. **User Profile**: [`images/09_user_profile.png`](file:///e:/Online%20Shopping%20System/images/09_user_profile.png) — Customer details, edit profile modal, and password update.
10. **My Orders**: [`images/10_my_orders.png`](file:///e:/Online%20Shopping%20System/images/10_my_orders.png) — Past orders list with delivery status badges and order totals.
11. **Saved Wishlist**: [`images/11_wishlist.png`](file:///e:/Online%20Shopping%20System/images/11_wishlist.png) — Favorited vehicles with "Move to Cart" button.
12. **About Us**: [`images/12_about_us.png`](file:///e:/Online%20Shopping%20System/images/12_about_us.png) — Academic project background and tech stack breakdown.
13. **Contact Us**: [`images/13_contact_us.png`](file:///e:/Online%20Shopping%20System/images/13_contact_us.png) — Campus location details and working inquiry form.
14. **Admin Login**: [`images/14_admin_login.png`](file:///e:/Online%20Shopping%20System/images/14_admin_login.png) — Dedicated portal login (`admin` / `admin123`).
15. **Admin Dashboard**: [`images/15_admin_dashboard.png`](file:///e:/Online%20Shopping%20System/images/15_admin_dashboard.png) — Sidebar navigation, metrics, cars CRUD, and orders.

---

## 9. Project Limitations & Academic Clarifications

1. **Client-Side Storage**: Data is persisted in browser LocalStorage and IndexedDB. Clearing browser site data will reset custom changes back to defaults.
2. **Simulated Authentication**: Password verification occurs client-side for demonstration purposes; this is intended as a university front-end assignment, not production-grade security.
3. **Simulated Payments**: No real financial gateway or credit card processor is connected. Orders are recorded locally with "Pending" status upon submission.

