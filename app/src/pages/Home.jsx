import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import {
  FaShoppingCart,
  FaUser,
  FaStore,
  FaSignInAlt,
  FaUserPlus,
  FaHome,
  FaInfoCircle,
  FaPhone,
  FaEnvelope,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaSearch,
  FaHeart,
  FaUserCircle,
  FaSignOutAlt,
  FaBox,
  FaTruck,
  FaShieldAlt,
  FaArrowRight,
} from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../utils/axiosInstance";

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const hasToken =
    localStorage.getItem("token") != null &&
    localStorage.getItem("role") === "CUSTOMER";

  const { data: RESULT, isLoading: RESULT_LOADING } = useQuery({
    queryKey: ["customer", "profile"],
    queryFn: async () => {
      const response = await axiosInstance.get("/user/secure/profile");
      return response.data;
    },
    enabled: hasToken,
  });

  // Handle click outside profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Scroll to top whenever the route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
    window.location.reload();
  };

  if (RESULT_LOADING) {
    return (
      <section className="w-full flex justify-center items-center h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <span className="text-gray-600 font-medium">Loading your profile...</span>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow border-b border-orange-100 py-4 px-6 sticky top-0 z-50">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          {/* Logo and Search */}
          <div className="flex items-center w-full md:w-auto space-x-6">
            <div
              className="text-3xl font-bold text-gray-900 cursor-pointer flex items-center group"
              onClick={() => navigate("/")}
            >
              <span className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white p-2 rounded-xl mr-3 shadow-lg group-hover:scale-105 transition-transform duration-300">
                SKP
              </span>
              <span className="group-hover:text-orange-600 transition-colors duration-300">
                Mart
              </span>
            </div>

            {/* Search Bar */}
            {/* <div className="hidden md:block relative w-96">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for products, brands and more..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300 hover:bg-white"
                />
                <button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-6 py-2 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 font-semibold">
                  Search
                </button>
              </div>
            </div> */}
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-6">
            {hasToken ? (
              <>
                <CartIcon />

                <div className="relative" ref={profileRef}>
                  <button
                    className="flex items-center space-x-2 text-gray-700 hover:text-orange-600 transition-colors duration-300 group"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                  >
                    {RESULT?.data?.profileImage ? (
                      <div className="relative">
                        <img
                          src={RESULT.data.profileImage}
                          alt="Profile"
                          className="w-10 h-10 rounded-full object-cover border-2 border-orange-200 group-hover:border-orange-500 transition-colors duration-300 shadow-md"
                        />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform duration-300">
                        <FaUserCircle className="text-xl" />
                      </div>
                    )}
                    <span className="hidden lg:block font-medium text-gray-700 group-hover:text-orange-600">
                      {RESULT?.data?.name?.split(' ')[0] || "User"}
                    </span>
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl py-3 z-50 border border-orange-100 animate-fade-in">
                      {/* Profile Header */}
                      <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-t-2xl">
                        <p className="text-sm font-semibold text-gray-800">
                          {RESULT?.data?.name || "User"}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {RESULT?.data?.email}
                        </p>
                      </div>

                      {/* Menu Items */}
                      <div className="space-y-1 py-2">
                        {/* <button
                          onClick={() => {
                            navigate("/profile");
                            setIsProfileOpen(false);
                          }}
                          className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 hover:text-orange-600 transition-all duration-300 group"
                        >
                          <FaUser className="mr-3 text-orange-500" />
                          My Profile
                          <FaArrowRight className="ml-auto text-gray-400 group-hover:text-orange-500 transition-colors duration-300" />
                        </button> */}

                        <button
                          onClick={() => {
                            navigate("/orders");
                            setIsProfileOpen(false);
                          }}
                          className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 hover:text-orange-600 transition-all duration-300 group"
                        >
                          <FaBox className="mr-3 text-orange-500" />
                          My Orders
                          <FaArrowRight className="ml-auto text-gray-400 group-hover:text-orange-500 transition-colors duration-300" />
                        </button>

                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 hover:text-orange-600 transition-all duration-300 group border-t border-gray-100 mt-2 pt-2"
                        >
                          <FaSignOutAlt className="mr-3 text-orange-500" />
                          Logout
                          <FaArrowRight className="ml-auto text-gray-400 group-hover:text-orange-500 transition-colors duration-300" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button
                  className="flex items-center text-gray-700 hover:text-orange-600 border border-orange-500 rounded-2xl px-6 py-3 hover:bg-orange-500 hover:text-white transition-all duration-300 transform hover:scale-105 font-semibold group"
                  onClick={() => navigate("/signin")}
                >
                  <FaUser className="mr-2 group-hover:scale-110 transition-transform duration-300" />
                  Login
                </button>
                <button
                  className="flex items-center bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-2xl px-6 py-3 hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold group"
                  onClick={() => navigate("/customer/signup")}
                >
                  <FaUserPlus className="mr-2 group-hover:scale-110 transition-transform duration-300" />
                  Register
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Mobile Search Bar */}
        <div className="container mx-auto mt-4 md:hidden">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
            />
          </div>
        </div>
      </header>

      {/* Main Content Area with Outlet */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-b from-gray-900 to-black text-white pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Company Info */}
            <div>
              <div className="text-2xl font-bold text-white mb-6 flex items-center">
                <span className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white p-2 rounded-xl mr-3 shadow-lg">
                  SKP
                </span>
                Mart
              </div>
              <p className="text-gray-400 mb-6 leading-relaxed text-sm">
                Your trusted destination for quality products at unbeatable prices. 
                Experience seamless shopping with fast delivery and excellent customer service.
              </p>
              <div className="flex space-x-4">
                {[
                  { icon: FaFacebook, color: "hover:text-blue-500" },
                  { icon: FaTwitter, color: "hover:text-blue-400" },
                  { icon: FaInstagram, color: "hover:text-pink-500" },
                ].map(({ icon: Icon, color }, index) => (
                  <a
                    key={index}
                    href="#"
                    className={`text-gray-400 ${color} transition-all duration-300 transform hover:scale-110 bg-gray-800 p-3 rounded-xl`}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">
                Quick Links
              </h3>
              <ul className="space-y-4">
                {[
                  { icon: FaHome, label: "Home", path: "/" },
                  { icon: FaInfoCircle, label: "About Us", path: "/about" },
                  { icon: FaPhone, label: "Contact", path: "/contact" },
                  { icon: FaBox, label: "Products", path: "/products" },
                ].map(({ icon: Icon, label, path }) => (
                  <li key={label}>
                    <a
                      href={path}
                      className="text-gray-400 hover:text-orange-500 flex items-center transition-all duration-300 group"
                    >
                      <Icon className="mr-3 text-orange-500 group-hover:scale-110 transition-transform duration-300" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <h3 className="text-lg font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">
                Customer Service
              </h3>
              <ul className="space-y-4">
                {[
                  { icon: FaTruck, label: "Track Order" },
                  { icon: FaBox, label: "Returns & Refunds" },
                  { icon: FaShieldAlt, label: "Privacy Policy" },
                  { icon: FaInfoCircle, label: "Size Guide" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label}>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-orange-500 flex items-center transition-all duration-300 group"
                    >
                      <Icon className="mr-3 text-orange-500 group-hover:scale-110 transition-transform duration-300" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Shop Registration Section */}
            <div>
              <h3 className="text-lg font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">
                For Shop Owners
              </h3>
              <p className="text-gray-400 mb-6 text-sm leading-relaxed">
                Join our platform to reach thousands of customers and grow your business with our powerful e-commerce tools.
              </p>
              <div className="space-y-4">
                <button
                  onClick={() => navigate("/seller/signup")}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white py-4 px-6 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold group"
                >
                  <FaStore className="mr-3 group-hover:scale-110 transition-transform duration-300" />
                  Register Your Shop
                </button>
                <button
                  onClick={() => navigate("/signin")}
                  className="w-full border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white py-4 px-6 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 font-semibold group"
                >
                  <FaSignInAlt className="mr-3 group-hover:scale-110 transition-transform duration-300" />
                  Shop Login
                </button>
              </div>
            </div>
          </div>

          {/* Newsletter Subscription */}
          <div className="border-t border-gray-800 pt-12 mb-8">
            <div className="flex flex-col lg:flex-row justify-between items-center bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-2xl p-8">
              <div className="mb-6 lg:mb-0 lg:mr-8 text-center lg:text-left">
                <h3 className="text-2xl font-bold text-white mb-3">
                  Stay Updated
                </h3>
                <p className="text-gray-400 text-lg">
                  Get exclusive deals and product updates delivered to your inbox
                </p>
              </div>
              <div className="flex flex-col sm:flex-row w-full lg:w-auto space-y-4 sm:space-y-0 sm:space-x-4">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="px-6 py-4 bg-gray-800 border border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-white placeholder-gray-400 flex-grow min-w-80"
                />
                <button className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg whitespace-nowrap">
                  Subscribe Now
                </button>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} SKP Mart. All rights reserved. |
              <a
                href="/privacy"
                className="text-gray-400 hover:text-orange-500 ml-2 transition-colors duration-300"
              >
                Privacy Policy
              </a>{" "}
              |
              <a
                href="/terms"
                className="text-gray-400 hover:text-orange-500 ml-2 transition-colors duration-300"
              >
                Terms of Service
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Home;

const CartIcon = () => {
  const navigate = useNavigate();

  const { data: RESULT, isLoading: RESULT_LOADING } = useQuery({
    queryKey: ["customer", "cart"],
    queryFn: async () => {
      const response = await axiosInstance.get("/cart/secure/");
      return response.data;
    },
  });

  const CART_LIST = RESULT?.data || [];

  return (
    <button
      className="flex items-center text-gray-700 hover:text-orange-600 relative group transition-colors duration-300"
      onClick={() => navigate("/cart")}
      title="Cart"
    >
      <div className="relative p-2 bg-gray-100 rounded-2xl group-hover:bg-orange-50 transition-colors duration-300">
        <FaShoppingCart className="text-xl group-hover:scale-110 transition-transform duration-300" />
        <span className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold shadow-lg">
          {CART_LIST?.length || 0}
        </span>
      </div>
      <span className="hidden lg:block ml-2 font-medium text-gray-700 group-hover:text-orange-600">
        Cart
      </span>
    </button>
  );
};