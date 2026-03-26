import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { axiosInstance } from '../../utils/axiosInstance';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiEdit, FiEye, FiChevronDown, FiChevronUp, FiMail, FiPhone, FiMapPin, FiUser, FiCalendar, FiLock, FiUnlock, FiX } from 'react-icons/fi';
import debounce from 'lodash/debounce';
import toast from 'react-hot-toast';

const Customers = () => {
  const PAGE_LIMIT = 12;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [expandedCustomer, setExpandedCustomer] = useState(null);
  const [customerToUpdate, setCustomerToUpdate] = useState(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  // Debounce search term to avoid too many API calls
  useEffect(() => {
    const debouncer = debounce(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    
    debouncer();
    
    return () => {
      debouncer.cancel();
    };
  }, [searchTerm]);

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["admin", "customers", debouncedSearchTerm],
      queryFn: async ({ pageParam = 0 }) => {
        const params = {
          page: pageParam,
          limit: PAGE_LIMIT,
        };
        
        // Add search query parameter if search term exists
        if (debouncedSearchTerm) {
          params.q = debouncedSearchTerm;
        }

        const response = await axiosInstance.get("/user/secure/customer", { params });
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

  // Mutation for blocking a customer
  const blockCustomerMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axiosInstance.post(`/user/block/${userId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch customers data
      queryClient.invalidateQueries(["admin", "customers"]);
      toast.success('Customer blocked successfully');
      setShowConfirmationModal(false);
      setCustomerToUpdate(null);
    },
    onError: (error) => {
      toast.error('Failed to block customer');
      console.error('Error blocking customer:', error);
      setShowConfirmationModal(false);
      setCustomerToUpdate(null);
    }
  });

  // Mutation for unblocking a customer
  const unblockCustomerMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axiosInstance.post(`/user/unblock/${userId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch customers data
      queryClient.invalidateQueries(["admin", "customers"]);
      toast.success('Customer unblocked successfully');
      setShowConfirmationModal(false);
      setCustomerToUpdate(null);
    },
    onError: (error) => {
      toast.error('Failed to unblock customer');
      console.error('Error unblocking customer:', error);
      setShowConfirmationModal(false);
      setCustomerToUpdate(null);
    }
  });

  const CUSTOMER_LIST = data?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleStatusUpdate = (customer) => {
    setCustomerToUpdate(customer);
    setShowConfirmationModal(true);
  };

  const confirmStatusUpdate = () => {
    if (customerToUpdate) {
      if (customerToUpdate.isActive) {
        // Block the customer
        blockCustomerMutation.mutate(customerToUpdate.userId);
      } else {
        // Unblock the customer
        unblockCustomerMutation.mutate(customerToUpdate.userId);
      }
    }
  };

  const isProcessing = blockCustomerMutation.isLoading || unblockCustomerMutation.isLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6">
      {/* Confirmation Modal */}
      {showConfirmationModal && customerToUpdate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Confirm {customerToUpdate.isActive ? 'Block' : 'Unblock'}
              </h3>
              <button
                onClick={() => setShowConfirmationModal(false)}
                className="text-gray-400 hover:text-gray-600"
                disabled={isProcessing}
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to {customerToUpdate.isActive ? 'block' : 'unblock'} {customerToUpdate.name}? 
              {customerToUpdate.isActive ? ' This customer will not be able to access their account.' : ' This customer will regain access to their account.'}
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmationModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={confirmStatusUpdate}
                className={`px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white ${
                  customerToUpdate.isActive 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 
                  `Yes, ${customerToUpdate.isActive ? 'Block' : 'Unblock'}`}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-600 mt-2">Manage and monitor all customers on the platform</p>
        </div>

        {/* Search Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search customers by name, email, or mobile..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          {debouncedSearchTerm && (
            <div className="mt-2 text-sm text-gray-500">
              Showing results for: <span className="font-medium">"{debouncedSearchTerm}"</span>
            </div>
          )}
        </div>

        {/* Customers List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registered
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {CUSTOMER_LIST?.length > 0 ? (
                  CUSTOMER_LIST.map((customer) => (
                    <React.Fragment key={customer.userId}>
                      <tr 
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => setExpandedCustomer(expandedCustomer === customer.userId ? null : customer.userId)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <FiUser className="h-5 w-5 text-blue-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                              <div className="text-sm text-gray-500">{customer.role}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{customer.email}</div>
                          <div className="text-sm text-gray-500">{customer.mobile}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            customer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {customer.isActive ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(customer.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button 
                              className={`p-1.5 rounded ${
                                customer.isActive 
                                  ? 'text-red-600 hover:bg-red-50' 
                                  : 'text-green-600 hover:bg-green-50'
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(customer);
                              }}
                              title={customer.isActive ? 'Block Customer' : 'Unblock Customer'}
                              disabled={isProcessing}
                            >
                              {customer.isActive ? (
                                <FiLock className="h-4 w-4" />
                              ) : (
                                <FiUnlock className="h-4 w-4" />
                              )}
                            </button>
                            <button 
                              className="text-blue-600 hover:text-blue-900 p-1.5 rounded hover:bg-blue-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle edit action
                              }}
                              title="Edit Customer"
                            >
                              <FiEdit className="h-4 w-4" />
                            </button>
                            <button 
                              className="text-gray-600 hover:text-gray-900 p-1.5 rounded hover:bg-gray-50"
                              onClick={(e) => e.stopPropagation()}
                              title="View Details"
                            >
                              {expandedCustomer === customer.userId ? (
                                <FiChevronUp className="h-4 w-4" />
                              ) : (
                                <FiChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedCustomer === customer.userId && (
                        <tr className="bg-blue-50">
                          <td colSpan="5" className="px-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                                  <FiUser className="mr-2" /> Contact Information
                                </h4>
                                <div className="flex items-center mb-2">
                                  <FiMail className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{customer.email}</span>
                                </div>
                                <div className="flex items-center mb-2">
                                  <FiPhone className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{customer.mobile}</span>
                                </div>
                                <div className="flex items-center">
                                  <FiMapPin className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{customer.address}</span>
                                </div>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                                  <FiCalendar className="mr-2" /> Account Details
                                </h4>
                                <div className="mb-2">
                                  <span className="text-xs text-gray-500 block">User ID:</span>
                                  <span className="text-sm text-gray-600">{customer.userId}</span>
                                </div>
                                <div className="mb-2">
                                  <span className="text-xs text-gray-500 block">Registered:</span>
                                  <span className="text-sm text-gray-600">{formatDate(customer.createdAt)}</span>
                                </div>
                                <div>
                                  <span className="text-xs text-gray-500 block">Last Updated:</span>
                                  <span className="text-sm text-gray-600">{formatDate(customer.updatedAt)}</span>
                                </div>
                              </div>
                            </div>
                            {/* <div className="mt-4 flex justify-end space-x-3">
                              <button className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                                View Profile
                              </button>
                              <button className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700">
                                Edit Customer
                              </button>
                            </div> */}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                      {debouncedSearchTerm ? 'No customers found matching your search.' : 'No customers available.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button */}
          {hasNextPage && (
            <div className="px-6 py-4 bg-gray-50 text-center">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {isFetchingNextPage ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Customers;