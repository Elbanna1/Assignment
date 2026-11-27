# Tasty Bites – Online Food Ordering System

IS.301 (Electronic Commerce) project – an online food ordering website built with **HTML5, CSS3 and JavaScript** (Bootstrap 5 + jQuery), storing its data in the browser with **LocalStorage** and **IndexedDB**. No server or database is needed.

## How to Run
1. Open the project folder.
2. Double-click **`index.html`** to open it in any modern browser (Chrome / Edge / Firefox).
3. An internet connection is needed for Bootstrap, the icons and the dish photos (loaded from CDNs).

## Demo Accounts
| Role | Username | Password |
|------|----------|----------|
| Customer | `user` | `user123` |
| Administrator | `admin` | `admin123` |

## Admin Dashboard
The admin dashboard is built **into the same page** (`index.html`) – there is no separate admin page.
Click **Admin** in the navigation bar, sign in, and the dashboard opens on the same page (`index.html#admin`).
From there the admin can manage the menu (add / edit / delete dishes), update order status and view users.
**Back to Store** returns to the store view.

## Project Structure
```
Online Shopping System/
├── index.html              # Home page + built-in admin dashboard (index.html#admin)
├── menu.html               # Menu with search, category filter, price filter and sorting
├── food-details.html       # Dish details (ingredients, portion, calories, prep time, spice level)
├── cart.html               # Shopping cart with quantities, delivery fee and total
├── checkout.html           # Delivery details, payment method and order confirmation
├── wishlist.html           # Saved favourite dishes
├── login.html              # Customer login (admin can also log in here)
├── register.html           # New customer registration
├── forgot-password.html    # Password reset request
├── profile.html            # Customer profile, avatar and password change
├── my-orders.html          # Customer order history and status
├── about.html              # About the project
├── contact.html            # Contact form
├── css/
│   ├── style.css           # Main food theme (orange / cream / dark brown)
│   └── admin.css           # Admin dashboard styles
├── js/
│   ├── storage.js          # LocalStorage data layer + default menu data
│   ├── db.js               # IndexedDB for uploaded images
│   ├── main.js             # Shared logic: navbar, badges, toasts, dish cards
│   ├── menu.js             # Menu search / filter / sort
│   ├── food-details.js     # Dish details page
│   ├── cart.js             # Cart logic
│   ├── checkout.js         # Checkout and order creation
│   ├── wishlist.js         # Wishlist page
│   ├── orders.js           # My Orders page
│   ├── profile.js          # Profile page
│   ├── auth.js             # Login / register / forgot password
│   └── admin.js            # Admin login + dashboard (same page)
└── Tasty Bites - Project Documentation.docx   # Project report with all screenshots
```
