import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiEdit, FiEye, FiChevronDown, FiChevronUp, FiMail, FiPhone, FiMapPin, FiUser, FiCalendar, FiLock, FiUnlock, FiX } from 'react-icons/fi';
import debounce from 'lodash/debounce';
import toast from 'react-hot-toast';

const Sellers = () => {
  const PAGE_LIMIT = 12;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [expandedSeller, setExpandedSeller] = useState(null);
  const [sellerToUpdate, setSellerToUpdate] = useState(null);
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
      queryKey: ["admin", "sellers", debouncedSearchTerm],
      queryFn: async ({ pageParam = 0 }) => {
        const params = {
          page: pageParam,
          limit: PAGE_LIMIT,
        };
        
        // Add search query parameter if search term exists
        if (debouncedSearchTerm) {
          params.q = debouncedSearchTerm;
        }

        const response = await axiosInstance.get("/user/secure/seller", { params });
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

  // Mutation for blocking a seller
  const blockSellerMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axiosInstance.put(`/user/secure/block/${userId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch sellers data
      queryClient.invalidateQueries(["admin", "sellers"]);
      toast.success('Seller blocked successfully');
      setShowConfirmationModal(false);
      setSellerToUpdate(null);
    },
    onError: (error) => {
      const {message} = getErrorMessage(error)
      toast.error(message);
      console.error('Error blocking seller:', error);
      setShowConfirmationModal(false);
      setSellerToUpdate(null);
    }
  });

  // Mutation for unblocking a seller
  const unblockSellerMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axiosInstance.put(`/user/secure/unblock/${userId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch sellers data
      queryClient.invalidateQueries(["admin", "sellers"]);
      toast.success('Seller unblocked successfully');
      setShowConfirmationModal(false);
      setSellerToUpdate(null);
    },
    onError: (error) => {
      toast.error('Failed to unblock seller');
      console.error('Error unblocking seller:', error);
      setShowConfirmationModal(false);
      setSellerToUpdate(null);
    }
  });

  const SELLER_LIST = data?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleStatusUpdate = (seller) => {
    setSellerToUpdate(seller);
    setShowConfirmationModal(true);
  };

  const confirmStatusUpdate = () => {
    if (sellerToUpdate) {
      if (sellerToUpdate.isActive) {
        // Block the seller
        blockSellerMutation.mutate(sellerToUpdate.userId);
      } else {
        // Unblock the seller
        unblockSellerMutation.mutate(sellerToUpdate.userId);
      }
    }
  };

  const isProcessing = blockSellerMutation.isLoading || unblockSellerMutation.isLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  p-6">
      {/* Confirmation Modal */}
      {showConfirmationModal && sellerToUpdate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Confirm {sellerToUpdate.isActive ? 'Block' : 'Unblock'}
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
              Are you sure you want to {sellerToUpdate.isActive ? 'block' : 'unblock'} {sellerToUpdate.name}? 
              {sellerToUpdate.isActive ? ' This seller will not be able to access their account.' : ' This seller will regain access to their account.'}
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
                  sellerToUpdate.isActive 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 
                  `Yes, ${sellerToUpdate.isActive ? 'Block' : 'Unblock'}`}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Sellers Management</h1>
          <p className="text-gray-600 mt-2">Manage and monitor all sellers on the platform</p>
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
                placeholder="Search sellers by name, email, or mobile..."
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

        {/* Sellers List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Seller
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
                {SELLER_LIST?.length > 0 ? (
                  SELLER_LIST.map((seller) => (
                    <React.Fragment key={seller.userId}>
                      <tr 
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => setExpandedSeller(expandedSeller === seller.userId ? null : seller.userId)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <FiUser className="h-5 w-5 text-blue-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{seller.name}</div>
                              <div className="text-sm text-gray-500">{seller.role}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{seller.email}</div>
                          <div className="text-sm text-gray-500">{seller.mobile}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            seller.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {seller.isActive ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(seller.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button 
                              className={`p-1.5 rounded ${
                                seller.isActive 
                                  ? 'text-red-600 hover:bg-red-50' 
                                  : 'text-green-600 hover:bg-green-50'
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(seller);
                              }}
                              title={seller.isActive ? 'Block Seller' : 'Unblock Seller'}
                              disabled={isProcessing}
                            >
                              {seller.isActive ? (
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
                              title="Edit Seller"
                            >
                              <FiEdit className="h-4 w-4" />
                            </button>
                            <button 
                              className="text-gray-600 hover:text-gray-900 p-1.5 rounded hover:bg-gray-50"
                              onClick={(e) => e.stopPropagation()}
                              title="View Details"
                            >
                              {expandedSeller === seller.userId ? (
                                <FiChevronUp className="h-4 w-4" />
                              ) : (
                                <FiChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedSeller === seller.userId && (
                        <tr className="bg-blue-50">
                          <td colSpan="5" className="px-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                                  <FiUser className="mr-2" /> Contact Information
                                </h4>
                                <div className="flex items-center mb-2">
                                  <FiMail className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{seller.email}</span>
                                </div>
                                <div className="flex items-center mb-2">
                                  <FiPhone className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{seller.mobile}</span>
                                </div>
                                <div className="flex items-center">
                                  <FiMapPin className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="text-sm text-gray-600">{seller.address}</span>
                                </div>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                                  <FiCalendar className="mr-2" /> Account Details
                                </h4>
                                <div className="mb-2">
                                  <span className="text-xs text-gray-500 block">User ID:</span>
                                  <span className="text-sm text-gray-600">{seller.userId}</span>
                                </div>
                                <div className="mb-2">
                                  <span className="text-xs text-gray-500 block">Registered:</span>
                                  <span className="text-sm text-gray-600">{formatDate(seller.createdAt)}</span>
                                </div>
                                <div>
                                  <span className="text-xs text-gray-500 block">Last Updated:</span>
                                  <span className="text-sm text-gray-600">{formatDate(seller.updatedAt)}</span>
                                </div>
                              </div>
                            </div>
                            
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                      {debouncedSearchTerm ? 'No sellers found matching your search.' : 'No sellers available.'}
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

export default Sellers;