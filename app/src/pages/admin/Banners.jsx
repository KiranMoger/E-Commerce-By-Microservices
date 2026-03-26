import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import React, { useState } from 'react'
import { axiosInstance } from '../../utils/axiosInstance'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiSearch, FiPlus, FiTrash2, FiEye, FiX } from 'react-icons/fi'

const Banners = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [viewBanner, setViewBanner] = useState(null)
  const queryClient = useQueryClient()

  const { data:RESULT, isLoading, error } = useQuery({
    queryKey: ["admin", "banners"],
    queryFn: async () => {
      const response = await axiosInstance.get("/banner/public")
      return response.data
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axiosInstance.delete(`/banner/secure/${id}`)
      return response.data
    },
    onSuccess: () => {
      toast.success('Banner deleted successfully')
      queryClient.invalidateQueries(["admin", "banners"])
      setDeleteConfirm(null)
    },
    onError: (error) => {
      toast.error('Failed to delete banner')
      console.error('Delete error:', error)
    }
  })

  const banners = RESULT?.data || []
  
  // Filter banners based on search term
  const filteredBanners = banners.filter(banner => 
    banner.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    banner.subTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    banner.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-red-500 text-center">
          <p className="text-lg font-semibold">Failed to load banners</p>
          <p className="text-sm">Please try again later</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      {/* Header with search and new banner button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Banners Management</h1>
          <p className="text-gray-600 mt-1">Manage homepage banners and promotions</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search banners..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          {/* New Banner Button */}
          <Link
            to="/admin/banner/add"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center"
          >
            <FiPlus className="mr-2" />
            New Banner
          </Link>
        </div>
      </div>

      {/* Banners Grid */}
      {filteredBanners.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          {searchTerm ? (
            <>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No banners found</h3>
              <p className="text-gray-600">Try adjusting your search terms</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No banners yet</h3>
              <p className="text-gray-600 mb-4">Create your first banner to get started</p>
              <Link
                to="/admin/banner/add"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg inline-flex items-center"
              >
                <FiPlus className="mr-2" />
                Create Banner
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBanners.map((banner) => (
            <div key={banner.id} className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 hover:shadow-md transition-shadow">
              {/* Banner Image */}
              <div className="relative h-48">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x200?text=Image+Not+Found'
                  }}
                />
                
                {/* Delete Button */}
                <button
                  onClick={() => setDeleteConfirm(banner.id)}
                  className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  title="Delete banner"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>

              {/* Banner Content */}
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">{banner.title}</h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{banner.subTitle}</p>
                <p className="text-gray-500 text-xs mb-4 line-clamp-2">{banner.description}</p>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    {new Date(banner.createdAt).toLocaleDateString()}
                  </span>
                  
                  <button
                    onClick={() => setViewBanner(banner)}
                    className="p-2 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-gray-100"
                    title="View details"
                  >
                    <FiEye size={16} />
                  </button>
                </div>
                
                {/* Button and Link Info */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      {banner.buttonName}
                    </span>
                    <span className="text-xs text-gray-500 truncate max-w-[120px]">
                      {banner.openLink}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this banner? This action cannot be undone.</p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-400"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Banner Modal */}
      {viewBanner && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-auto">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Banner Details</h2>
              <button
                onClick={() => setViewBanner(null)}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
              >
                <FiX size={24} />
              </button>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-auto">
              {/* Banner Image */}
              <div className="relative h-64 md:h-80 bg-gray-100">
                <img
                  src={viewBanner.imageUrl}
                  alt={viewBanner.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x400?text=Image+Not+Found'
                  }}
                />
              </div>
              
              {/* Banner Details */}
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Title</h3>
                  <p className="text-xl font-semibold text-gray-800">{viewBanner.title}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Subtitle</h3>
                  <p className="text-lg text-gray-700">{viewBanner.subTitle}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Description</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{viewBanner.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Button Text</h3>
                    <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm font-medium">
                      {viewBanner.buttonName}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Link URL</h3>
                    <a 
                      href={viewBanner.openLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 break-all"
                    >
                      {viewBanner.openLink}
                    </a>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Created Date</h3>
                  <p className="text-gray-600">
                    {new Date(viewBanner.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Banner ID</h3>
                  <p className="text-gray-600 font-mono">{viewBanner.id}</p>
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end">
              <button
                onClick={() => setViewBanner(null)}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      {filteredBanners.length > 0 && (
        <div className="mt-6 text-sm text-gray-500">
          Showing {filteredBanners.length} of {banners.length} banners
          {searchTerm && ` for "${searchTerm}"`}
        </div>
      )}
    </div>
  )
}

export default Banners