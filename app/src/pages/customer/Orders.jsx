import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import React, { useState } from 'react'
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import toast from 'react-hot-toast';
import {
  FaShoppingBag,
  FaChevronDown,
  FaChevronUp,
  FaStar,
  FaRegStar,
  FaTruck,
  FaHome,
  FaPhone,
  FaCreditCard,
  FaCalendarAlt,
  FaBox,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaShippingFast,
  FaArrowRight,
  FaSpinner,
} from 'react-icons/fa';

const Orders = () => {
    const PAGE_LIMIT = 12;
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [expandedReviewItemId, setExpandedReviewItemId] = useState(null);
    const [rating, setRating] = useState(0);
    const [description, setDescription] = useState('');
    const queryClient = useQueryClient();

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useInfiniteQuery({
        queryKey: ["customer", "orders"],
        queryFn: async ({ pageParam = 0 }) => {
            const response = await axiosInstance.get("/order/secure/by/user", {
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
            const prevPage = lastPage?.prevPage;
            const { data: pageData } = lastPage;
            if (pageData?.last) {
                return undefined;
            }
            return prevPage + 1;
        },
    })

    const reviewMutation = useMutation({
        mutationFn: async (reviewData) => {
            const response = await axiosInstance.post("/review/secure", reviewData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["customer", "orders"]);
            toast.success("Review Submitted Successfully");
            setExpandedReviewItemId(null);
            setRating(0);
            setDescription('');
        },
        onError: (error) => {
            const {message} = getErrorMessage(error)
            toast.error(message)
        }
    })

    const ORDER_LIST = data?.pages?.flatMap((page) => page?.data?.content || [])

    const getStatusColor = (status) => {
        switch (status) {
            case 'PREPARING': 
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'SHIPPED': 
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'DELIVERED': 
                return 'bg-green-100 text-green-800 border-green-200';
            case 'CANCELLED': 
                return 'bg-red-100 text-red-800 border-red-200';
            default: 
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'PREPARING': 
                return <FaBox className="h-4 w-4 mr-2" />;
            case 'SHIPPED': 
                return <FaShippingFast className="h-4 w-4 mr-2" />;
            case 'DELIVERED': 
                return <FaCheckCircle className="h-4 w-4 mr-2" />;
            case 'CANCELLED': 
                return <FaTimesCircle className="h-4 w-4 mr-2" />;
            default: 
                return <FaBox className="h-4 w-4 mr-2" />;
        }
    }

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    const toggleOrderDetails = (orderId) => {
        if (expandedOrderId === orderId) {
            setExpandedOrderId(null);
            setExpandedReviewItemId(null);
        } else {
            setExpandedOrderId(orderId);
        }
    }

    const toggleReviewForm = (itemId) => {
        if (expandedReviewItemId === itemId) {
            setExpandedReviewItemId(null);
            setRating(0);
            setDescription('');
        } else {
            setExpandedReviewItemId(itemId);
            setRating(0);
            setDescription('');
        }
    }

    const handleRatingClick = (selectedRating) => {
        setRating(selectedRating);
    }

    const handleSubmitReview = (itemId, orderId) => {
        if (rating === 0) {
            toast.error("Please select a rating");
            return;
        }

        if (!description.trim()) {
            toast.error("Please enter a review description");
            return;
        }

        reviewMutation.mutate({
            orderItemId: itemId,
            orderId: orderId,
            rating: parseFloat(rating),
            description: description.trim()
        });
    }

    const renderStarRating = () => {
        return (
            <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingClick(star)}
                        className={`text-2xl transition-all duration-200 transform hover:scale-110 ${
                            star <= rating ? 'text-yellow-400' : 'text-gray-300'
                        } hover:text-yellow-300 focus:outline-none`}
                    >
                        ★
                    </button>
                ))}
            </div>
        );
    }

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">My Orders</h1>
                        <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-yellow-500 mx-auto rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                                <div className="h-32 bg-gray-200 rounded-xl"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    if (status === 'error') {
        return (
            <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
                <div className="text-center bg-white rounded-2xl shadow-xl p-12 max-w-md border border-gray-100">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaExclamationTriangle className="h-10 w-10 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Unable to Load Orders</h2>
                    <p className="text-gray-600 mb-8">There was a problem loading your order history. Please try again.</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-4 px-6 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg"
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
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">My Orders</h1>
                    <p className="text-gray-600 text-lg mb-6">Track and manage your orders</p>
                    <div className="w-32 h-1 bg-gradient-to-r from-orange-500 to-yellow-500 mx-auto rounded-full"></div>
                </div>

                {/* Stats Bar */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                Order History
                            </h2>
                            <p className="text-gray-600 mt-2">
                                {ORDER_LIST?.length || 0} order{ORDER_LIST?.length !== 1 ? 's' : ''} placed
                            </p>
                        </div>
                        <div className="mt-4 md:mt-0 flex items-center space-x-4">
                            <div className="bg-orange-50 rounded-xl px-4 py-2 border border-orange-200">
                                <span className="text-orange-600 font-semibold">
                                    {ORDER_LIST?.filter(order => order.status === 'DELIVERED').length || 0} Delivered
                                </span>
                            </div>
                            <div className="bg-blue-50 rounded-xl px-4 py-2 border border-blue-200">
                                <span className="text-blue-600 font-semibold">
                                    {ORDER_LIST?.filter(order => order.status === 'SHIPPED').length || 0} In Transit
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {ORDER_LIST && ORDER_LIST.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {ORDER_LIST.map((order) => (
                            <div key={order.orderId} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300">
                                {/* Order Header */}
                                <div className="p-6 md:p-8">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-4 mb-3">
                                                <div className="bg-gradient-to-br from-orange-500 to-yellow-500 rounded-xl p-3">
                                                    <FaShoppingBag className="h-6 w-6 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900">
                                                        Order #{order.orderId}
                                                    </h3>
                                                    <p className="text-gray-500 flex items-center mt-1">
                                                        <FaCalendarAlt className="h-4 w-4 mr-2 text-orange-500" />
                                                        {formatDate(order.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                                            <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold border ${getStatusColor(order.status)}`}>
                                                {getStatusIcon(order.status)}
                                                {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                                            </span>
                                            <button
                                                onClick={() => toggleOrderDetails(order.orderId)}
                                                className="inline-flex items-center justify-center p-3 rounded-xl text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50"
                                            >
                                                {expandedOrderId === order.orderId ? (
                                                    <FaChevronUp className="h-5 w-5" />
                                                ) : (
                                                    <FaChevronDown className="h-5 w-5" />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Order Summary */}
                                    <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="flex items-center space-x-3">
                                            <FaBox className="h-5 w-5 text-orange-500" />
                                            <div>
                                                <p className="text-sm text-gray-600">Items</p>
                                                <p className="font-semibold text-gray-900">{order.orderItems.length}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <FaCreditCard className="h-5 w-5 text-orange-500" />
                                            <div>
                                                <p className="text-sm text-gray-600">Payment</p>
                                                <p className="font-semibold text-gray-900">
                                                    {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Stripe'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <FaTruck className="h-5 w-5 text-orange-500" />
                                            <div>
                                                <p className="text-sm text-gray-600">Shipping</p>
                                                <p className="font-semibold text-gray-900">${order.shippingDetails.cost.toFixed(2)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-5 h-5 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                                                <span className="text-white text-xs font-bold">$</span>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600">Total</p>
                                                <p className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500 text-lg">
                                                    ${order.totalAmount.toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Product Preview */}
                                    <div className="mt-6 flex -space-x-3">
                                        {order.orderItems.slice(0, 5).map((item, index) => (
                                            <div key={index} className="relative">
                                                <img
                                                    src={item.product?.mainImgUrl || "https://via.placeholder.com/60"}
                                                    alt={item.product?.name || "Product"}
                                                    className="h-14 w-14 rounded-xl border-2 border-white object-cover shadow-md"
                                                />
                                                {index === 4 && order.orderItems.length > 5 && (
                                                    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black bg-opacity-60 text-xs text-white font-semibold">
                                                        +{order.orderItems.length - 5}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Expandable Details */}
                                {expandedOrderId === order.orderId && (
                                    <div className="border-t border-gray-200 bg-gray-50">
                                        <div className="p-6 md:p-8 animate-fade-in">
                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                                {/* Order Items */}
                                                <div>
                                                    <h4 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                                                        <FaBox className="h-5 w-5 mr-3 text-orange-500" />
                                                        Order Items ({order.orderItems.length})
                                                    </h4>
                                                    <div className="space-y-4">
                                                        {order.orderItems.map((item) => (
                                                            <div key={item.id} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                                                                <div className="flex items-start space-x-4">
                                                                    <img
                                                                        src={item.product?.mainImgUrl || "https://via.placeholder.com/80"}
                                                                        alt={item.product?.name}
                                                                        className="h-20 w-20 rounded-lg object-cover border border-gray-200"
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <h5 className="font-semibold text-gray-900 text-lg mb-1">
                                                                            {item.product?.name || "Product"}
                                                                        </h5>
                                                                        <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                                                                            {item.product?.description || "Product description not available"}
                                                                        </p>
                                                                        <div className="flex items-center justify-between">
                                                                            <div className="flex items-center space-x-4">
                                                                                <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                                                                                <span className="text-sm text-gray-600">SKU: {item.productId}</span>
                                                                            </div>
                                                                            <span className="font-bold text-orange-600">${item.price.toFixed(2)}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Review Section */}
                                                                {(!item?.reviewed && order.status?.toLowerCase() === "delivered") && (
                                                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                                                        <button
                                                                            onClick={() => toggleReviewForm(item.id)}
                                                                            className="flex items-center text-orange-500 hover:text-orange-600 font-semibold transition-colors duration-300"
                                                                        >
                                                                            <FaStar className="h-4 w-4 mr-2" />
                                                                            Leave a Review
                                                                            <FaArrowRight className="h-3 w-3 ml-2" />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                                
                                                                {/* Review Form */}
                                                                {expandedReviewItemId === item.id && (
                                                                    <div className="mt-4 p-4 bg-orange-50 rounded-xl border border-orange-200 animate-fade-in">
                                                                        <h5 className="font-semibold text-gray-900 mb-4 flex items-center">
                                                                            <FaStar className="h-4 w-4 mr-2 text-orange-500" />
                                                                            Write a Review
                                                                        </h5>
                                                                        <div className="mb-4">
                                                                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                                                Rating
                                                                            </label>
                                                                            {renderStarRating()}
                                                                            {rating > 0 && (
                                                                                <p className="text-sm text-orange-600 mt-2 font-medium">
                                                                                    Selected: {rating} star{rating !== 1 ? 's' : ''}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                        <div className="mb-4">
                                                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                                                Review Description
                                                                            </label>
                                                                            <textarea
                                                                                rows={4}
                                                                                value={description}
                                                                                onChange={(e) => setDescription(e.target.value)}
                                                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                                                                                placeholder="Share your experience with this product..."
                                                                            />
                                                                        </div>
                                                                        <div className="flex justify-end space-x-3">
                                                                            <button
                                                                                onClick={() => toggleReviewForm(item.id)}
                                                                                className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-300"
                                                                            >
                                                                                Cancel
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleSubmitReview(item.id, order?.orderId)}
                                                                                disabled={reviewMutation.isPending}
                                                                                className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-yellow-500 border border-transparent rounded-xl hover:from-orange-600 hover:to-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
                                                                            >
                                                                                {reviewMutation.isPending ? (
                                                                                    <div className="flex items-center">
                                                                                        <FaSpinner className="animate-spin h-4 w-4 mr-2" />
                                                                                        Submitting...
                                                                                    </div>
                                                                                ) : (
                                                                                    'Submit Review'
                                                                                )}
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Shipping & Payment Details */}
                                                <div>
                                                    <h4 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                                                        <FaHome className="h-5 w-5 mr-3 text-orange-500" />
                                                        Shipping & Payment
                                                    </h4>
                                                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                                        {/* Shipping Details */}
                                                        <div className="mb-6">
                                                            <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                                                                <FaTruck className="h-4 w-4 mr-2 text-orange-500" />
                                                                Shipping Address
                                                            </h5>
                                                            <div className="text-gray-600 space-y-2">
                                                                <p className="font-medium text-gray-900">{order.shippingDetails.name}</p>
                                                                <p>{order.shippingDetails.address}</p>
                                                                <p>{order.shippingDetails.city}, {order.shippingDetails.state}</p>
                                                                <p className="flex items-center">
                                                                    <FaPhone className="h-4 w-4 mr-2 text-gray-500" />
                                                                    {order.shippingDetails.mobile}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* Payment Summary */}
                                                        <div className="border-t border-gray-200 pt-6">
                                                            <h5 className="font-semibold text-gray-900 mb-4">Payment Summary</h5>
                                                            <div className="space-y-2">
                                                                <div className="flex justify-between text-sm">
                                                                    <span className="text-gray-600">Items Subtotal:</span>
                                                                    <span className="font-medium">${(order.totalAmount - order.shippingDetails.cost).toFixed(2)}</span>
                                                                </div>
                                                                <div className="flex justify-between text-sm">
                                                                    <span className="text-gray-600">Shipping Cost:</span>
                                                                    <span className="font-medium">${order.shippingDetails.cost.toFixed(2)}</span>
                                                                </div>
                                                                <div className="flex justify-between text-base font-bold mt-3 pt-3 border-t border-gray-200">
                                                                    <span className="text-gray-900">Total Amount:</span>
                                                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">
                                                                        ${order.totalAmount.toFixed(2)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Delivery OTP */}
                                                        {order.devilveryOTP && (
                                                            <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-orange-200">
                                                                <h5 className="font-semibold text-orange-800 mb-2 flex items-center">
                                                                    <FaCheckCircle className="h-4 w-4 mr-2" />
                                                                    Delivery OTP
                                                                </h5>
                                                                <div className="text-center">
                                                                    <p className="text-3xl font-bold text-orange-900 mb-2">{order.devilveryOTP}</p>
                                                                    <p className="text-sm text-orange-700">Please provide this OTP to the delivery agent</p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Close Button */}
                                            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
                                                <button
                                                    onClick={() => setExpandedOrderId(null)}
                                                    className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-300 font-medium"
                                                >
                                                    Close Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center bg-white rounded-2xl shadow-xl p-12 max-w-2xl mx-auto border border-gray-100">
                        <div className="w-32 h-32 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full flex items-center justify-center mx-auto mb-8">
                            <FaShoppingBag className="h-16 w-16 text-orange-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">No Orders Yet</h2>
                        <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                            You haven't placed any orders with us yet. Start shopping to discover amazing products!
                        </p>
                        <button className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-semibold py-4 px-8 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg">
                            Start Shopping
                        </button>
                    </div>
                )}

                {/* Load More Button */}
                {hasNextPage && (
                    <div className="mt-12 text-center">
                        <button
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-75 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg"
                        >
                            {isFetchingNextPage ? (
                                <div className="flex items-center">
                                    <FaSpinner className="animate-spin h-5 w-5 mr-3" />
                                    Loading More Orders...
                                </div>
                            ) : (
                                'Load More Orders'
                            )}
                        </button>
                    </div>
                )}
            </div>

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
                    animation: fade-in 0.3s ease-out;
                }
            `}</style>
        </div>
    )
}

export default Orders