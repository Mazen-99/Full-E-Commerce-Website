# 🎨 Front-End: Modern E-Commerce UI

The user-facing part of the application is a high-performance React application built with **Vite** and styled using a combination of **Tailwind CSS**, **Material UI**, and **Framer Motion**.

---

## 🛠️ Technology Stack & Libraries

We selected these libraries for their performance, reliability, and excellent user experience:

- **⚛️ React (v19)**: The core library for building modern user interfaces.
- **⚡ Vite**: Provides an extremely fast development environment and optimized builds.
- **🎨 Tailwind CSS (v4)**: Used for responsive layouts and modern styling with high flexibility.
- **🏢 Material UI (MUI)**: Integrated for pre-built components like icon packs, sliders, and form elements.
- **✨ Framer Motion**: Powers professional micro-animations and smooth page transitions.
- **🧭 React Router DOM**: For client-side routing and seamless navigation across the app.
- **🌐 Axios**: Handles all API requests to our Back-End server with built-in error handling.
- **📝 React Hook Form**: Manages complex form states (login, signup, add product) with high performance.
- **🖼️ React Easy Crop / Image Crop**: Enables free-form image cropping for professional-looking product uploads.
- **🔥 React Hot Toast**: Provides beautiful, non-obtrusive notifications (success/error alerts).
- **🆔 UUID**: Generates unique identifiers for temporary objects or keys in lists.

---

## 📄 Application Structure & Pages

The application is structured logically to separate business logic from UI components.

### 🏠 Home & Discovery
- **`Home.jsx`**: Features the hero banner, category highlights, and featured products.
- **`About.jsx`**: Information about the brand and mission.
- **`Contact.jsx`**: A form for customer inquiries and feedback.

### 🛍️ Shopping Flow
- **`Products.jsx`**: The main gallery for browsing, filtering, and searching the product list.
- **`ProductDetails.jsx`**: A dedicated view for detailed product specifications.
- **`Favorite.jsx`**: Displays a collection of saved/liked products.
- **`Cart.jsx`**: A summary of items added for purchase with quantity controls.
- **`CheckOut.jsx`**: A secure, step-by-step payment and shipping process.

### 👤 User Area
- **`Account.jsx`**: A centralized profile page for information updates, security, and viewing orders.
- **`Login.jsx` & `Signup.jsx`**: Secure authentication pages with OTP verification integration.

### 🛡️ Admin Panel (`/src/Admin`)
A restricted area for administrators to manage the entire platform:
- **`Dashboard.jsx`**: A visual overview of site health and performance.
- **`ProductsManagement.jsx`**: Complete CRUD (Create, Read, Update, Delete) for the inventory.
- **`OrdersManagement.jsx`**: Control over the fulfillment process of customer orders.
- **`UserManagement.jsx`**: Tools for moderating users and assigning permissions.
- **`ReportsManagement.jsx`**: Reviewing customer reports and resolving issues.

---

## 👨‍💻 Developer Detail

Crafted with ❤️ by **Mazen Ahmed** — *MERN Stack Developer*.

1.  Navigate to the `Front-End` directory:
    ```bash
    cd Front-End
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Build for production:
    ```bash
    npm run build
    ```
