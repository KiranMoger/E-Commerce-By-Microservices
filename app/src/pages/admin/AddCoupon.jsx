import React from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance'
import toast from 'react-hot-toast'

const AddCoupon = () => {
  const queryClient = useQueryClient()

  // Mutation for creating a new coupon
  const mutation = useMutation({
    mutationFn: async (newCoupon) => {
      const response = await axiosInstance.post('/coupon/secure', newCoupon)
      return response.data
    },
    onSuccess: () => {
      // Invalidate and refetch coupons query
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] })
      formik.resetForm()
      toast.success("Coupon Created Successfully");
    },
    onError: (error) => {
     const {message} = getErrorMessage(error);
     toast.error(message);
    }
  })

  // Validation schema
  const validationSchema = Yup.object({
    code: Yup.string()
      .required('Coupon code is required')
      .min(3, 'Coupon code must be at least 3 characters')
      .max(20, 'Coupon code must not exceed 20 characters')
      .matches(/^[A-Z0-9_-]+$/, 'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'),
    discountAmount: Yup.number()
      .required('Discount amount is required')
      .positive('Discount amount must be positive')
      .max(10000, 'Discount amount is too large'),
    expiryDate: Yup.date()
      .required('Expiry date is required')
      .min(new Date(), 'Expiry date must be in the future'),
    usagePerUser: Yup.number()
      .integer('Usage limit must be a whole number')
      .min(1, 'Usage limit must be at least 1')
      .nullable()
      .transform((value) => (isNaN(value) ? null : value))
  })

  // Formik configuration
  const formik = useFormik({
    initialValues: {
      code: '',
      discountAmount: '',
      expiryDate: '',
      usagePerUser: ''
    },
    validationSchema,
    onSubmit: (values) => {
      const formattedValues = {
        ...values,
        discountAmount: parseFloat(values.discountAmount),
        usagePerUser: values.usagePerUser ? parseInt(values.usagePerUser) : null
      }
      mutation.mutate(formattedValues)
    }
  })

  // Generate a random coupon code
  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = ''
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    formik.setFieldValue('code', result)
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Create New Coupon</h1>
          <p className="text-gray-600 mt-2">Add a new discount coupon to your system</p>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <form onSubmit={formik.handleSubmit} className="p-6 space-y-6">
            {/* Coupon Code Field */}
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                Coupon Code *
              </label>
              <div className="flex space-x-3">
                <input
                  id="code"
                  name="code"
                  type="text"
                  placeholder="e.g., SUMMER25"
                  className={`flex-1 px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    formik.touched.code && formik.errors.code ? 'border-red-300' : 'border-gray-300'
                  }`}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.code}
                  maxLength={20}
                />
                <button
                  type="button"
                  onClick={generateRandomCode}
                  className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg font-medium hover:bg-blue-200 transition duration-200"
                >
                  Generate
                </button>
              </div>
              {formik.touched.code && formik.errors.code ? (
                <div className="mt-1 text-sm text-red-600">{formik.errors.code}</div>
              ) : (
                <div className="mt-1 text-sm text-gray-500">Uppercase letters, numbers, hyphens, underscores only</div>
              )}
            </div>

            {/* Discount Amount Field */}
            <div>
              <label htmlFor="discountAmount" className="block text-sm font-medium text-gray-700 mb-2">
                Discount Amount ($) *
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">$</span>
                </div>
                <input
                  id="discountAmount"
                  name="discountAmount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="10000"
                  placeholder="0.00"
                  className={`block w-full pl-7 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    formik.touched.discountAmount && formik.errors.discountAmount ? 'border-red-300' : 'border-gray-300'
                  }`}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.discountAmount}
                />
              </div>
              {formik.touched.discountAmount && formik.errors.discountAmount && (
                <div className="mt-1 text-sm text-red-600">{formik.errors.discountAmount}</div>
              )}
            </div>

            {/* Expiry Date Field */}
            <div>
              <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-2">
                Expiry Date *
              </label>
              <input
                id="expiryDate"
                name="expiryDate"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  formik.touched.expiryDate && formik.errors.expiryDate ? 'border-red-300' : 'border-gray-300'
                }`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.expiryDate}
              />
              {formik.touched.expiryDate && formik.errors.expiryDate && (
                <div className="mt-1 text-sm text-red-600">{formik.errors.expiryDate}</div>
              )}
            </div>

            {/* Usage Per User Field */}
            <div>
              <label htmlFor="usagePerUser" className="block text-sm font-medium text-gray-700 mb-2">
                Usage Limit Per User
              </label>
              <input
                id="usagePerUser"
                name="usagePerUser"
                type="number"
                min="1"
                placeholder="Leave empty for unlimited usage"
                className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  formik.touched.usagePerUser && formik.errors.usagePerUser ? 'border-red-300' : 'border-gray-300'
                }`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.usagePerUser}
              />
              {formik.touched.usagePerUser && formik.errors.usagePerUser ? (
                <div className="mt-1 text-sm text-red-600">{formik.errors.usagePerUser}</div>
              ) : (
                <div className="mt-1 text-sm text-gray-500">Leave empty for unlimited usage per user</div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex space-x-4 pt-6">
              <button
                type="button"
                onClick={() => formik.resetForm()}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition duration-200"
                disabled={mutation.isPending}
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={mutation.isPending || !formik.isValid}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed transition duration-200"
              >
                {mutation.isPending ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </div>
                ) : (
                  'Create Coupon'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Preview Card */}
        {formik.values.code && (
          <div className="mt-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">Coupon Preview</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-blue-100 text-sm">Code</p>
                <p className="font-mono text-xl font-bold">{formik.values.code}</p>
              </div>
              <div>
                <p className="text-blue-100 text-sm">Discount</p>
                <p className="text-xl font-bold">${formik.values.discountAmount || '0.00'}</p>
              </div>
              <div>
                <p className="text-blue-100 text-sm">Expires</p>
                <p className="text-lg font-medium">
                  {formik.values.expiryDate ? new Date(formik.values.expiryDate).toLocaleDateString() : 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-blue-100 text-sm">Usage Limit</p>
                <p className="text-lg font-medium">{formik.values.usagePerUser || 'Unlimited'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AddCoupon