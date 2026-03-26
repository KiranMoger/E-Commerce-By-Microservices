import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import { axiosInstanceNoToken, getErrorMessage } from '../../utils/axiosInstance';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShoppingBag, FiUser, FiShield } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const SignIn = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationKey: ["user", "signin"],
    mutationFn: async (values) => {
      const response = await axiosInstanceNoToken.post("/auth/signin", values);
      return response.data;
    },
    onSuccess: (result) => {
      const { token, role } = result?.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      toast.success(`Welcome back! Successfully signed in as ${role.toLowerCase()}.`);

      setTimeout(() => {
        if (role === "SELLER") {
          navigate("/seller");
        } else if (role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/"); // Default route for customers
        }
      }, 1000);
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    }
  });

  // Formik setup with Yup validation
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
      password: Yup.string()
        .required('Password is required'),
    }),
    onSubmit: (values) => {
      mutation.mutate(values);
    },
  });

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="md:flex">
          <div className="hidden md:block md:w-2/5 bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white">
            <div className="flex flex-col justify-between h-full">
              <div>
                <h1 className="text-2xl font-bold mb-4">Welcome Back!</h1>
                <p className="mb-8 opacity-90">
                  Sign in to access your account and manage your experience.
                </p>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="bg-blue-500 bg-opacity-25 p-2 rounded-full mr-3 mt-1">
                      <FiUser className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-medium">Customer Access</h3>
                      <p className="text-sm opacity-80">Browse products, track orders, and manage your profile</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-blue-500 bg-opacity-25 p-2 rounded-full mr-3 mt-1">
                      <FiShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-medium">Seller Portal</h3>
                      <p className="text-sm opacity-80">Manage products, track sales, and grow your business</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-blue-500 bg-opacity-25 p-2 rounded-full mr-3 mt-1">
                      <FiShield className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-medium">Admin Dashboard</h3>
                      <p className="text-sm opacity-80">Manage users, monitor platform activity, and configure settings</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-blue-400 border-opacity-30">
                <div className="bg-blue-700 bg-opacity-25 p-4 rounded-lg">
                  <p className="text-sm italic opacity-90">"This platform provides a seamless experience for all types of users with appropriate access controls."</p>
                  <p className="text-sm font-medium mt-2">- Platform Team</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="md:w-3/5 py-10 px-8 sm:px-10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <FiUser className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Account Sign In</h2>
              <p className="mt-2 text-gray-600">Access your account with your credentials</p>
            </div>

            <form className="space-y-5" onSubmit={formik.handleSubmit}>
              <div className="relative">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="pl-10 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.email}
                    placeholder="your.email@example.com"
                  />
                </div>
                {formik.touched.email && formik.errors.email ? (
                  <div className="text-red-500 text-xs mt-1 flex items-center">
                    <span className="ml-1">{formik.errors.email}</span>
                  </div>
                ) : null}
              </div>

              <div className="relative">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ">
                    <FiLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="pl-10 pr-10 appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.password}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center "
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <FiEye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {formik.touched.password && formik.errors.password ? (
                  <div className="text-red-500 text-xs mt-1 flex items-center">
                    <span className="ml-1">{formik.errors.password}</span>
                  </div>
                ) : null}
                
                <div className="text-right mt-2">
                  <a href="#" className="text-sm text-blue-600 hover:text-blue-500">
                    Forgot password?
                  </a>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 transition-colors duration-200"
                >
                  {mutation.isPending ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In to Your Account
                      <FiArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
            
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-center text-sm text-gray-600">
                Don't have an account?{' '}
                <span onClick={() => { navigate("/signup") }} className="font-medium cursor-pointer text-blue-600 hover:text-blue-500">
                  Sign up here
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;