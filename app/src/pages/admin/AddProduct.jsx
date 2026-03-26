import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const AddProduct = () => {
  const navigate = useNavigate();
  const [mainImagePreview, setMainImagePreview] = useState(null);

  const mutation = useMutation({
    mutationKey: ["admin", "new-product"],
    mutationFn: async (values) => {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('description', values.description);
      formData.append('cost', values.cost);
      formData.append('stocks', values.stocks);
      formData.append('img', values.img);
      formData.append('hashTags', values.hashTags); // Add hashTags to formData
      
      values.categoryIds.forEach(id => {
        formData.append('categoryIds', id);
      });
      
      values.otherImgs
        .filter(url => url.trim() !== '')
        .forEach(url => {
          formData.append('otherImgs', url.trim());
        });

      const response = await axiosInstance.post('/product/secure/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("New Product Created Successfully");
      navigate('/admin/products');
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    }
  });

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await axiosInstance.get('/category/public/all',{
        params:{
          page:0,
          limit:1000
        }
      });
      return response.data;
    },
  });

  const categories = categoriesData?.data?.content || [];

  const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;

  const validationSchema = Yup.object({
    name: Yup.string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be 100 characters or less')
      .required('Product name is required'),
    description: Yup.string()
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description must be 1000 characters or less')
      .required('Product description is required'),
    cost: Yup.number()
      .min(0.01, 'Cost must be greater than 0')
      .required('Product cost is required'),
    stocks: Yup.number()
      .min(0, 'Stock cannot be negative')
      .integer('Stock must be a whole number')
      .required('Product stock is required'),
    categoryIds: Yup.array()
      .min(1, 'Select at least one category')
      .required('Category selection is required'),
    hashTags: Yup.string() // Validation for hashTags
      .required("Hash Tags required")
      .max(500, 'Tags must be 500 characters or less')
      .test('valid-tags', 'Tags should be comma separated values', (value) => {
        if (!value || value.trim() === '') return true;
        // Check if it contains only valid characters (letters, numbers, commas, spaces)
        return /^[a-zA-Z0-9,\s]+$/.test(value);
      }),
    img: Yup.mixed()
      .required('Main image is required')
      .test('fileType', 'Unsupported file format', (value) => {
        if (!value) return false;
        return ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(value.type);
      })
      .test('fileSize', 'File too large (max 2MB)', (value) => {
        if (!value) return false;
        return value.size <= 2097152;
      }),
    otherImgs: Yup.array().of(
      Yup.string()
        .test('valid-url', 'Please enter a valid URL', (value) => {
          if (!value || value.trim() === '') return true;
          return urlRegex.test(value);
        })
    )
  });

  const formik = useFormik({
    initialValues: {
      name: '',
      description: '',
      cost: '',
      stocks: '',
      categoryIds: [],
      hashTags: '', // Initialize hashTags
      img: null,
      otherImgs: ['']
    },
    validationSchema,
    onSubmit: async (values) => {
      mutation.mutate(values);
    }
  });

  const handleMainImageChange = (event) => {
    const file = event.currentTarget.files[0];
    if (file) {
      formik.setFieldValue('img', file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setMainImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addImageField = () => {
    formik.setFieldValue('otherImgs', [...formik.values.otherImgs, '']);
  };

  const removeImageField = (index) => {
    const newOtherImgs = [...formik.values.otherImgs];
    newOtherImgs.splice(index, 1);
    formik.setFieldValue('otherImgs', newOtherImgs);
  };

  const handleOtherImgChange = (index, value) => {
    const newOtherImgs = [...formik.values.otherImgs];
    newOtherImgs[index] = value;
    formik.setFieldValue('otherImgs', newOtherImgs);
  };

  const removeMainImage = () => {
    formik.setFieldValue('img', null);
    setMainImagePreview(null);
  };

  if (categoriesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Add New Product</h1>
        <p className="text-gray-600 mt-1">Create a new product for your store</p>
      </div>

      <form onSubmit={formik.handleSubmit} className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        {/* Product Name */}
        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Product Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter product name"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.name && formik.errors.name
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.name}
          />
          {formik.touched.name && formik.errors.name ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.name}</div>
          ) : null}
        </div>

        {/* Product Description */}
        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Enter product description"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.description && formik.errors.description
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.description}
          />
          {formik.touched.description && formik.errors.description ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.description}</div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Product Cost */}
          <div>
            <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-1">
              Price *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                id="cost"
                name="cost"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                className={`pl-7 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                  formik.touched.cost && formik.errors.cost
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
                }`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.cost}
              />
            </div>
            {formik.touched.cost && formik.errors.cost ? (
              <div className="mt-1 text-sm text-red-600">{formik.errors.cost}</div>
            ) : null}
          </div>

          {/* Product Stock */}
          <div>
            <label htmlFor="stocks" className="block text-sm font-medium text-gray-700 mb-1">
              Stock Quantity *
            </label>
            <input
              id="stocks"
              name="stocks"
              type="number"
              min="0"
              placeholder="Enter stock quantity"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                formik.touched.stocks && formik.errors.stocks
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
              }`}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.stocks}
            />
            {formik.touched.stocks && formik.errors.stocks ? (
              <div className="mt-1 text-sm text-red-600">{formik.errors.stocks}</div>
            ) : null}
          </div>
        </div>

        {/* Product Tags */}
        <div className="mb-6">
          <label htmlFor="hashTags" className="block text-sm font-medium text-gray-700 mb-1">
            Tags (Comma Separated)
          </label>
          <input
            id="hashTags"
            name="hashTags"
            type="text"
            placeholder="e.g., electronics, gadget, wireless, premium"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.hashTags && formik.errors.hashTags
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.hashTags}
          />
          {formik.touched.hashTags && formik.errors.hashTags ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.hashTags}</div>
          ) : null}
          <p className="mt-1 text-xs text-gray-500">
            Enter relevant tags separated by commas (e.g., electronics, gadget, wireless)
          </p>
        </div>

        {/* Categories */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categories *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {categories.map((category) => (
              <div key={category.categoryId} className="flex items-center">
                <input
                  id={`category-${category.categoryId}`}
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  value={category.categoryId}
                  checked={formik.values.categoryIds.includes(category.categoryId)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      formik.setFieldValue('categoryIds', [...formik.values.categoryIds, category.categoryId]);
                    } else {
                      formik.setFieldValue(
                        'categoryIds',
                        formik.values.categoryIds.filter(id => id !== category.categoryId)
                      );
                    }
                  }}
                  onBlur={formik.handleBlur}
                />
                <label htmlFor={`category-${category.categoryId}`} className="ml-2 block text-sm text-gray-700">
                  {category.name}
                </label>
              </div>
            ))}
          </div>
          {formik.touched.categoryIds && formik.errors.categoryIds ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.categoryIds}</div>
          ) : null}
        </div>

        {/* Main Image */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Main Image *
          </label>
          
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="img"
                  className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer ${
                    formik.touched.img && formik.errors.img
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-8 h-8 mb-4 text-gray-500"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 20 16"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                      />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 2MB
                    </p>
                  </div>
                  <input
                    id="img"
                    name="img"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleMainImageChange}
                    onBlur={formik.handleBlur}
                  />
                </label>
              </div>
              {formik.touched.img && formik.errors.img ? (
                <div className="mt-1 text-sm text-red-600">{formik.errors.img}</div>
              ) : null}
            </div>

            {mainImagePreview && (
              <div className="flex-1">
                <div className="relative h-40 w-full rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={mainImagePreview}
                    alt="Main preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeMainImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-500 text-center">Main Image Preview</p>
              </div>
            )}
          </div>
        </div>

        {/* Additional Images (URLs) */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium text-gray-700">
              Additional Image URLs
            </label>
            <button
              type="button"
              onClick={addImageField}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add URL
            </button>
          </div>

          {formik.values.otherImgs.map((url, index) => (
            <div key={index} className="mb-4 flex items-start gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={`Enter image URL #${index + 1}`}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    formik.touched.otherImgs && formik.errors.otherImgs && formik.errors.otherImgs[index]
                      ? 'border-red-500 focus:ring-red-200'
                      : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
                  }`}
                  value={url}
                  onChange={(e) => handleOtherImgChange(index, e.target.value)}
                  onBlur={() => formik.setFieldTouched(`otherImgs[${index}]`, true)}
                />
                {formik.touched.otherImgs && formik.errors.otherImgs && formik.errors.otherImgs[index] ? (
                  <div className="mt-1 text-sm text-red-600">{formik.errors.otherImgs[index]}</div>
                ) : null}
              </div>
              {formik.values.otherImgs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImageField(index)}
                  className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          ))}
          <p className="text-xs text-gray-500 mt-2">
            Enter full image URLs. You can leave some empty if not needed.
          </p>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className={`w-full py-3 px-4 text-white font-semibold rounded-lg transition ${
            mutation.isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {mutation.isPending ? 'Saving...' : 'Save Product'}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;