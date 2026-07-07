# 🛒 Local Market Online Store

A full-stack web application that connects local vendors (farmers, bakers, dairies, artisans) directly with
customers, built with **Node.js, Express, MongoDB (Mongoose)** on the backend and **HTML5, CSS3, Tailwind CSS,
and vanilla JavaScript** on the frontend.

This project was built incrementally across modules. This README documents the **complete, final project**
(Modules 1–4 + the remaining Admin/Frontend/Documentation module).

---

## 📁 Project Structure

```
LocalMarketStore/
├── server/
│   ├── app.js                     # Express app entry point
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   ├── seedAdmin.js           # Creates the first Admin account
│   │   └── seedData.js            # Seeds sample categories/vendor/customer/products
│   ├── models/
│   │   ├── User.js                # Customers, Vendors, Admins (single collection)
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Cart.js
│   │   └── Order.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── categoryController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── vendorController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── vendorRoutes.js
│   │   └── adminRoutes.js
│   └── middleware/
│       └── authMiddleware.js      # protect (JWT) + authorize (role-based)
│
├── client/
│   ├── index.html                 # Home Page
│   ├── pages/
│   │   ├── register-customer.html
│   │   ├── login-customer.html
│   │   ├── register-vendor.html
│   │   ├── login-vendor.html
│   │   ├── products.html          # Product Listing
│   │   ├── product-details.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── orders.html            # Order History (customer)
│   │   ├── vendor-dashboard.html
│   │   ├── admin-dashboard.html   # Includes an inline Admin login gate
│   │   ├── contact.html
│   │   └── about.html
│   ├── css/
│   │   └── style.css              # Blue & White theme (works alongside Tailwind CDN)
│   └── js/
│       ├── config.js              # API base URL
│       ├── utils.js               # Shared auth/toast/navbar/formatting helpers
│       └── <page>.js              # One script per page
│
├── package.json
├── .env.example
└── README.md
```

---

## ⚙️ Installation Steps

