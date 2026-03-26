import { useInfiniteQuery } from '@tanstack/react-query';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { axiosInstance } from '../../utils/axiosInstance';

const Products = () => {
  const PAGE_LIMIT = 12;
  const navigate = useNavigate();

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["admin", "product"],
      queryFn: async ({ pageParam = 0 }) => {
        const response = await axiosInstance.get("/product/secure/all", {
          params: {
            page: pageParam,
            limit: PAGE_LIMIT,
          },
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

  const PRODUCT_LIST = data?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  if (isLoading) {
    return (
      <section className="w-full min-h-screen flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-t-2 border-b-2 border-blue-600 animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full min-h-screen p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">All Products</h1>
            <p className="text-gray-500 mt-1">
              Manage your product inventory and listings
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/product/add")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Product
          </button>
        </div>
      </div>

      {PRODUCT_LIST?.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-16M9 9h6m-6 4h6m-3-8v4" />
          </svg>
          <h3 className="text-xl font-medium text-gray-600 mt-4">No Products Found</h3>
          <p className="text-gray-500 mt-2">Get started by adding your first product</p>
          <button
            onClick={() => navigate("/admin/product/add")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-flex items-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Product
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {PRODUCT_LIST?.map((product, idx) => (
              <div key={product.id || idx} className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-200 hover:shadow-lg hover:-translate-y-1">
                <div className="relative h-48 w-full">
                  <img
                    src={product.mainImgUrl || "https://via.placeholder.com/300x200?text=No+Image"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
                    }}
                  />
                  <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold ${
                    product.status === 'AVAILABLE' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.status}
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2 h-10">{product.description}</p>
                  
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-lg font-bold text-blue-600">${product.cost}</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      product.stocks > 10 
                        ? 'bg-green-100 text-green-800' 
                        : product.stocks > 0 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-red-100 text-red-800'
                    }`}>
                      {product.stocks} in stock
                    </span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-1">
                      {product.categories?.slice(0, 2).map(category => (
                        <span key={category.id} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          {category.name}
                        </span>
                      ))}
                      {product.categories?.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          +{product.categories.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-xs text-gray-400">
                      Added: {new Date(product.createdAt).toLocaleDateString()}
                    </span>
                    <button 
                      onClick={() => navigate(`/admin/product?id=${product.productId}`)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </div>
                </div>
                
                {/* Additional images preview */}
                {/* {product.otherImgs && product.otherImgs.length > 0 && (
                  <div className="px-4 pb-4">
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {product.otherImgs.slice(0, 3).map((img, index) => (
                        <img
                          key={index}
                          src={img}
                          alt={`Additional ${index + 1}`}
                          className="h-12 w-12 rounded object-cover border border-gray-200"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ))}
                      {product.otherImgs.length > 3 && (
                        <div className="h-12 w-12 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-500 border border-gray-200">
                          +{product.otherImgs.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                )} */}
              </div>
            ))}
          </div>

          {hasNextPage && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
              >
                {isFetchingNextPage ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading more...
                  </>
                ) : (
                  'Load More Products'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default Products;