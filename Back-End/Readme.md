# ⚙️ Back-End: E-Commerce RESTful API

The server-side of the application is a robust **37 RESTful APIs** built with **Node.js** and **Express**, using **MongoDB** for persistent data storage and industry-standard security practices.

---

## 🛠️ Technology Stack

- **🟢 Node.js**: The runtime environment.
- **🚀 Express.js**: The web framework for handling routing and requests.
- **🍃 MongoDB & Mongoose**: NoSQL database and ODM for structured data modeling.
- **🔐 JWT (JSON Web Tokens)**: Secure stateless authentication.
- **📧 Nodemailer**: Used for sending OTP codes and verification emails.
- **📁 Multer**: Handles multipart/form-data for image and avatar uploads.
- **🛡️ Bcrypt**: Industry-standard password hashing.

---

## 🛡️ Middleware Architecture

- **`auth.js`**: Verifies JWT tokens to ensure the user is authenticated for protected routes.
- **`admin.js`**: Restricts access to administrative endpoints only to users with the 'admin' role.
- **`upload.js`**: Configures storage and filtering for product images and user avatars.

---

## 🛣️ API Endpoints

The API is organized into several modules based on the resource type.

### 👤 User Endpoints (`/users`)
- `POST /register`: Create a new account with avatar upload.
- `POST /verify-otp`: Confirm account creation via email code.
- `POST /login`: Authenticate and receive a JWT token.
- `GET /profile`: Retrieve current user details (Protected).
- `PUT /profile`: Update profile info and avatar (Protected).
- `DELETE /profile`: Self-deletion of an account (Protected).
- `GET /allusers`: List all registered users (Admin Only).
- `PUT /changerole/:id`: Modify user permissions (Admin Only).
- `DELETE /profile/:id`: Remove any user account (Admin Only).
- `POST /send-update-otp`: Send OTP for email change (Protected).
- `POST /verify-update-otp`: Confirm email change (Protected).

### 📦 Product Endpoints (`/products`)
- `GET /products`: Retrieve all available products.
- `GET /products/search`: Multi-criteria search (name, price, category).
- `POST /products`: Add a new product with image (Admin Only).
- `PUT /products/:id`: Update existing product details (Admin Only).
- `DELETE /products/:id`: Remove a single product (Admin Only).
- `DELETE /products`: Wipe the entire inventory (Admin Only).

### 📂 Category Endpoints (`/categorys`)
- `GET /categorys`: List all product categories.
- `POST /categorys`: Create a new category label (Admin Only).
- `DELETE /categorys/:id`: Delete a category (Admin Only).

### 🛒 Shopping Cart Endpoints (`/cart`)
- `GET /cart`: Retrieve user's current cart items (Protected).
- `POST /cart`: Add an item to the cart (Protected).
- `PUT /cart/:productId`: Update quantity of a cart item (Protected).
- `DELETE /cart/:productId`: Remove one item from the cart (Protected).
- `DELETE /cart`: Empty the entire cart (Protected).

### ❤️ Favorites Endpoints (`/favorite`)
- `GET /favorite`: List user's bookmarked products.
- `POST /favorite/:productId`: Add product to favorites.
- `DELETE /favorite/:productId`: Remove from favorites.
- `DELETE /favorite`: Clear all favorites.

### 📋 Order Endpoints (`/orders`)
- `POST /orders`: Place a new order (Protected).
- `GET /orders/my`: View history of personal orders (Protected).
- `GET /orders`: Oversight of all customer orders (Admin Only).
- `PUT /orders/:orderId`: Update fulfillment status (Admin Only).
- `DELETE /orders/:orderId`: Delete an order record (Admin Only).

### 📊 Reports & Stats
- `POST /reports`: Submit a customer report/complaint.
- `GET /reports`: View all submitted reports (Admin Only).
- `GET /stats`: Retrieve site-wide performance metrics (Admin Only).

---

## 👨‍💻 Developer Detail

Crafted with ❤️ by **Mazen Ahmed** — *MERN Stack Developer*.

1.  Navigate to the `Back-End` directory:
    ```bash
    cd Back-End
    ```
2.  Create a `.env` file based on `.env.example`.
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the server:
    ```bash
    npm start
    ```