1. **Install prerequisites**
   - [Node.js](https://nodejs.org/) v18 or later (includes npm)
   - [MongoDB](https://www.mongodb.com/try/download/community) (local install) **or** a free
     [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

2. **Extract / clone the project**, then open a terminal in the project's root folder
   (the folder containing `package.json`).

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Create your environment file**
   Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
   Then open `.env` and adjust values if needed (see [MongoDB Setup](#-mongodb-setup) below).

5. **Start MongoDB** (skip if you're using MongoDB Atlas — just make sure `MONGO_URI` in `.env`
   points to your Atlas connection string).

6. **Seed the database** (creates the Admin account, plus optional sample data):
   ```bash
   npm run seed:admin   # required - creates the first Admin login
   npm run seed:data    # optional - adds sample categories, a vendor, a customer, and products
   ```

7. **Run the server**
   ```bash
   npm run dev      # with nodemon (auto-restarts on file changes) - recommended for development
   # OR
   npm start        # plain node, no auto-restart
   ```

8. **Open the app** in your browser:
   ```
   http://localhost:5000
   ```
   The Express server serves both the API (`/api/...`) and the frontend (`client/` folder) on the same
   port, so there is nothing extra to configure — no separate frontend server is needed.

---

## 🗄️ MongoDB Setup

This project uses **Mongoose** to talk to MongoDB. You have two options:

### Option A — Local MongoDB (MongoDB Compass / mongod)
1. Install MongoDB Community Server and (optionally) MongoDB Compass for a GUI.
2. Make sure the MongoDB service (`mongod`) is running on the default port `27017`.
3. In `.env`, keep the default:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/localMarketStoreDB
   ```
   Mongoose will automatically create the `localMarketStoreDB` database and its collections
   (`users`, `products`, `categories`, `carts`, `orders`) the first time data is written.

### Option B — MongoDB Atlas (cloud, free tier)
1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with a username/password.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for development).
4. Click **Connect → Drivers**, copy the connection string, and paste it into `.env`:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/localMarketStoreDB?retryWrites=true&w=majority
   ```

### Collections created
| Collection   | Purpose                                                            |
|--------------|---------------------------------------------------------------------|
| `users`      | Customers, Vendors, and Admins (single collection, `role` field)     |
| `categories` | Product categories (Vegetables, Fruits, Bakery, Dairy, Handicrafts)  |
| `products`   | Products listed by vendors                                          |
| `carts`      | One shopping cart per customer                                      |
| `orders`     | Placed orders with embedded line items                              |

---

## 📦 Required npm Packages

Installed automatically by `npm install` (see `package.json`):

| Package         | Type          | Purpose                                             |
|-----------------|---------------|------------------------------------------------------|
| `express`       | dependency    | Web server & routing                                  |
| `mongoose`      | dependency    | MongoDB object modeling (ODM)                          |
| `bcryptjs`      | dependency    | Password hashing                                       |
| `jsonwebtoken`  | dependency    | JWT-based authentication                                |
| `cors`          | dependency    | Enables cross-origin requests                            |
| `dotenv`        | dependency    | Loads `.env` environment variables                          |
| `multer`        | dependency    | Reserved for future file/image upload support                |
| `nodemon`       | devDependency | Auto-restarts the server during development                    |

No frontend build tools or package installs are required — Tailwind CSS is loaded via the
**Tailwind Play CDN** (`<script src="https://cdn.tailwindcss.com">`) directly in each HTML page, and all
frontend JavaScript is plain vanilla JS (no React/Vue/build step).

---

## 🔌 API Endpoints

Base URL: `http://localhost:5000/api`

### Auth (`/api/auth`)
| Method | Endpoint                 | Access        | Description                          |
|--------|---------------------------|---------------|----------------------------------------|
| POST   | `/register/customer`      | Public        | Register a new customer account          |
| POST   | `/register/vendor`        | Public        | Register a new vendor account             |
| POST   | `/login`                  | Public        | Login for customers & vendors              |
| POST   | `/admin/login`            | Public        | Login for admins only                       |
| GET    | `/me`                     | Logged-in     | Get the current logged-in user's profile     |

### Products (`/api/products`)
| Method | Endpoint                  | Access         | Description                             |
|--------|----------------------------|----------------|--------------------------------------------|
| GET    | `/`                         | Public         | List products (search, category filter, pagination) |
| GET    | `/vendor/my-products`       | Vendor         | List the logged-in vendor's own products      |
| GET    | `/:id`                      | Public         | Get a single product's details                 |
| POST   | `/`                         | Vendor         | Create a new product                             |
| PUT    | `/:id`                      | Vendor (owner) | Update a product                                   |
| DELETE | `/:id`                      | Vendor (owner) | Delete a product                                     |
| PATCH  | `/:id/stock`                | Vendor (owner) | Update only the stock quantity                         |

### Categories (`/api/categories`)
| Method | Endpoint | Access | Description               |
|--------|----------|--------|-----------------------------|
| GET    | `/`      | Public | List all categories           |

### Cart (`/api/cart`) — all require login as **Customer**
| Method | Endpoint       | Description                          |
|--------|----------------|-----------------------------------------|
| GET    | `/`            | Get the logged-in customer's cart          |
| POST   | `/`            | Add a product to the cart                   |
| PUT    | `/:productId`  | Update quantity of an item in the cart         |
| DELETE | `/:productId`  | Remove one item from the cart                    |
| DELETE | `/`            | Clear the entire cart                              |

### Orders (`/api/orders`)
| Method | Endpoint              | Access                          | Description                          |
|--------|------------------------|----------------------------------|-----------------------------------------|
| POST   | `/checkout`             | Customer                         | Convert the cart into a placed order       |
| GET    | `/my-orders`            | Customer                         | Get the logged-in customer's order history    |
| GET    | `/vendor/my-orders`     | Vendor                           | Get orders containing the vendor's products     |
| PUT    | `/:id/status`           | Vendor (on order) / Admin        | Update an order's status                          |
| GET    | `/:id`                  | Owner / Vendor-on-order / Admin  | Get a single order's full details                    |

### Vendor Dashboard (`/api/vendor`) — all require login as **Vendor**
| Method | Endpoint          | Description                                  |
|--------|--------------------|--------------------------------------------------|
| GET    | `/dashboard`        | Quick stats: products, low stock, orders, sales     |
| GET    | `/sales-summary`    | Per-product units sold & revenue breakdown             |

### Admin (`/api/admin`) — all require login as **Admin**
| Method | Endpoint                     | Description                                   |
|--------|-------------------------------|---------------------------------------------------|
| GET    | `/dashboard`                   | Platform-wide stats + recent orders                   |
| GET    | `/users`                       | List all customers (supports `?search=`)                |
| GET    | `/users/:id`                   | Get a single customer's details                            |
| PATCH  | `/users/:id/status`            | Block / unblock a customer                                  |
| DELETE | `/users/:id`                   | Delete a customer account                                      |
| GET    | `/vendors`                     | List all vendors (supports `?search=`)                            |
| GET    | `/vendors/:id`                 | Get a single vendor's details                                        |
| PATCH  | `/vendors/:id/status`          | Block / unblock a vendor                                               |
| DELETE | `/vendors/:id`                 | Delete a vendor (and their products)                                     |
| GET    | `/products`                    | List every product on the platform (supports `?search=&category=`)         |
| PATCH  | `/products/:id/status`         | Activate / deactivate any product                                             |
| DELETE | `/products/:id`                | Delete any product                                                              |
| GET    | `/orders`                      | List every order on the platform (supports `?status=`)                            |
| POST   | `/categories`                  | Create a new category                                                                |
| PUT    | `/categories/:id`               | Update a category                                                                      |
| DELETE | `/categories/:id`               | Delete a category (only if unused by any product)                                        |

> All protected routes require an `Authorization: Bearer <token>` header. The token is returned by the
> login/register endpoints and stored in the browser's `localStorage` by the frontend.

---

## 🧪 Sample Database Records

### Admin (created by `npm run seed:admin`)
```json
{
  "name": "Super Admin",
  "email": "admin@localmarket.com",
  "password": "admin123",
  "role": "admin"
}
```

### Sample Vendor (created by `npm run seed:data`)
```json
{
  "name": "Ramesh Kumar",
  "email": "vendor@localmarket.com",
  "password": "vendor123",
  "role": "vendor",
  "shopName": "Ramesh Fresh Farm Store",
  "phone": "9876543210",
  "address": "Sector 22, Chandigarh"
}
```

### Sample Customer (created by `npm run seed:data`)
```json
{
  "name": "Priya Sharma",
  "email": "customer@localmarket.com",
  "password": "customer123",
  "role": "customer",
  "phone": "9123456780",
  "address": "Phase 5, Mohali, Punjab"
}
```

### Sample Category
```json
{ "name": "Vegetables", "description": "Fresh, locally grown vegetables" }
```

### Sample Product
```json
{
  "name": "Fresh Tomatoes (1 kg)",
  "description": "Farm-fresh, juicy red tomatoes picked this morning.",
  "price": 40,
  "stock": 100,
  "category": "<Vegetables category ObjectId>",
  "vendor": "<Ramesh Kumar's ObjectId>",
  "isActive": true
}
```

### Sample Order (created automatically at checkout)
```json
{
  "customer": "<customer ObjectId>",
  "items": [
    {
      "product": "<product ObjectId>",
      "vendor": "<vendor ObjectId>",
      "name": "Fresh Tomatoes (1 kg)",
      "price": 40,
      "quantity": 2
    }
  ],
  "totalAmount": 80,
  "shippingAddress": "Phase 5, Mohali, Punjab",
  "status": "Pending"
}
```

Run `npm run seed:data` any time to (re)populate categories, one vendor, one customer, and six sample
products — it is safe to re-run and will not create duplicates.

---

## 🎓 Viva Questions with Answers

**Q1. Why is there a single `User` model instead of separate `Customer`, `Vendor`, and `Admin` collections?**
A: All three share most fields (name, email, password, phone, address). A single collection with a `role`
field (`customer` / `vendor` / `admin`) avoids duplicating the schema and login logic three times, while
still letting middleware restrict access per role using `authorize("admin")`, etc.

**Q2. How are passwords kept secure?**
A: Passwords are never stored in plain text. A Mongoose `pre("save")` hook in `User.js` automatically
hashes the password with **bcrypt** before saving. Login compares the entered password against the hash
using `bcrypt.compare()` via the model's `comparePassword` method.

**Q3. How does authentication work end-to-end?**
A: On successful login/registration, the server signs a **JWT** containing the user's `id` and `role`
(`jsonwebtoken`), valid for 7 days. The frontend stores this token in `localStorage` and sends it as
`Authorization: Bearer <token>` on every subsequent request. The `protect` middleware verifies the token
and attaches the full user document to `req.user`; the `authorize(...roles)` middleware then checks
`req.user.role` against the roles allowed for that route.

**Q4. Why does the Admin have a separate login route instead of using `/api/auth/login`?**
A: Admin accounts cannot be created through public registration (there's no `/register/admin` endpoint) —
they are seeded directly into the database via `seedAdmin.js`. Keeping `/api/auth/admin/login` separate
from the shared customer/vendor `/api/auth/login` prevents someone from probing the general login route
to guess whether an email belongs to an admin, and keeps the "admin-only" business rule explicit in the
code.

**Q5. How is the shopping cart implemented?**
A: Each customer has exactly one `Cart` document (enforced by a `unique` index on the `customer` field),
containing an array of `{ product, quantity }` sub-documents. Storing the cart in the database (rather
than only in browser storage) means it survives logout/login and works across devices.

**Q6. What happens, step by step, when a customer checks out?**
A: `POST /api/orders/checkout` (1) loads the customer's cart with populated product details, (2) validates
that every item is still active and in stock, (3) builds an `Order` document with a snapshot of each
product's name/price at that moment (so future price/name edits don't retroactively change old orders),
(4) decrements each product's `stock` by the ordered quantity, and (5) empties the cart. All of this happens
inside one controller function so the order is only created after every item passes the stock check.

**Q7. Why are the product's `name` and `price` copied into the order's `items` array instead of only storing a reference?**
A: If a vendor later edits the product's price or name, previously placed orders must still show what the
customer actually paid at the time. Storing a snapshot inside `orderItemSchema` preserves historical
accuracy even if the original `Product` document changes or is deleted later.

**Q8. How does a vendor only see orders relevant to them, and not other vendors' items?**
A: Every order item embeds its own `vendor` field. `getVendorOrders` queries `Order.find({ "items.vendor": vendorId })`
and then filters each order's `items` array down to only that vendor's own line items before sending the
response — so a vendor can never see another vendor's pricing or product details inside a shared order.

**Q9. How is authorization enforced so a vendor can't edit another vendor's product?**
A: In `updateProduct`/`deleteProduct`/`updateStock`, after loading the product by ID, the controller checks
`product.vendor.toString() !== req.user._id.toString()` and returns `403 Forbidden` if they don't match —
an ownership check performed in addition to the role check done by `authorize("vendor")`.

**Q10. How does the Admin dashboard calculate total platform revenue?**
A: Using a MongoDB **aggregation pipeline** (`Order.aggregate`) that matches all orders excluding
`status: "Cancelled"` and sums their `totalAmount` with `$group`/`$sum`. Similarly, the Vendor dashboard
uses `$unwind` on the `items` array before matching/summing so only that vendor's own line items count
toward their sales figure.

**Q11. Why use pagination on the Product Listing page?**
A: Loading every product at once would be slow and overwhelming as the catalog grows. `GET /api/products`
accepts `page` and `limit` query parameters, uses `.skip()`/`.limit()` in Mongoose, and returns
`totalPages`/`currentPage` so the frontend can render numbered pagination buttons.

**Q12. What is the purpose of the `isActive` field on both `User` and `Product`?**
A: It implements a **soft-delete / block** pattern. Instead of permanently deleting a vendor or hiding a
product by removing it from the database, `isActive: false` hides it from public listings/search
(`getProducts` filters `isActive: true`) or blocks login (`protect` middleware rejects inactive users)
while preserving all historical data (their past orders, reviews, etc.) intact.

**Q13. Why is Tailwind CSS loaded via CDN instead of a build step (e.g., Vite/PostCSS)?**
A: This project intentionally has **no frontend build tooling** — every page is a plain `.html` file opened
directly in the browser and served as a static file by Express. The Tailwind **Play CDN** script compiles
utility classes on the fly in the browser, which keeps the project simple to run (`npm install && npm run dev`)
without requiring a separate frontend build/watch process.

**Q14. Why does `client/css/style.css` avoid Tailwind's `@apply` directive?**
A: `@apply` is a build-time Tailwind feature processed by PostCSS. Since this project has no build step,
an external `.css` file is never run through Tailwind's compiler — the browser would just ignore an
unknown `@apply` at-rule. So all shared component classes (`.btn-primary`, `.card`, `.input-field`, etc.)
are written as plain, ordinary CSS instead.

**Q15. How does the frontend know whether the logged-in user is a Customer, Vendor, or Admin?**
A: The JWT payload only contains `id` and `role`, but the login/register response also returns a `user`
object (`id, name, email, role, shopName`) which the frontend saves to `localStorage` alongside the token.
`utils.js`'s `getRole()` reads `user.role` from local storage to decide which links to show in the navbar
and which dashboard to redirect to, while `requireAuth(["vendor"])`-style guards protect each page.

**Q16. What would happen if a customer tried to call a vendor-only endpoint, like creating a product?**
A: The request would first pass through `protect` (valid token required), then hit `authorize("vendor")`,
which checks `req.user.role === "vendor"`. Since the customer's role is `"customer"`, the middleware
responds with `403 Forbidden` and a message listing which roles are allowed — the controller function
never even runs.

**Q17. Why store `shippingAddress` as a plain string on the Order instead of a separate Address model?**
A: For the scope of this project, a single free-text shipping address per order is sufficient and keeps the
schema simple. It also naturally preserves the exact address used for that specific order, even if the
customer later edits their profile address.

**Q18. How would you extend this project to support product images?**
A: The `multer` package is already listed as a dependency for this purpose. A future module could add a
`POST /api/products/:id/image` route using `multer.single("image")` to handle the file upload, save it to
a public `client/images/products/` folder, and store the resulting path in the product's existing `image`
field (which already defaults to a placeholder path).

**Q19. What security measures are already in place, and what would you add next?**
A: Currently in place: hashed passwords (bcrypt), signed/expiring JWTs, role-based route protection,
ownership checks on vendor resources, and CORS enabled explicitly via the `cors` package. Natural next
steps for a production version would include: rate-limiting login attempts, HTTPS-only cookies instead of
`localStorage` for the token, input sanitization/validation middleware (e.g., `express-validator`), and
environment-specific CORS origin whitelisting instead of the permissive default.

**Q20. Why does the Admin Dashboard page include its own login form instead of a separate login page?**
A: Since Admin accounts are seeded (not publicly registered) and are meant to be rare/high-privilege, the
project keeps the "Admin Login" experience as a **gate embedded directly in `admin-dashboard.html`**: if
there's no valid admin session in `localStorage`, the page shows a login form; once authenticated, the
same page reveals the full dashboard. This avoids adding a whole extra route/page just for a login form
used by a handful of admin users, while still keeping the actual dashboard content behind authentication.

---

## 🔑 Default Login Credentials (after seeding)

| Role     | Email                      | Password      |
|----------|------------------------------|-----------------|
| Admin    | admin@localmarket.com          | admin123          |
| Vendor   | vendor@localmarket.com          | vendor123           |
| Customer | customer@localmarket.com         | customer123          |

---

## 🎨 Design Notes

- **Theme:** Responsive Blue & White, built with Tailwind CSS utility classes plus a small shared
  `style.css` for reusable components (`.btn-primary`, `.card`, `.badge-*`, toast notifications, etc.).
- **Fonts:** Inter (body text) and Poppins (headings), loaded from Google Fonts.
- **Layout:** Mobile-first, responsive grid layouts (`grid-cols-2` on mobile expanding to
  `md:grid-cols-3`/`4` on larger screens), with a collapsible hamburger menu on small screens.
- **No build tools:** every page is plain HTML + vanilla JS; Tailwind is loaded via CDN — simply open the
  project and run `npm run dev`, no `npm run build` step required.
