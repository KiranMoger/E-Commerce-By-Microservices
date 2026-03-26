import React, { useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { axiosInstance } from '../../utils/axiosInstance'
import {
  FaStar,
  FaRegStar,
  FaUser,
  FaShoppingBag,
  FaCalendarAlt,
  FaTrash,
  FaEye,
  FaSearch,
  FaFilter,
  FaSort,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaBox,
  FaUserTag
} from 'react-icons/fa'
import toast from 'react-hot-toast'

const Reviews = () => {
  const PAGE_LIMIT = 10
  const [expandedReviewId, setExpandedReviewId] = useState(null)
  const queryClient = useQueryClient()

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status, error } = useInfiniteQuery({
    queryKey: ["admin", "reviews"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await axiosInstance.get("/review/public/", {
        params: {
          page: pageParam,
          limit: PAGE_LIMIT
        }
      })
      return {
        ...response.data,
        prevPage: pageParam
      }
    },
    getNextPageParam: (lastPage) => {
      const prevPage = lastPage?.prevPage
      const { data: pageData } = lastPage
      if (pageData?.last) {
        return undefined
      }
      return prevPage + 1
    },
  })

  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId) => {
      const response = await axiosInstance.delete(`/review/admin/${reviewId}`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin", "reviews"])
      toast.success("Review deleted successfully")
    },
    onError: (error) => {
      console.error("Error deleting review:", error)
      toast.error("Failed to delete review. Please try again.")
      alert("Failed to delete review. Please try again.")
    }
  })

  const toggleReviewDetails = (reviewId) => {
    if (expandedReviewId === reviewId) {
      setExpandedReviewId(null)
    } else {
      setExpandedReviewId(reviewId)
    }
  }

  const handleDeleteReview = (reviewId, productName) => {
    if (window.confirm(`Are you sure you want to delete the review for "${productName}"? This action cannot be undone.`)) {
      deleteReviewMutation.mutate(reviewId)
    }
  }

  const REVIEW_LIST = data?.pages?.flatMap((page) => page?.data?.content || [])

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  const renderStarRating = (rating) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="text-yellow-400" />)
      } else {
        stars.push(<FaRegStar key={i} className="text-gray-300" />)
      }
    }
    return <div className="flex space-x-1">{stars}</div>
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <FaCheckCircle className="mr-1" /> Active
        </span>
      case 'INACTIVE':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <FaTimesCircle className="mr-1" /> Inactive
        </span>
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Unknown
        </span>
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-6"></div>
                  <div className="h-20 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">
            <FaExclamationTriangle />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Reviews</h2>
          <p className="text-gray-600 mb-6">{error?.message || 'There was a problem loading reviews.'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded-lg transition duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Customer Reviews Management</h1>
          <p className="text-gray-600 mt-2">Manage and monitor all customer reviews across products</p>
        </div>

        {/* Filters and Search */}
        

        {/* Reviews List */}
        <div className="space-y-4">
          {REVIEW_LIST && REVIEW_LIST.length > 0 ? (
            REVIEW_LIST.map((review) => (
              <div key={review.reviewId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* Review Header */}
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                        {review.user?.profilePicture ? (
                          <img 
                            src={review.user.profilePicture} 
                            alt={review.user.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <FaUser className="text-blue-500 text-xl" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{review.user?.name || 'Unknown User'}</h3>
                        <p className="text-sm text-gray-500 flex items-center">
                          <FaCalendarAlt className="mr-1" />
                          {formatDate(review.createAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                      <div className="text-right">
                        {renderStarRating(review.rating)}
                        <span className="text-sm text-gray-600 mt-1 block">
                          {review.rating}.0/5.0
                        </span>
                      </div>
                      {/* {getStatusBadge(review.status)} */}
                      <button
                        onClick={() => toggleReviewDetails(review.reviewId)}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                      >
                        <FaEye className="mr-2" />
                        {expandedReviewId === review.reviewId ? 'Hide Details' : 'View Details'}
                      </button>
                    </div>
                  </div>

                  {/* Review Content */}
                  <div className="mt-4">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {review.reviewDescription}
                    </p>
                  </div>
                </div>

                {/* Expandable Details */}
                {expandedReviewId === review.reviewId && (
                  <div className="border-t border-gray-200 bg-gray-50 p-6 animate-fade-in">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Product Information */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <FaBox className="mr-2 text-orange-500" />
                          Product Information
                        </h4>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                          <div className="flex items-center space-x-4 mb-4">
                            <img 
                              src={review.product?.mainImgUrl} 
                              alt={review.product?.name}
                              className="w-16 h-16 rounded-md object-cover border border-gray-200"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium text-gray-900 truncate">
                                {review.product?.name}
                              </h5>
                              <p className="text-sm text-gray-500">Product ID: {review.product?.productId}</p>
                              <p className="text-lg font-bold text-orange-500">
                                ${review.product?.cost}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Category:</span>
                              <p className="font-medium text-gray-900">
                                {review.product?.categories?.[0]?.name || 'Uncategorized'}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">Stock:</span>
                              <p className="font-medium text-gray-900">
                                {review.product?.stocks} units
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">Status:</span>
                              <p className={`font-medium ${
                                review.product?.status === 'AVAILABLE' ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {review.product?.status === 'AVAILABLE' ? 'In Stock' : 'Out of Stock'}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">Rating:</span>
                              <p className="font-medium text-gray-900">
                                {review.product?.rating?.toFixed(1) || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* User Information */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <FaUserTag className="mr-2 text-blue-500" />
                          User Information
                        </h4>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                          <div className="flex items-center space-x-4 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                              {review.user?.profilePicture ? (
                                <img 
                                  src={review.user.profilePicture} 
                                  alt={review.user.name}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                              ) : (
                                <FaUser className="text-blue-500 text-xl" />
                              )}
                            </div>
                            <div>
                              <h5 className="font-medium text-gray-900">{review.user?.name}</h5>
                              <p className="text-sm text-gray-500">User ID: {review.user?.userId}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-3 text-sm">
                            <div>
                              <span className="text-gray-500">Email:</span>
                              <p className="font-medium text-gray-900">{review.user?.email}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Mobile:</span>
                              <p className="font-medium text-gray-900">{review.user?.mobile}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Address:</span>
                              <p className="font-medium text-gray-900">{review.user?.address}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Member Since:</span>
                              <p className="font-medium text-gray-900">
                                {formatDate(review.user?.createdAt)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">Status:</span>
                              <p className={`font-medium ${
                                review.user?.isActive ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {review.user?.isActive ? 'Active' : 'Inactive'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {/* <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end space-x-3">
                      <button
                        onClick={() => handleDeleteReview(review.reviewId, review.product?.name)}
                        disabled={deleteReviewMutation.isLoading}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                      >
                        <FaTrash className="mr-2" />
                        {deleteReviewMutation.isLoading ? 'Deleting...' : 'Delete Review'}
                      </button>
                    </div> */}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <div className="text-gray-400 text-6xl mb-4">
                <FaStar />
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Reviews Found</h3>
              <p className="text-gray-500">No reviews match your current filters.</p>
            </div>
          )}
        </div>

        {/* Load More Button */}
        {hasNextPage && (
          <div className="mt-8 text-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-75"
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
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

export default Reviews