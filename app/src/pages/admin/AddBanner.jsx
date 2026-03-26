import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { axiosInstance, getErrorMessage } from '../../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const BannerForm = () => {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);

  const mutation = useMutation({
    mutationKey: ["admin", "new-banner"],
    mutationFn: async (values) => {
      const response = await axiosInstance.post('/banner/secure/', values);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner Created Successfully");
      navigate('/admin/banners');
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    }
  });

  const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;

  const validationSchema = Yup.object({
    title: Yup.string()
      .min(2, 'Title must be at least 2 characters')
      .max(100, 'Title must be 100 characters or less')
      .required('Title is required'),
    subTitle: Yup.string()
      .min(2, 'Subtitle must be at least 2 characters')
      .max(200, 'Subtitle must be 200 characters or less')
      .required('Subtitle is required'),
    description: Yup.string()
      .min(10, 'Description must be at least 10 characters')
      .max(500, 'Description must be 500 characters or less')
      .required('Description is required'),
    buttonName: Yup.string()
      .min(1, 'Button name must be at least 1 character')
      .max(50, 'Button name must be 50 characters or less')
      .required('Button name is required'),
    openLink: Yup.string()
      .required('Open link is required'),
    imageUrl: Yup.string()
      .url('Please enter a valid image URL')
      .required('Image URL is required')
  });

  const formik = useFormik({
    initialValues: {
      title: '',
      subTitle: '',
      description: '',
      buttonName: '',
      openLink: '',
      imageUrl: ''
    },
    validationSchema,
    onSubmit: async (values) => {
      mutation.mutate(values);
    }
  });

  const handleImageUrlChange = (e) => {
    formik.handleChange(e);
    setImagePreview(e.target.value);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Create New Banner</h1>
        <p className="text-gray-600 mt-1">Add a new banner to display on the homepage</p>
      </div>

      <form onSubmit={formik.handleSubmit} className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        {/* Banner Title */}
        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Banner Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="Enter banner title"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.title && formik.errors.title
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.title}
          />
          {formik.touched.title && formik.errors.title ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.title}</div>
          ) : null}
        </div>

        {/* Banner Subtitle */}
        <div className="mb-6">
          <label htmlFor="subTitle" className="block text-sm font-medium text-gray-700 mb-1">
            Subtitle *
          </label>
          <input
            id="subTitle"
            name="subTitle"
            type="text"
            placeholder="Enter banner subtitle"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.subTitle && formik.errors.subTitle
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.subTitle}
          />
          {formik.touched.subTitle && formik.errors.subTitle ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.subTitle}</div>
          ) : null}
        </div>

        {/* Banner Description */}
        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            placeholder="Enter banner description"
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
          {/* Button Name */}
          <div>
            <label htmlFor="buttonName" className="block text-sm font-medium text-gray-700 mb-1">
              Button Text *
            </label>
            <input
              id="buttonName"
              name="buttonName"
              type="text"
              placeholder="Enter button text"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                formik.touched.buttonName && formik.errors.buttonName
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
              }`}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.buttonName}
            />
            {formik.touched.buttonName && formik.errors.buttonName ? (
              <div className="mt-1 text-sm text-red-600">{formik.errors.buttonName}</div>
            ) : null}
          </div>

          {/* Open Link */}
          <div>
            <label htmlFor="openLink" className="block text-sm font-medium text-gray-700 mb-1">
              Link URL *
            </label>
            <input
              id="openLink"
              name="openLink"
              type="text"
              placeholder="https://example.com"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                formik.touched.openLink && formik.errors.openLink
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
              }`}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.openLink}
            />
            {formik.touched.openLink && formik.errors.openLink ? (
              <div className="mt-1 text-sm text-red-600">{formik.errors.openLink}</div>
            ) : null}
          </div>
        </div>

        {/* Image URL */}
        <div className="mb-6">
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
            Image URL *
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="text"
            placeholder="https://example.com/image.jpg"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
              formik.touched.imageUrl && formik.errors.imageUrl
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
            }`}
            onChange={handleImageUrlChange}
            onBlur={formik.handleBlur}
            value={formik.values.imageUrl}
          />
          {formik.touched.imageUrl && formik.errors.imageUrl ? (
            <div className="mt-1 text-sm text-red-600">{formik.errors.imageUrl}</div>
          ) : null}
        </div>

        {/* Image Preview */}
        {imagePreview && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image Preview
            </label>
            <div className="relative h-48 w-full rounded-lg overflow-hidden border border-gray-200">
              <img
                src={imagePreview}
                alt="Banner preview"
                className="h-full w-full object-cover"
                
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Preview of the banner image. Make sure the URL is correct and accessible.
            </p>
          </div>
        )}

        {/* Banner Preview */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Banner Preview</h3>
          <div className="relative h-40 md:h-48 rounded-lg overflow-hidden">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Banner preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                <span className="text-white text-lg">Banner Image Preview</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-center items-start p-6 text-white">
              <h2 className="text-xl md:text-2xl font-bold mb-1">
                {formik.values.title || 'Banner Title'}
              </h2>
              <p className="text-sm md:text-base mb-2">
                {formik.values.subTitle || 'Banner subtitle will appear here'}
              </p>
              <p className="text-xs md:text-sm mb-3">
                {formik.values.description || 'Banner description will appear here'}
              </p>
              <button className="bg-white text-blue-600 font-semibold py-1 px-4 rounded text-sm">
                {formik.values.buttonName || 'Button'}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            This is how your banner will appear on the homepage.
          </p>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className={`px-6 py-2 text-white font-medium rounded-lg transition ${
              mutation.isPending 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {mutation.isPending ? 'Creating...' : 'Create Banner'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BannerForm;