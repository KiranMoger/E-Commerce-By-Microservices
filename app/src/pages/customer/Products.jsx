import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import React, { useState, useCallback, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  axiosInstance,
  axiosInstanceNoToken,
  getErrorMessage,
} from "../../utils/axiosInstance";
import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaFilter,
  FaChevronDown,
  FaSearch,
  FaTimes,
  FaShoppingCart,
  FaEye,
  FaHeart,
  FaArrowRight,
  FaTag,
} from "react-icons/fa";
import { debounce } from "lodash";
import toast from "react-hot-toast";

const PAGE_LIMIT = 12;

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const CART_LIST = queryClient.getQueryData(["customer", "cart"])?.data || [];

  // Initialize filters from URL parameters or defaults
  const initialFilters = {
    search: searchParams.get("search") || "",
    categoryIds: searchParams.get("categories")
      ? searchParams.get("categories").split(",").map(String)
      : [],
    minPrice: Number(searchParams.get("minPrice")) || 0,
    maxPrice: Number(searchParams.get("maxPrice")) || 10000,
    sortBy: searchParams.get("sortBy") || "newest",
  };

  const [filters, setFilters] = useState(initialFilters);
  const [priceRange, setPriceRange] = useState([
    filters.minPrice,
    filters.maxPrice,
  ]);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState(null);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (filters.search) params.set("search", filters.search);
    if (filters.categoryIds.length > 0)
      params.set("categories", filters.categoryIds.join(","));
    if (filters.minPrice > 0)
      params.set("minPrice", filters.minPrice.toString());
    if (filters.maxPrice < 10000)
      params.set("maxPrice", filters.maxPrice.toString());
    if (filters.sortBy !== "newest") params.set("sortBy", filters.sortBy);

    setSearchParams(params);
  }, [filters, setSearchParams]);

  // Add to Cart Mutation
  const addToCartMutation = useMutation({
    mutationFn: async (productId) => {
      const formData = new FormData();
      formData.append("productId", productId);
      const response = await axiosInstance.post("/cart/secure/", formData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["customer", "cart"]);
      queryClient.invalidateQueries(["customer", "product"]);
      toast.success("Item Added to Cart Successfully");
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  const handleAddToCart = (e, productId) => {
    e.stopPropagation(); // Prevent navigation to product page
    addToCartMutation.mutate(productId);
  };

  const handleProductClick = (productId) => {
    navigate(`/product?id=${productId}`);
  };

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await axiosInstanceNoToken.get("/category/public/all", {
        params: { page: 0, limit: 1000 },
      });
      return response.data;
    },
  });

  const categories = categoriesData?.data?.content || [];

  // Fetch products with infinite scroll
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["customer", "product", filters],
      queryFn: async ({ pageParam = 0 }) => {
        const params = {
          page: pageParam,
          limit: PAGE_LIMIT,
          q: filters.search || undefined,
          categoryIds:
            filters.categoryIds.length > 0
              ? filters.categoryIds.join(",")
              : undefined,
          minCost: filters.minPrice > 0 ? filters.minPrice : undefined,
          maxCost: filters.maxPrice < 10000 ? filters.maxPrice : undefined,
          sortBy: filters.sortBy !== "newest" ? filters.sortBy : undefined,
        };

        const response = await axiosInstance.get("/product/public/all", {
          params,
        });
        return {
          prevPage: pageParam,
          ...response.data,
        };
      },
      getNextPageParam: (lastPage) => {
        const prevPage = lastPage?.prevPage;
        const { data: pageData } = lastPage;
        if (pageData?.last) {
          return undefined;
        }
        return prevPage + 1;
      },
    });

  const PRODUCT_LIST = data?.pages
    ?.flatMap((page) => page?.data?.content || [])
    .map((product) => ({
      ...product,
      isSaved:
        CART_LIST?.some(
          (cartItem) => cartItem.productId === product.productId
        ) || false,
    }));

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((value) => {
      setFilters((prev) => ({ ...prev, search: value }));
    }, 500),
    []
  );

  const handleSearchChange = (e) => {
    debouncedSearch(e.target.value);
  };

  const handleCategoryToggle = (categoryId) => {
    setFilters((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  const applyPriceFilter = () => {
    setFilters((prev) => ({
      ...prev,
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
    }));
  };

  const handleSortSelect = (sortBy) => {
    setFilters((prev) => ({ ...prev, sortBy }));
    setSortDropdownOpen(false);
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: "",
      categoryIds: [],
      minPrice: 0,
      maxPrice: 10000,
      sortBy: "newest",
    };

    setFilters(clearedFilters);
    setPriceRange([0, 10000]);

    // Clear URL parameters
    setSearchParams({});
  };

  // Render star rating
  const renderRating = (rating) => {
    if (rating === undefined || rating === null) return null;
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="text-yellow-500" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half" className="text-yellow-500" />);
    }

    const remainingStars = 5 - stars.length;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<FaRegStar key={`empty-${i}`} className="text-gray-300" />);
    }

    return (
      <div className="flex items-center space-x-1">
        {stars}
        <span className="text-sm text-gray-600 ml-1">
          ({rating?.toFixed(1) || 0})
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Discover Our Products
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find exactly what you're looking for with our curated collection of premium items
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-4 border border-gray-100">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <FaFilter className="mr-2 text-orange-500" />
                  Filters
                </h2>
                <button
                  onClick={clearFilters}
                  className="text-orange-600 hover:text-orange-700 flex items-center text-sm font-semibold transition-colors duration-300"
                >
                  <FaTimes className="mr-1" />
                  Clear All
                </button>
              </div>

              {/* Search Input */}
              <div className="mb-6">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    defaultValue={filters.search}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 transition-all duration-300"
                    onChange={handleSearchChange}
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 mb-4 text-lg">Categories</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {categories.map((category) => (
                    <label
                      key={category.categoryId}
                      className="flex items-center group cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={filters.categoryIds.includes(
                          category.categoryId
                        )}
                        onChange={() => handleCategoryToggle(category.categoryId)}
                        className="rounded-lg text-orange-500 focus:ring-orange-500 border-gray-300 h-5 w-5 transition-all duration-300"
                      />
                      <span className="ml-3 text-gray-700 group-hover:text-orange-600 transition-colors duration-300">
                        {category.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-2">
                <h3 className="font-bold text-gray-900 mb-4 text-lg">Price Range</h3>
                <div className="space-y-6">
                  <div className="relative h-5 mt-6 mb-8">
                    <div className="absolute h-2 bg-gray-200 rounded-full w-full top-2"></div>
                    <div
                      className="absolute h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full top-2"
                      style={{
                        left: `${(priceRange[0] / 10000) * 100}%`,
                        width: `${
                          ((priceRange[1] - priceRange[0]) / 10000) * 100
                        }%`,
                      }}
                    ></div>
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([parseInt(e.target.value), priceRange[1]])
                      }
                      className="absolute w-full appearance-none h-2 bg-transparent pointer-events-none top-1"
                    />
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], parseInt(e.target.value)])
                      }
                      className="absolute w-full appearance-none h-2 bg-transparent pointer-events-none top-1"
                    />
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 font-medium">
                    <span>${priceRange[0]}</span>
                    <span>${priceRange[1]}</span>
                  </div>
                  <button
                    onClick={applyPriceFilter}
                    className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold"
                  >
                    Apply Price Filter
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Products Section */}
          <div className="lg:w-3/4">
            {/* Sort Dropdown */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 flex flex-col sm:flex-row justify-between items-center border border-gray-100">
              <p className="text-gray-700 mb-4 sm:mb-0 font-medium">
                <span className="text-orange-600 font-bold">
                  {data?.pages?.length > 0 ? data.pages[0]?.data?.totalElements : 0}
                </span>{" "}
                products found
              </p>
              <div className="relative">
                <button
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                  className="flex items-center justify-between gap-3 px-4 py-3 border border-gray-300 rounded-xl w-48 bg-white hover:border-orange-500 transition-colors duration-300 shadow-sm"
                >
                  <span className="font-medium">
                    {filters.sortBy === "newest" && "Newest First"}
                    {filters.sortBy === "price_high_low" && "Price: High to Low"}
                    {filters.sortBy === "price_low_high" && "Price: Low to High"}
                    {filters.sortBy === "rating_high_low" &&
                      "Rating: High to Low"}
                    {filters.sortBy === "rating_low_high" &&
                      "Rating: Low to High"}
                  </span>
                  <FaChevronDown
                    className={`transition-transform duration-300 ${
                      sortDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {sortDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl z-10 w-48 overflow-hidden">
                    {[
                      { value: "newest", label: "Newest First" },
                      { value: "price_high_low", label: "Price: High to Low" },
                      { value: "price_low_high", label: "Price: Low to High" },
                      { value: "rating_high_low", label: "Rating: High to Low" },
                      { value: "rating_low_high", label: "Rating: Low to High" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleSortSelect(option.value)}
                        className={`w-full text-left px-4 py-3 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 transition-all duration-300 ${
                          filters.sortBy === option.value
                            ? "bg-gradient-to-r from-orange-50 to-yellow-50 text-orange-600 font-semibold"
                            : "text-gray-700"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(8)].map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse border border-gray-100"
                  >
                    <div className="h-60 bg-gradient-to-br from-gray-200 to-gray-300"></div>
                    <div className="p-6">
                      <div className="h-4 bg-gray-200 rounded mb-3"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : PRODUCT_LIST?.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-xl border border-gray-100">
                <div className="text-6xl mb-6">🛍️</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  No products found
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Try adjusting your filters or search terms to find what you're looking for
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-6 py-3 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PRODUCT_LIST?.map((product) => (
                    <div
                      key={product.productId}
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer border border-gray-100 group"
                      onClick={() => handleProductClick(product.productId)}
                      onMouseEnter={() => setHoveredProduct(product.productId)}
                      onMouseLeave={() => setHoveredProduct(null)}
                    >
                      <div className="relative h-60 overflow-hidden bg-gradient-to-br from-orange-50 to-yellow-50">
                        <img
                          src={product.mainImgUrl}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/300x300?text=Image+Not+Found";
                          }}
                        />
                        {product.status === "OUT_OF_STOCK" && (
                          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                            Out of Stock
                          </div>
                        )}
                        <div
                          className={`absolute inset-0 bg-black/30 flex items-center justify-center space-x-4 transition-opacity duration-300 ${
                            hoveredProduct === product.productId
                              ? "opacity-100"
                              : "opacity-0"
                          }`}
                        >
                          <button
                            className="bg-white p-3 rounded-full shadow-2xl hover:bg-orange-500 hover:text-white transition-all duration-300 transform hover:scale-110"
                            onClick={(e) => handleAddToCart(e, product.productId)}
                            disabled={
                              product.status === "OUT_OF_STOCK" ||
                              addToCartMutation.isLoading
                            }
                          >
                            <FaShoppingCart className="w-4 h-4" />
                          </button>

                          <button className="bg-white p-3 rounded-full shadow-2xl hover:bg-orange-500 hover:text-white transition-all duration-300 transform hover:scale-110">
                            <FaEye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="p-6">
                        <h3 className="font-bold text-gray-900 mb-3 text-lg line-clamp-1 group-hover:text-orange-600 transition-colors duration-300">
                          {product.name}
                        </h3>

                        <p className="text-gray-600 mb-4 line-clamp-2 h-12 text-sm leading-relaxed">
                          {product.description || "No description available"}
                        </p>

                        <div className="flex items-center justify-between mb-4">
                          {renderRating(product.rating)}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-2xl font-bold text-orange-600">
                              ${product.cost}
                            </span>
                            {product.originalCost > product.cost && (
                              <span className="text-sm text-gray-500 line-through">
                                ${product.originalCost}
                              </span>
                            )}
                          </div>
                          {product.isSaved ? (
                            <button
                              className="flex items-center bg-orange-100 text-orange-600 px-4 py-3 rounded-xl cursor-not-allowed font-semibold transition-all duration-300"
                              disabled={true}
                            >
                              <FaShoppingCart className="mr-2" />
                              Added
                            </button>
                          ) : (
                            <button
                              className="flex items-center bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-4 py-3 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                              onClick={(e) =>
                                handleAddToCart(e, product.productId)
                              }
                              disabled={
                                product.status === "OUT_OF_STOCK" ||
                                addToCartMutation.isPending
                              }
                            >
                              <FaShoppingCart className="mr-2" />
                              Add to Cart
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Load More Button */}
                {hasNextPage && (
                  <div className="text-center mt-12">
                    <button
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-8 py-4 rounded-xl hover:from-orange-600 hover:to-yellow-600 disabled:from-orange-300 disabled:to-yellow-300 transition-all duration-300 transform hover:scale-105 shadow-xl font-bold text-lg"
                    >
                      {isFetchingNextPage ? (
                        <div className="flex items-center">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                          Loading...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          Load More Products
                          <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Custom slider styles */}
        <style jsx>{`
          input[type="range"] {
            -webkit-appearance: none;
            appearance: none;
            height: 5px;
            width: 100%;
            position: absolute;
            background-color: transparent;
            pointer-events: none;
          }

          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: linear-gradient(135deg, #f97316, #eab308);
            cursor: pointer;
            pointer-events: all;
            position: relative;
            z-index: 10;
            box-shadow: 0 4px 8px rgba(249, 115, 22, 0.3);
            border: 2px solid white;
          }

          input[type="range"]::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: linear-gradient(135deg, #f97316, #eab308);
            cursor: pointer;
            pointer-events: all;
            position: relative;
            z-index: 10;
            box-shadow: 0 4px 8px rgba(249, 115, 22, 0.3);
            border: 2px solid white;
          }
        `}</style>
      </div>
    </div>
  );
};

export default Products;