import React, { useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import toast from 'react-hot-toast';

const Orders = () => {
    const PAGE_LIMIT = 12;
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [updatingOrder, setUpdatingOrder] = useState(null);
    const [showFilterDropdown, setShowFilterDropdown] = useState(false);
    const queryClient = useQueryClient();

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useInfiniteQuery({
        queryKey: ["seller", "orders", statusFilter],
        queryFn: async ({ pageParam = 0 }) => {
            const response = await axiosInstance.get("/order/secure/by/shop", {
                params: {
                    page: pageParam,
                    limit: PAGE_LIMIT,
                    status: statusFilter !== 'ALL' ? statusFilter : undefined
                }
            });
            return {
                ...response.data,
                prevPage: pageParam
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

    const ORDER_LIST = data?.pages?.flatMap((page) => page?.data?.content || []);

    const handleStatusUpdate = async (orderId, newStatus) => {
        setUpdatingOrder(orderId);
        try {
            await axiosInstance.patch(`/order/secure/${orderId}/status/${newStatus}`);
            // Invalidate and refetch orders to update the UI
            queryClient.invalidateQueries(["seller", "orders"]);
            toast.success("Order Status Updated Successfully");
        } catch (error) {
            const {message} = getErrorMessage(error);
            toast.error(message)
        } finally {
            setUpdatingOrder(null);
        }
    };

    const statusOptions = [
        { value: 'ALL', label: 'All Orders', color: 'gray' },
        { value: 'PENDING', label: 'Pending', color: 'yellow' },
        { value: 'CONFIRMED', label: 'Confirmed', color: 'blue' },
        { value: 'PREPARING', label: 'Preparing', color: 'orange' },
        { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup', color: 'purple' },
        { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', color: 'indigo' },
        { value: 'DELIVERED', label: 'Delivered', color: 'green' },
        { value: 'CANCELLED', label: 'Cancelled', color: 'red' }
    ];

    const getStatusColor = (status) => {
        const statusOption = statusOptions.find(option => option.value === status);
        return statusOption ? statusOption.color : 'gray';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    if (status === 'loading') {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-500 text-lg">Failed to load orders. Please try again.</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Order Management</h1>
                
                {/* Status Filter Dropdown - Fixed */}
                <div className="relative">
                    <button 
                        onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                        className="bg-white border border-gray-300 rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center"
                    >
                        <span>
                            {statusOptions.find(opt => opt.value === statusFilter)?.label || 'Filter by Status'}
                        </span>
                        <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    
                    {showFilterDropdown && (
                        <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg border border-slate-200 bg-white focus:outline-none z-10">
                            <div className="py-1">
                                {statusOptions.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => {
                                            setStatusFilter(option.value);
                                            setShowFilterDropdown(false);
                                        }}
                                        className={`block px-4 py-2 text-sm w-full text-left ${statusFilter === option.value ? 'bg-blue-100 text-blue-800' : 'text-gray-700 hover:bg-gray-100'}`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {ORDER_LIST && ORDER_LIST.length > 0 ? (
                <div className="space-y-6">
                    {ORDER_LIST.map(order => (
                        <div key={order.orderId} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
                            <div className="p-6">
                                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Order #{order.orderId.split('-')[0]}</h3>
                                        <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
                                    </div>
                                    <div className="mt-2 md:mt-0">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-${getStatusColor(order.status)}-100 text-${getStatusColor(order.status)}-800`}>
                                            {order.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-500 mb-1">Customer</h4>
                                        <p className="text-gray-800">{order.shippingDetails.name}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-500 mb-1">Payment Method</h4>
                                        <p className="text-gray-800">{order.paymentMethod}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-500 mb-1">Total Amount</h4>
                                        <p className="text-lg font-semibold text-blue-600">{formatCurrency(order.totalAmount)}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setExpandedOrderId(expandedOrderId === order.orderId ? null : order.orderId)}
                                    className="flex items-center text-blue-500 hover:text-blue-700 text-sm font-medium"
                                >
                                    {expandedOrderId === order.orderId ? 'Hide Details' : 'View Details'}
                                    <svg className={`ml-1 h-4 w-4 transform ${expandedOrderId === order.orderId ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                            </div>

                            {expandedOrderId === order.orderId && (
                                <div className="border-t border-gray-200 p-6 bg-gray-50">
                                    <h4 className="text-md font-semibold text-gray-800 mb-4">Order Items</h4>
                                    <div className="space-y-4">
                                        {order.orderItems.map(item => (
                                            <div key={item.id} className="flex items-start border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                                                <img 
                                                    src={item.product.mainImgUrl} 
                                                    alt={item.product.name}
                                                    className="w-16 h-16 object-cover rounded-md"
                                                />
                                                <div className="ml-4 flex-1">
                                                    <h5 className="text-sm font-medium text-gray-800">{item.product.name}</h5>
                                                    <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                                                    <p className="text-sm text-gray-500">Price: {formatCurrency(item.price)}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-medium text-gray-800">{formatCurrency(item.price * item.quantity)}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-gray-200">
                                        <h4 className="text-md font-semibold text-gray-800 mb-3">Shipping Details</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-sm text-gray-600"><span className="font-medium">Address:</span> {order.shippingDetails.address}</p>
                                                <p className="text-sm text-gray-600"><span className="font-medium">City:</span> {order.shippingDetails.city}</p>
                                                <p className="text-sm text-gray-600"><span className="font-medium">State:</span> {order.shippingDetails.state}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600"><span className="font-medium">Contact:</span> {order.shippingDetails.mobile}</p>
                                                <p className="text-sm text-gray-600"><span className="font-medium">Shipping Cost:</span> {formatCurrency(order.shippingDetails.cost)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-gray-200">
                                        <h4 className="text-md font-semibold text-gray-800 mb-3">Update Order Status</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {statusOptions
                                                .filter(opt => opt.value !== 'ALL')
                                                .map(option => (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => handleStatusUpdate(order.orderId, option.value)}
                                                        disabled={updatingOrder === order.orderId || order.status === option.value}
                                                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            order.status === option.value 
                                                                ? `bg-${option.color}-100 text-${option.color}-800` 
                                                                : `bg-gray-100 text-gray-800 hover:bg-${option.color}-100 hover:text-${option.color}-800`
                                                        } focus:outline-none focus:ring-2 focus:ring-${option.color}-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                                                    >
                                                        {updatingOrder === order.orderId && order.status !== option.value ? 'Updating...' : option.label}
                                                    </button>
                                                ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {hasNextPage && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {isFetchingNextPage ? 'Loading more...' : 'Load More Orders'}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No orders found</h3>
                    <p className="mt-2 text-sm text-gray-500">
                        {statusFilter === 'ALL' 
                            ? "You don't have any orders yet." 
                            : `You don't have any orders with status "${statusOptions.find(opt => opt.value === statusFilter)?.label}".`}
                    </p>
                </div>
            )}
        </div>
    );
};

export default Orders;