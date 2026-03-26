import { useInfiniteQuery } from '@tanstack/react-query';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { axiosInstance } from '../../utils/axiosInstance';
import { FiSearch, FiPlus, FiBox, FiTag, FiDollarSign, FiClock } from 'react-icons/fi';
import debounce from 'lodash/debounce';

const Products = () => {
  const PAGE_LIMIT = 12;
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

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
      queryKey: ["seller", "products", debouncedSearchTerm],
      queryFn: async ({ pageParam = 0 }) => {
        const params = {
          page: pageParam,
          limit: PAGE_LIMIT,
        };
        if (debouncedSearchTerm) {
          params.q = debouncedSearchTerm;
        }
        const response = await axiosInstance.get("/product/secure/seller/all", { params });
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

  const PRODUCT_LIST = data?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'AVAILABLE': { color: 'bg-green-100 text-green-800', text: 'Available' },
      'UNAVAILABLE': { color: 'bg-red-100 text-red-800', text: 'Unavailable' },
      'DISCONTINUED': { color: 'bg-gray-100 text-gray-800', text: 'Discontinued' }
    };
    const config = statusConfig[status] || statusConfig['AVAILABLE'];
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.text}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <section className="w-full min-h-screen bg-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-gray-600 mt-2">Manage your product inventory and listings</p>
        </div>

        {/* Search and Add Product */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search products by name, description, or category..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button 
              onClick={() => navigate("/seller/product/add")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <FiPlus className="mr-2" />
              Add Product
            </button>
          </div>
          {debouncedSearchTerm && (
            <div className="mt-2 text-sm text-gray-500">
              Showing results for: <span className="font-medium">"{debouncedSearchTerm}"</span>
            </div>
          )}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCT_LIST?.length > 0 ? (
            PRODUCT_LIST.map((product) => (
              <div key={product.productId} onClick={()=>{
                navigate(`/seller/product?id=${product.productId}`)
              }} className="bg-white cursor-pointer rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <div className="h-48 bg-gray-200 overflow-hidden">
                  <img 
                    src={product.mainImgUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                    }}
                  />
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{product.name}</h3>
                    {getStatusBadge(product.status)}
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center text-gray-700">
                      <FiDollarSign className="h-4 w-4 mr-1" />
                      <span className="font-semibold">${product.cost}</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <FiBox className="h-4 w-4 mr-1" />
                      <span>{product.stocks} in stock</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <FiTag className="h-4 w-4 mr-1" />
                    <span>{product.categories?.[0]?.name || 'Uncategorized'}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-500">
                    <FiClock className="h-4 w-4 mr-1" />
                    <span>Added {formatDate(product.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <FiBox className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">
                {debouncedSearchTerm 
                  ? 'No products match your search criteria.' 
                  : 'You haven\'t added any products yet.'}
              </p>
              <button 
                onClick={() => navigate("/seller/product/add")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center mx-auto"
              >
                <FiPlus className="mr-2" />
                Add Your First Product
              </button>
            </div>
          )}
        </div>

        {/* Load More Button */}
        {hasNextPage && (
          <div className="mt-8 text-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-6 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              {isFetchingNextPage ? 'Loading...' : 'Load More Products'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Products;
