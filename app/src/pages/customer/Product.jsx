import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { axiosInstance, getErrorMessage } from "../../utils/axiosInstance";
import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaShoppingCart,
  FaArrowLeft,
  FaSearchPlus,
  FaChevronLeft,
  FaChevronRight,
  FaSpinner,
  FaUser,
  FaCalendarAlt,
  FaChevronDown,
  FaChevronUp,
  FaHeart,
  FaShare,
  FaTruck,
  FaShieldAlt,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";

// Review Component
const ReviewItem = ({ review }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 200;

  const renderRating = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="text-yellow-400 text-sm" />);
      } else {
        stars.push(<FaRegStar key={i} className="text-gray-300 text-sm" />);
      }
    }
    return <div className="flex space-x-1">{stars}</div>;
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const shouldTruncate = review.reviewDescription?.length > maxLength;
  const displayText = isExpanded 
    ? review.reviewDescription 
    : review.reviewDescription?.substring(0, maxLength) + (shouldTruncate ? '...' : '');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300">
      {/* Review Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            {review.user?.profilePicture ? (
              <img 
                src={review.user.profilePicture} 
                alt={review.user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white"
              />
            ) : (
              <FaUser className="text-gray-400 text-lg" />
            )}
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 text-base">{review.user?.name || "Anonymous User"}</h4>
            <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
              <FaCalendarAlt className="text-gray-400" />
              <span>{formatDate(review.createAt)}</span>
            </div>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="flex items-center space-x-1 mb-2">
            {renderRating(review.rating)}
          </div>
          <span className="text-xs font-medium bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
            {review.rating}.0/5.0
          </span>
        </div>
      </div>

      {/* Review Content */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed whitespace-pre-line text-sm">
          {displayText}
        </p>
        {shouldTruncate && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium mt-3 flex items-center transition-colors duration-300"
          >
            {isExpanded ? (
              <>
                <FaChevronUp className="mr-1 text-xs" />
                Read Less
              </>
            ) : (
              <>
                <FaChevronDown className="mr-1 text-xs" />
                Read More
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

// Reviews Section Component
const ReviewsSection = ({ productId }) => {
  const PAGE_LIMIT = 5;
  const [totalReviews,setTotalReviews] = useState(0);
  
  const { 
    data, 
    isLoading, 
    isError, 
    error,
    hasNextPage, 
    fetchNextPage, 
    isFetchingNextPage 
  } = useInfiniteQuery({
    queryKey: ["customer", productId, "reviews"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await axiosInstance.get(
        `/review/public/product/${productId}`,
        {
          params: {
            page: pageParam,
            limit: PAGE_LIMIT
          }
        }
      );
      setTotalReviews(response?.data?.data?.totalElements);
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
    enabled: !!productId,
  });

  const allReviews = data?.pages?.flatMap(page => page?.data?.content || []) || [];

  const renderRatingStats = () => {
    if (!totalReviews) return null;

    const averageRating = allReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    const ratingCounts = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
    
    allReviews.forEach(review => {
      ratingCounts[review.rating]++;
    });

    return (
      <div className="bg-gray-50 rounded-xl p-6 mb-6 border border-gray-200">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="text-4xl font-bold text-gray-900 mb-2">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex justify-center md:justify-start space-x-1 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <FaStar 
                  key={star} 
                  className={`text-lg ${star <= Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                />
              ))}
            </div>
            <p className="text-gray-600 text-sm">
              Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}
            </p>
          </div>
          
          <div className="space-y-2 min-w-[200px]">
            {[5, 4, 3, 2, 1].map(rating => {
              const percentage = (ratingCounts[rating] / totalReviews) * 100;
              return (
                <div key={rating} className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600 w-4">{rating}</span>
                  <FaStar className="text-yellow-400 text-sm" />
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8 text-right">
                    {ratingCounts[rating]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-600 mb-4">Error loading reviews</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
      
      {allReviews.length > 0 ? (
        <>
          {renderRatingStats()}
          
          <div className="grid gap-4">
            {allReviews.map((review) => (
              <ReviewItem key={review.reviewId} review={review} />
            ))}
          </div>

          {hasNextPage && (
            <div className="text-center mt-8">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 flex items-center justify-center mx-auto font-medium"
              >
                {isFetchingNextPage ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  'Load More Reviews'
                )}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-gray-400 text-4xl mb-4 flex justify-center">
            <FaStar />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Reviews Yet</h3>
          <p className="text-gray-500">Be the first to review this product!</p>
        </div>
      )}
    </section>
  );
};

// Similar Products Component
const SimilarProducts = ({ hashTags, productId }) => {
  const PAGE_LIMIT = 8;
  const carouselRef = useRef(null);
  const navigate = useNavigate();
  const [hoveredProduct, setHoveredProduct] = useState(null);

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["customer", "similarproduct", hashTags],
      queryFn: async ({ pageParam = 0 }) => {
        const params = {
          page: pageParam,
          limit: PAGE_LIMIT,
          tags: hashTags,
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
    ?.reduce((result, page) => {
      return [...result, ...page?.data?.content];
    }, [])
    ?.filter((product) => product.productId !== productId);

  // Carousel scroll functions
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

  const handleProductClick = (productId) => {
    navigate(`/product?id=${productId}`);
  };

  if (isLoading) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-4 animate-pulse">
              <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!PRODUCT_LIST || PRODUCT_LIST.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Similar Products</h2>
        <div className="flex space-x-2">
          <button
            onClick={scrollLeft}
            className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FaChevronLeft className="text-sm" />
          </button>
          <button
            onClick={scrollRight}
            className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FaChevronRight className="text-sm" />
          </button>
        </div>
      </div>

      <div
        ref={carouselRef}
        className="flex space-x-4 overflow-x-auto scrollbar-hide pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {PRODUCT_LIST.map((product) => (
          <div
            key={product.productId}
            className="flex-shrink-0 w-64 bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer border border-gray-200"
            onClick={() => handleProductClick(product.productId)}
            onMouseEnter={() => setHoveredProduct(product.productId)}
            onMouseLeave={() => setHoveredProduct(null)}
          >
            <div className="h-40 bg-gray-100 overflow-hidden">
              <img
                src={product.mainImgUrl}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  hoveredProduct === product.productId ? 'scale-105' : 'scale-100'
                }`}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/300x200?text=Image+Not+Found";
                }}
              />
            </div>
            <div className="p-4">
              <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 text-sm">{product.name}</h3>
              <div className="flex items-center justify-between mb-3">
                <span className="text-lg font-bold text-orange-600">${product.cost}</span>
                <div className="flex items-center space-x-1">
                  <FaStar className="text-yellow-400 text-sm" />
                  <span className="text-xs text-gray-600">({product.rating?.toFixed(1) || 0})</span>
                </div>
              </div>
              <button className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium">
                View Product
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const Product = () => {
  const [searchParam] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState("description");
  const [isMagnifierActive, setIsMagnifierActive] = useState(false);
  const [magnifierPosition, setMagnifierPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);
  const magnifierRef = useRef(null);
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: async (productId) => {
      const formData = new FormData();
      formData.append("productId", productId);
      const response = await axiosInstance.post("/cart/secure/", formData);
      return response.data;
    },
    onSuccess: async() => {
       await Promise.all([
        queryClient.invalidateQueries({queryKey:["customer", "cart"]}),
      queryClient.invalidateQueries({queryKey:["customer", "product"]}),
      queryClient.invalidateQueries({queryKey:["customer", "product", PRODUCT_ID]})
    ])
      
      toast.success("Item Added to Cart Successfully");
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  const CART_LIST = queryClient.getQueryData(["customer", "cart"])?.data || [];

  const PRODUCT_ID = searchParam.get("id");

  const {
    data: RESULT,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["customer", "product", PRODUCT_ID],
    queryFn: async () => {
      const response = await axiosInstance.get(`/product/public/${PRODUCT_ID}`);
      return response.data;
    },
  });

  // Scroll to top whenever the route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, PRODUCT_ID]);

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;

    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = ((e.pageX - left) / width) * 100;
    const y = ((e.pageY - top) / height) * 100;

    setMagnifierPosition({ 
      x: e.pageX - left, 
      y: e.pageY - top,
      xPercent: x,
      yPercent: y
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">
            Error loading product details
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center mx-auto"
          >
            <FaArrowLeft className="mr-2" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const product = RESULT?.data || {};
  const allImages = [product.mainImgUrl, ...(product.otherImgs || [])];
  const currentImage = selectedImage || product.mainImgUrl;

  const isSaved =
    CART_LIST?.some((cartItem) => cartItem.productId === PRODUCT_ID) || false;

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
        <span className="text-sm text-gray-600">
          ({rating?.toFixed(1) || 0})
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Navigation */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-orange-600 hover:text-orange-700 mb-6 transition-colors text-sm font-medium"
        >
          <FaArrowLeft className="mr-2" />
          Back to Products
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image with Magnifier */}
            <div
              className="bg-white rounded-lg shadow-sm overflow-hidden relative cursor-crosshair border border-gray-200"
              onMouseEnter={() => setIsMagnifierActive(true)}
              onMouseLeave={() => setIsMagnifierActive(false)}
              onMouseMove={handleMouseMove}
              ref={imageRef}
            >
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-64 sm:h-80 object-contain p-4"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/500x400?text=Image+Not+Found";
                }}
              />

              {/* Magnifying Glass */}
              {isMagnifierActive && (
                <div
                  ref={magnifierRef}
                  className="absolute border-2 border-white bg-white bg-no-repeat shadow-lg rounded-lg pointer-events-none hidden lg:block"
                  style={{
                    width: "150px",
                    height: "150px",
                    left: `${magnifierPosition.x - 75}px`,
                    top: `${magnifierPosition.y - 75}px`,
                    backgroundImage: `url(${currentImage})`,
                    backgroundSize: `${imageRef.current?.offsetWidth * 2}px ${imageRef.current?.offsetHeight * 2}px`,
                    backgroundPosition: `${magnifierPosition.xPercent * 2 - 50}% ${magnifierPosition.yPercent * 2 - 50}%`,
                    zIndex: 10,
                    display: 'block',
                  }}
                />
              )}

              {/* Magnifier Hint */}
              {!isMagnifierActive && (
                <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-xs flex items-center">
                  <FaSearchPlus className="mr-1" />
                  Hover to zoom
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {allImages.length > 1 && (
              <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {allImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(img)}
                      className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                        currentImage === img
                          ? "border-orange-500 ring-2 ring-orange-200"
                          : "border-gray-200 hover:border-orange-300"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/80x80?text=Error";
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Product Header */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                {product.name}
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                {renderRating(product.rating)}
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    product.status === "AVAILABLE"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {product.status === "AVAILABLE" ? "In Stock" : "Out of Stock"}
                </span>
              </div>
              <div className="text-3xl font-bold text-orange-600 mb-4">
                ${product.cost}
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <FaTruck className="text-orange-500" />
                <span>Free Shipping</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <FaShieldAlt className="text-orange-500" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <FaCheckCircle className="text-orange-500" />
                <span>Quality Assured</span>
              </div>
            </div>

            {/* Shop Information */}
            {product.shop && (
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-2 text-sm">Sold by</h3>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-orange-600 font-semibold text-sm">
                      {product.shop.name?.charAt(0) || "S"}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">
                      {product.shop.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {product.shop.description}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Stock Information */}
            {product.status === "AVAILABLE" && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{product.stocks}</span> units available
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {isSaved ? (
                <button className="flex-1 bg-green-500 text-white py-3 px-6 rounded-lg flex items-center justify-center font-medium text-sm">
                  <FaShoppingCart className="mr-2" />
                  Added to Cart
                </button>
              ) : (
                <button
                  onClick={() => addToCartMutation.mutate(PRODUCT_ID)}
                  disabled={addToCartMutation.isPending || product.status !== "AVAILABLE"}
                  className="flex-1 bg-orange-500 text-white py-3 px-6 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 flex items-center justify-center font-medium text-sm"
                >
                  <FaShoppingCart className="mr-2" />
                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </button>
              )}
              <button className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FaHeart className="text-gray-600" />
              </button>
              <button className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FaShare className="text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-12 border border-gray-200">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              <button
                onClick={() => setActiveTab("description")}
                className={`py-4 px-6 font-medium text-sm border-b-2 whitespace-nowrap ${
                  activeTab === "description"
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab("details")}
                className={`py-4 px-6 font-medium text-sm border-b-2 whitespace-nowrap ${
                  activeTab === "details"
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Product Details
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "description" && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Product Description
                </h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {product.description ||
                    "No description available for this product."}
                </p>
              </div>
            )}

            {activeTab === "details" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-4">
                    General Information
                  </h4>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm text-gray-500">Category</dt>
                      <dd className="text-sm text-gray-800 font-medium">
                        {product.categories?.map((cat) => cat.name).join(", ") ||
                          "Uncategorized"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500">Status</dt>
                      <dd className="text-sm text-gray-800 font-medium capitalize">
                        {product.status?.toLowerCase()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500">Stock Available</dt>
                      <dd className="text-sm text-gray-800 font-medium">
                        {product.stocks} units
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <ReviewsSection productId={PRODUCT_ID} />

        {/* Similar Products Section */}
        <SimilarProducts
          productId={PRODUCT_ID}
          hashTags={
            product?.hashTags?.length > 0 ? product.hashTags?.join(",") : null
          }
        />
      </div>
    </div>
  );
};

export default Product;