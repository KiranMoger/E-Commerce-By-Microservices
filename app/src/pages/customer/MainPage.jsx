import { useQuery } from '@tanstack/react-query';
import React, { useState, useEffect, useRef } from 'react';
import { FaShoppingBag, FaTshirt, FaMobile, FaLaptop, FaHome, FaCar, FaBook, FaGamepad, FaGem, FaUtensils, FaBox, FaChevronLeft, FaChevronRight, FaArrowRight } from 'react-icons/fa';
import { axiosInstanceNoToken } from '../../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';

const MainPage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const { data: RESULT, isLoading, error } = useQuery({
    queryKey: ["customer", "banners"],
    queryFn: async () => {
      const response = await axiosInstanceNoToken.get("/banner/public")
      return response.data
    }
  })

  const banners = RESULT?.data || [];

  // Auto-rotate carousel
  useEffect(() => {
    if (banners.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [banners.length]);

  const handleBannerClick = (link) => {
    console.log("Navigating to:", link);
    window.open(link, "_blank")
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Banner Carousel */}
      {banners.length > 0 && (
        <div className="relative h-80 md:h-[600px] rounded-2xl overflow-hidden shadow-2xl mb-12 mx-4 md:mx-8 mt-6">
          {banners.map((banner, index) => (
            <div 
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img 
                src={banner.imageUrl} 
                alt={banner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent flex flex-col justify-center items-start p-8 md:p-16 text-white">
                <div className="max-w-2xl">
                  <span className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-sm font-semibold px-4 py-2 rounded-full mb-4 inline-block">
                    Featured
                  </span>
                  <h2 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
                    {banner.title}
                  </h2>
                  <p className="text-xl md:text-2xl mb-8 text-gray-200 leading-relaxed">
                    {banner.subTitle}
                  </p>
                  <button 
                    className="group bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                    onClick={() => handleBannerClick(banner.openLink)}
                  >
                    <span>{banner.buttonName}</span>
                    <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {/* Carousel Indicators */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-3">
            {banners.map((_, index) => (
              <button
                key={index}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide 
                    ? 'bg-gradient-to-r from-orange-500 to-yellow-500 scale-125' 
                    : 'bg-white/80 hover:bg-white'
                }`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
          
          {/* Navigation Arrows */}
          <button 
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-300 group"
            onClick={() => setCurrentSlide((currentSlide - 1 + banners.length) % banners.length)}
          >
            <FaChevronLeft className="w-6 h-6 text-white group-hover:text-orange-500" />
          </button>
          <button 
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-300 group"
            onClick={() => setCurrentSlide((currentSlide + 1) % banners.length)}
          >
            <FaChevronRight className="w-6 h-6 text-white group-hover:text-orange-500" />
          </button>
        </div>
      )}

      {/* Categories Section */}
      <Categories />

      {/* Promotional Banner */}
      <div className="mx-4 md:mx-8 mb-16">
        <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-yellow-500 rounded-2xl p-8 md:p-12 shadow-2xl overflow-hidden relative">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full"></div>
          <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-white/10 rounded-full"></div>
          
          <div className="flex flex-col md:flex-row items-center justify-between relative z-10">
            <div className="mb-6 md:mb-0 md:mr-8 text-center md:text-left">
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Weekend Special Offer!
              </h3>
              <p className="text-xl text-white/90 mb-2">
                Get up to 50% off on selected items
              </p>
              <p className="text-white/80">
                Limited time offer. Don't miss out on these amazing deals!
              </p>
            </div>
            <button className="group bg-white text-orange-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2">
              <span>Shop Now</span>
              <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <div className="mx-4 md:mx-8 mb-16">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
            <p className="text-gray-600">Handpicked items just for you</p>
          </div>
          <button className="group text-orange-600 hover:text-orange-700 font-semibold flex items-center space-x-2 transition-all duration-300">
            <span>View All</span>
            <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(item => (
            <div key={item} className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group border border-gray-100">
              <div className="h-48 bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute top-4 left-4">
                  <span className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    -{item * 10}%
                  </span>
                </div>
                <FaShoppingBag size={48} className="text-orange-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-2 text-lg">Premium Product {item}</h3>
                <p className="text-gray-600 text-sm mb-4">High-quality item with amazing features</p>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-600 font-bold text-xl">${[29.99, 49.99, 19.99, 89.99][item-1]}</span>
                    <span className="text-gray-400 text-sm line-through">${(Number([29.99, 49.99, 19.99, 89.99][item-1]) * 1.5).toFixed(2)}</span>
                  </div>
                  <button className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="mx-4 md:mx-8 mb-16">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-orange-500/20 rounded-full"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-yellow-500/20 rounded-full"></div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Stay Updated
            </h2>
            <p className="text-gray-300 text-lg mb-8">
              Subscribe to our newsletter and be the first to know about exclusive deals and new arrivals
            </p>
            <div className="flex flex-col sm:flex-row max-w-md mx-auto space-y-4 sm:space-y-0 sm:space-x-4">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-grow px-6 py-4 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 placeholder-gray-500"
              />
              <button className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg">
                Subscribe
              </button>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              No spam ever. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPage;

const Categories = () => {
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const carouselRef = useRef(null);
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ["customer", "categories"],
    queryFn: async () => {
      const response = await axiosInstanceNoToken.get("/category/public/all", {
        params: {
          page: 0,
          limit: 1000,
        },
      });
      return response.data;
    },
  });

  const categories = data?.data?.content || [];

  const handleScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-4 md:mx-8 mb-16 relative">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Shop by Category</h2>
          <p className="text-gray-600 text-lg">Discover our wide range of products</p>
        </div>
        <div className="flex space-x-6 overflow-hidden justify-center">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="flex-shrink-0 w-32 bg-white rounded-2xl shadow-sm p-4 flex flex-col items-center animate-pulse">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-20 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-4 md:mx-8 mb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Shop by Category</h2>
          <p className="text-gray-600 text-lg">Discover our wide range of products</p>
        </div>
        <div className="text-center py-12 text-gray-500 bg-white rounded-2xl shadow-lg">
          <FaBox className="text-5xl mx-auto mb-4 text-gray-400" />
          <p className="text-lg">Failed to load categories. Please try again later.</p>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="mx-4 md:mx-8 mb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Shop by Category</h2>
          <p className="text-gray-600 text-lg">Discover our wide range of products</p>
        </div>
        <div className="text-center py-12 text-gray-500 bg-white rounded-2xl shadow-lg">
          <FaBox className="text-5xl mx-auto mb-4 text-gray-400" />
          <p className="text-lg">No categories available at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-4 md:mx-8 mb-16 relative">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Shop by Category</h2>
        <p className="text-gray-600 text-lg">Discover our wide range of products</p>
      </div>
      
      <div className="relative">
        {/* Left Navigation Arrow */}
        {showLeftArrow && (
          <button
            onClick={scrollLeft}
            className="absolute -left-5 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-2xl border border-gray-200 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 hover:text-orange-600 transition-all duration-300 hidden md:flex items-center justify-center group"
            style={{ width: '50px', height: '50px' }}
          >
            <FaChevronLeft className="group-hover:scale-110 transition-transform duration-300" />
          </button>
        )}

        {/* Right Navigation Arrow */}
        {showRightArrow && (
          <button
            onClick={scrollRight}
            className="absolute -right-5 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-2xl border border-gray-200 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 hover:text-orange-600 transition-all duration-300 hidden md:flex items-center justify-center group"
            style={{ width: '50px', height: '50px' }}
          >
            <FaChevronRight className="group-hover:scale-110 transition-transform duration-300" />
          </button>
        )}

        {/* Categories Carousel */}
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="flex space-x-6 overflow-x-auto scrollbar-hide py-4 px-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {categories.map((category) => (
            <div
              key={category.categoryId || category.id}
              className="flex-shrink-0 w-44 bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:border-orange-200 transition-all duration-300 p-6 flex flex-col items-center cursor-pointer group"
              onClick={() => {
                navigate(`/products?categories=${category.categoryId}`)
              }}
            >
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center mb-4 group-hover:from-orange-100 group-hover:to-yellow-100 transition-all duration-300 overflow-hidden shadow-inner">
                {category.imgUrl ? (
                  <img
                    src={category.imgUrl}
                    alt={category.name}
                    className="w-16 h-16 object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-br from-orange-200 to-yellow-200 rounded-full">
                    <FaBox className="text-orange-600 text-xl" />
                  </div>
                )}
                {category.imgUrl && (
                  <div className="hidden items-center justify-center bg-gradient-to-br from-orange-200 to-yellow-200 rounded-full w-16 h-16">
                    <FaBox className="text-orange-600 text-xl" />
                  </div>
                )}
              </div>
              
              <h3 className="text-base font-semibold text-gray-800 text-center group-hover:text-orange-600 transition-colors duration-300 line-clamp-2 mb-1">
                {category.name}
              </h3>
              <p className="text-xs text-gray-500 text-center group-hover:text-orange-500 transition-colors duration-300">
                Explore products
              </p>
            </div>
          ))}
        </div>

        {/* Mobile Navigation Dots */}
        <div className="flex justify-center space-x-2 mt-6 md:hidden">
          {categories.slice(0, Math.min(5, categories.length)).map((_, index) => (
            <div
              key={index}
              className="w-2 h-2 rounded-full bg-gray-300"
            ></div>
          ))}
        </div>
      </div>

      {/* Custom scrollbar hide */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};