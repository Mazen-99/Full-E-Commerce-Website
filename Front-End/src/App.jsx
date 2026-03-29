import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Toaster, toast, ToastBar } from "react-hot-toast"
import { IoClose } from 'react-icons/io5'
import { useUser } from "./contexts/UserContext"
import { Navigate } from "react-router-dom"

// Context
import { UserProvider } from "./contexts/UserContext"
import { ProductsProvider } from "./contexts/ProductsContext"
import { CartProvider } from "./contexts/CartContext"
import { FavoriteProvider } from "./contexts/FavoriteContext"

// Pages
import Home from "./pages/Home"
import Login from "./pages/Login"
import Contact from "./pages/Contact"
import About from "./pages/About"
import CheckOut from "./pages/CheckOut"
import Account from "./pages/Account"
import Signup from "./pages/Signup"
import Cart from "./pages/Cart"
import Favorite from "./pages/Favorite"
import PrivacyPolicy from "./pages/PrivacyPolicy"
import Error from "./pages/Error"
import ProductDetails from "./pages/ProductDetails"

// Admin Pages
import Dashboard from "./Admin/Dashboard"

// Components
import Navbar from "./components/Navbar/Navbar"
import Footer from "./components/Footer"
import ScrollToTop from "./components/ScrollToTop"
import ServerOffline from "./components/ServerOffline/ServerOffline"
import api from "./API/api"
import axios from "axios"
import { useState, useEffect } from "react"

// ---- Layouts ----

// User Layout
const UserLayout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
)

// Admin Layout
const AdminLayout = ({ children }) => (
  <main>{children}</main>
)

// ---- Protected Routes ----
const Protected = ({ children }) => {
  const { user, loading } = useUser()
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DB4444]"></div>
      </div>
    )
  }

  if (!user) {
    toast.error("You must be logged in to access this page.")
    return <Error />
  }
  return children
}

const AdminProtected = ({ children }) => {
  const { user, loading } = useUser()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DB4444]"></div>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    toast.error("You must be an admin to access this page.")
    return <Error />
  }
  return children
}

const AppRoutes = () => {
  return (
    <Routes>
      {/* User Pages */}
      <Route path="/" element={<UserLayout><Home /></UserLayout>} />
      <Route path="/contact" element={<UserLayout><Contact /></UserLayout>} />
      <Route path="/about" element={<UserLayout><About /></UserLayout>} />
      <Route path="/login" element={<UserLayout><Login /></UserLayout>} />
      <Route path="/signup" element={<UserLayout><Signup /></UserLayout>} />
      <Route path="/cart" element={<UserLayout><Protected><Cart /></Protected></UserLayout>} />
      <Route path="/favorite" element={<UserLayout><Favorite /></UserLayout>} />
      <Route path="/checkout" element={<UserLayout><Protected><CheckOut /></Protected></UserLayout>} />
      <Route path="/account" element={<UserLayout><Protected><Account /></Protected></UserLayout>} />
      <Route path="/privacypolicy" element={<UserLayout><PrivacyPolicy /></UserLayout>} />
      <Route path="/product/:id" element={<UserLayout><ProductDetails /></UserLayout>} />

      {/* Admin Pages */}
      <Route path="/admin/dashboard" element={<AdminLayout><AdminProtected><Dashboard /></AdminProtected></AdminLayout>} />
    </Routes>
  )
}

const App = () => {
    const [isServerOnline, setIsServerOnline] = useState(true)
    const [isChecking, setIsChecking] = useState(true)

    useEffect(() => {
        const checkServer = async () => {
            try {
                // Get the base URL without /api to hit the root "/"
                const rootUrl = api.defaults.baseURL.replace('/api', '')
                const response = await axios.get(rootUrl, { 
                    timeout: 5000,
                    headers: { "ngrok-skip-browser-warning": "true" }
                })
                if (response.data === "Hello World") {
                    setIsServerOnline(true)
                } else {
                    setIsServerOnline(false)
                }
            } catch (err) {
                setIsServerOnline(false)
            } finally {
                setIsChecking(false)
            }
        }

        checkServer()
    }, [])

    if (isChecking) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DB4444]"></div>
            </div>
        )
    }

    if (!isServerOnline) {
        return <ServerOffline />
    }

    return (
    <BrowserRouter>
      <ScrollToTop />
      <UserProvider>
        <ProductsProvider>
          <CartProvider>
            <FavoriteProvider>
              <AppRoutes />
              <Toaster position="top-center">
                {(t) => (
                  <ToastBar toast={t}>
                    {({ icon, message }) => (
                      <div className="flex items-center">
                        {icon}
                        <div className="flex-1 px-1">{message}</div>
                        {t.type !== "loading" && (
                          <button
                            onClick={() => toast.dismiss(t.id)}
                            className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-500 hover:text-gray-900"
                            aria-label="Close"
                          >
                            <IoClose size={20} />
                          </button>
                        )}
                      </div>
                    )}
                  </ToastBar>
                )}
              </Toaster>
            </FavoriteProvider>
          </CartProvider>
        </ProductsProvider>
      </UserProvider>
    </BrowserRouter>
  )
}

export default App