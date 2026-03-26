import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import { useNavigate } from "react-router-dom";
import { axiosInstance } from "../../utils/axiosInstance";

const PAGE_LIMIT = 12;

const CategoryCard = ({ category }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-slate-100 transition-transform duration-200 hover:shadow-lg hover:-translate-y-1">
      <div className="relative h-48 w-full">
        <img
          src={category.imgUrl || "https://via.placeholder.com/300x200?text=No+Image"}
          alt={category.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
          }}
        />
        <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold ${category.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {category.isActive ? 'Active' : 'Inactive'}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 truncate">{category.name}</h3>
        <p className="text-sm text-gray-500 mt-1">ID: {category.categoryId}</p>
        <div className="flex justify-between items-center mt-3">
          <span className="text-xs text-gray-400">
            Created: {new Date(category.createdAt).toLocaleDateString()}
          </span>
          {/* <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View Details
          </button> */}
        </div>
      </div>
    </div>
  );
};

const AllCategories = () => {
  const navigate = useNavigate();

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["admin", "categories"],
      queryFn: async ({ pageParam = 0 }) => {
        const response = await axiosInstance.get("/category/public/all", {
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

  if (isLoading) {
    return (
      <section className="w-full min-h-screen flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-t-2 border-b-2 border-blue-600 animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading categories...</p>
        </div>
      </section>
    );
  }

  const CATEGORY_LIST = data?.pages?.reduce((result, page) => {
    return [...result, ...page?.data?.content];
  }, []);

  return (
    <section className="w-full min-h-screen p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">All Categories</h1>
            <p className="text-gray-500 mt-1">
              Manage your product categories and their status
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/category/add")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Category
          </button>
        </div>
      </div>

      {CATEGORY_LIST?.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-medium text-gray-600 mt-4">No Categories Found</h3>
          <p className="text-gray-500 mt-2">Get started by adding your first category</p>
          <button
            onClick={() => navigate("/admin/category/add")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-flex items-center transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Category
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {CATEGORY_LIST?.map((category, idx) => (
              <CategoryCard key={category.id || idx} category={category} />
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
                  'Load More Categories'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AllCategories;