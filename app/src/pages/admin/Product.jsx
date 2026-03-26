import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import toast from 'react-hot-toast';
import { FaCalendarAlt, FaChevronDown, FaChevronUp, FaRegStar, FaSpinner, FaStar, FaUser } from 'react-icons/fa';

// Confirmation Modal Component
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText, confirmColor }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md text-white ${confirmColor} hover:opacity-90`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};


const ReviewItem = ({ review }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 200; // Character limit before showing read more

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
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-200">
      {/* Review Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
            {review.user?.profilePicture ? (
              <img 
                src={review.user.profilePicture} 
                alt={review.user.name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <FaUser className="text-blue-500" />
            )}
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">{review.user?.name || "Anonymous User"}</h4>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FaCalendarAlt className="text-gray-400" />
              <span>{formatDate(review.createAt)}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-1 mb-1">
            {renderRating(review.rating)}
          </div>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {review.rating}.0/5.0
          </span>
        </div>
      </div>

      {/* Review Content */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
          {displayText}
        </p>
        {shouldTruncate && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium mt-2 flex items-center"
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

      {/* Product Info */}
      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <img 
          src={review.product?.mainImgUrl} 
          alt={review.product?.name}
          className="w-12 h-12 rounded-md object-cover border border-gray-200"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800 truncate">
            {review.product?.name}
          </p>
          <p className="text-xs text-gray-500">Product reviewed</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-blue-500">
            ${review.product?.cost}
          </p>
        </div>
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
    queryKey: ["seller", productId, "reviews"],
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
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 mb-6 border border-blue-200">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <div className="text-5xl font-bold text-blue-600 mb-2">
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
              Based on {allReviews.length} review{totalReviews !== 1 ? 's' : ''}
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
                      className="bg-yellow-400 h-2 rounded-full" 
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
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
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
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews </h2>
      
      {allReviews.length > 0 ? (
        <>
          {renderRatingStats()}
          
          <div className="grid gap-6">
            {allReviews.map((review) => (
              <ReviewItem key={review.reviewId} review={review} />
            ))}
          </div>

          {hasNextPage && (
            <div className="text-center mt-8">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center mx-auto"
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
          <div className="text-gray-400 text-5xl mb-4 flex justify-center items-center">
            <FaStar />
          </div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Reviews Yet</h3>
          <p className="text-gray-500">Be the first to review this product!</p>
        </div>
      )}
    </section>
  );
};

const Product = () => {
  const queryClient = useQueryClient();
  const [searchParam] = useSearchParams();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showUnblockModal, setShowUnblockModal] = useState(false);
  const imageRef = useRef(null);

  const PRODUCT_ID = searchParam.get("id");

  const blockProduct = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.put(`/product/secure/${PRODUCT_ID}/block`);
      return response.data;
    },
    mutationKey: ["block", PRODUCT_ID],
    onSuccess: (result) => {
      queryClient.invalidateQueries(["admin", "product", PRODUCT_ID]);
      toast.success("Product Blocked Successfully");
      setShowBlockModal(false);
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
      setShowBlockModal(false);
    }
  });

  const unBlockProduct = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.put(`/product/secure/${PRODUCT_ID}/unblock`);
      return response.data;
    },
    mutationKey: ["unblock", PRODUCT_ID],
    onSuccess: (result) => {
      queryClient.invalidateQueries(["admin", "product", PRODUCT_ID]);
      toast.success("Product UnBlocked Successfully");
      setShowUnblockModal(false);
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
      setShowUnblockModal(false);
    }
  });

  const { data: RESULT, isLoading, error } = useQuery({
    queryKey: ["admin", "product", PRODUCT_ID],
    queryFn: async () => {
      const response = await axiosInstance.get(`/product/public/${PRODUCT_ID}`);
      return response.data;
    }
  });

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;
    
    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    
    // Calculate percentage position
    const xPercent = (x / width) * 100;
    const yPercent = (y / height) * 100;
    
    setHoverPosition({ x, y, xPercent, yPercent });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <p className="text-red-500 text-lg">Error loading product details</p>
          <button 
            onClick={() => navigate('/admin/products')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const product = RESULT?.data || {};
  const allImages = [product.mainImgUrl, ...(product.otherImgs || [])];
  const currentImage = selectedImage || product.mainImgUrl;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 relative">
      {/* Confirmation Modals */}
      <ConfirmationModal
        isOpen={showBlockModal}
        onClose={() => setShowBlockModal(false)}
        onConfirm={() => blockProduct.mutate()}
        title="Block Product"
        message="Are you sure you want to block this product? It will no longer be available for purchase."
        confirmText="Block Product"
        confirmColor="bg-red-600"
      />
      
      <ConfirmationModal
        isOpen={showUnblockModal}
        onClose={() => setShowUnblockModal(false)}
        onConfirm={() => unBlockProduct.mutate()}
        title="Unblock Product"
        message="Are you sure you want to unblock this product? It will become available for purchase again."
        confirmText="Unblock Product"
        confirmColor="bg-green-600"
      />

      {/* Header */}
      <div className="mb-6">
        <button 
          onClick={() => navigate('/admin/products')}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Products
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{product.name}</h1>
            <p className="text-gray-500 mt-1">Product ID: {product.productId}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            product.status === 'AVAILABLE' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {product.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image with Magnifying Glass Effect */}
          <div 
            className="bg-white rounded-lg shadow-sm overflow-hidden relative"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            ref={imageRef}
          >
            <img
              src={currentImage}
              alt={product.name}
              className="w-full h-80 md:h-96 object-contain"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/500x400?text=Image+Not+Found";
              }}
            />
            
            {/* Magnifying Glass (4cm x 4cm) */}
            {isHovering && (
              <div 
                className="absolute border-2 border-white bg-white bg-no-repeat shadow-lg rounded-sm pointer-events-none"
                style={{
                  width: '4cm',
                  height: '4cm',
                  left: `${hoverPosition.x - 56}px`,
                  top: `${hoverPosition.y - 56}px`,
                  display: hoverPosition.x && hoverPosition.y ? 'block' : 'none',
                  backgroundImage: `url(${currentImage})`,
                  backgroundSize: `${imageRef.current?.offsetWidth * 2}px ${imageRef.current?.offsetHeight * 2}px`,
                  backgroundPosition: `${hoverPosition.xPercent * 2 - 50}% ${hoverPosition.yPercent * 2 - 50}%`,
                  zIndex: 10,
                }}
              />
            )}
          </div>

          {/* Thumbnail Gallery */}
          {allImages.length > 1 && (
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Additional Images</h3>
              <div className="flex flex-wrap gap-2">
                {allImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-md overflow-hidden border-2 ${
                      currentImage === img 
                        ? 'border-blue-500 ring-2 ring-blue-200' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/64x64?text=Error";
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
          {/* Block/Unblock Button */}
          <div className="w-full flex justify-end">
            {product?.status === "AVAILABLE" && (
              <button 
                onClick={() => setShowBlockModal(true)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Block Product
              </button>
            )}

            {product?.status === "UNAVAILABLE" && (
              <button 
                onClick={() => setShowUnblockModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
                Unblock Product
              </button>
            )}
          </div>

          {/* Price and Stock */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Price</p>
                <p className="text-2xl font-bold text-blue-600">${product.cost}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Stock</p>
                <p className={`text-xl font-semibold ${
                  product.stocks > 10 
                    ? 'text-green-600' 
                    : product.stocks > 0 
                      ? 'text-yellow-600' 
                      : 'text-red-600'
                }`}>
                  {product.stocks} units
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{product.description}</p>
          </div>

          {/* Categories */}
          {product.categories && product.categories.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Categories</h3>
              <div className="flex flex-wrap gap-2">
                {product.categories.map(category => (
                  <span 
                    key={category.id}
                    className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Owner Information */}
          {product.owner && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Product Owner</h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                    {product.owner.name?.charAt(0) || 'U'}
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-800">{product.owner.name}</p>
                    <p className="text-sm text-gray-500">{product.owner.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Role</p>
                    <p className="font-medium">{product.owner.role}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Mobile</p>
                    <p className="font-medium">{product.owner.mobile}</p>
                  </div>
                </div>
                {product.owner.address && (
                  <div>
                    <p className="text-gray-500 text-sm">Address</p>
                    <p className="font-medium text-sm">{product.owner.address}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Product Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Created At</p>
                <p className="font-medium">
                  {new Date(product.createdAt).toLocaleDateString()} at {new Date(product.createdAt).toLocaleTimeString()}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Updated At</p>
                <p className="font-medium">
                  {new Date(product.updatedAt).toLocaleDateString()} at {new Date(product.updatedAt).toLocaleTimeString()}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Product ID</p>
                <p className="font-medium">{product.productId}</p>
              </div>
              <div>
                <p className="text-gray-500">Owner ID</p>
                <p className="font-medium">{product.ownerId}</p>
              </div>
            </div>
          </div>
        </div>
      </div>


      <ReviewsSection productId={PRODUCT_ID}/>

      {/* Loading Overlay */}
      {(unBlockProduct.isPending || blockProduct.isPending) && (
        <div className="fixed top-0 left-0 w-full h-screen flex justify-center items-center z-[999] bg-black/50">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center">
            <div className="w-12 h-12 border-t-2 border-b-2 border-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">
              {blockProduct.isPending ? 'Blocking product...' : 'Unblocking product...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Product;