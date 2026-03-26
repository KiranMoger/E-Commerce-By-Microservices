import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const AddCategory = () => {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetForm,setResetForm] = useState(false);

  // Form validation schema
  const validationSchema = Yup.object({
    name: Yup.string()
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name must be 50 characters or less')
      .required('Category name is required'),
    image: Yup.mixed()
      .required('Image is required')
      .test('fileType', 'Unsupported file format', (value) => {
        if (!value) return true; // Skip validation if no file (handled by required)
        return ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(value.type);
      })
      .test('fileSize', 'File too large (max 2MB)', (value) => {
        if (!value) return true; // Skip validation if no file
        return value.size <= 2097152; // 2MB in bytes
      })
  });


  const mutation = useMutation({
    mutationKey:["add-categoery"],
    mutationFn:async(data)=>{
      const response = await axiosInstance.post("/category/secure/",data);
      return response.data;
    },
    onSuccess:()=>{
      toast.success("New Category Added Successfully");
      formik.resetForm();
      setImagePreview(null)
    },
    onError:(error)=>{
      const {message} = getErrorMessage(error);
      toast.error(message)
    }
  })

  const formik = useFormik({
    initialValues: {
      name: '',
      image: null
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
        const formData = new FormData();
        formData.append('name', values.name);
        formData.append('img', values.image);
         mutation.mutate(formData);
    }
  });

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0];
    if (file) {
      formik.setFieldValue('image', file);
      
      // Create image preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    formik.setFieldValue('image', null);
    setImagePreview(null);
  };

  return (
    <div key={resetForm} className="max-w-2xl mx-auto p-4 md:p-6 bg-white h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Add New Category</h1>
        <p className="text-gray-600 mt-1">Create a new product category for your store</p>
      </div>

      <form onSubmit={formik.handleSubmit} className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Category Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter category name"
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

        <div className="mb-6">
          <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
            Category Image
          </label>
          
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="image"
                  className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer ${
                    formik.touched.image && formik.errors.image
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
                    id="image"
                    name="image"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                    onBlur={formik.handleBlur}
                  />
                </label>
              </div>
              {formik.touched.image && formik.errors.image ? (
                <div className="mt-1 text-sm text-red-600">{formik.errors.image}</div>
              ) : null}
            </div>

            {imagePreview && (
              <div className="flex-1">
                <div className="relative h-40 w-full rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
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
                <p className="mt-2 text-xs text-gray-500 text-center">Image Preview</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/admin/categories')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {mutation.isPending ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding...
              </>
            ) : (
              'Add Category'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddCategory;