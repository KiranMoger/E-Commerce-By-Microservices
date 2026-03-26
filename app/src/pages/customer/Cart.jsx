import React, { useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance, getErrorMessage } from "../../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  FaShoppingBag,
  FaTrash,
  FaPlus,
  FaMinus,
  FaArrowLeft,
  FaTruck,
  FaShieldAlt,
  FaCheckCircle,
  FaTag,
  FaArrowRight,
} from "react-icons/fa";

// Load Stripe with your public key
const stripePromise = loadStripe(
  "pk_test_51S8yIJ5tL0xX6PVvaczzGMv772tZLVHCVHOVekSXwY8faCod32anXXk9pIhkjejW995AD8hnNkgJkrxexRMKv8Hv00fQIZlLYe"
);

// Order Creation Animation Component
const OrderCreationAnimation = ({ isOpen, orderData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 relative overflow-hidden shadow-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-yellow-50 opacity-60"></div>

        {/* Animated progress bar */}
        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-orange-500 to-yellow-500 animate-progress"></div>

        <div className="relative z-10 flex flex-col items-center">
          {/* Animated checkmark */}
          <div className="relative mb-6">
            <div className="h-24 w-24 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full flex items-center justify-center shadow-lg">
              <div className="h-16 w-16 bg-gradient-to-br from-orange-200 to-yellow-200 rounded-full flex items-center justify-center animate-pulse shadow-inner">
                <FaCheckCircle className="h-10 w-10 text-orange-500 animate-bounce" />
              </div>
            </div>

            {/* Floating particles */}
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute h-2 w-2 bg-orange-400 rounded-full animate-float"
                style={{
                  top: `${Math.random() * 60 + 20}%`,
                  left: `${Math.random() * 60 + 20}%`,
                  animationDelay: `${i * 0.2}s`,
                }}
              ></div>
            ))}
          </div>

          {/* Text content */}
          <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">
            Creating Your Order
          </h3>
          <p className="text-gray-600 text-center mb-6">
            Please wait while we process your order
          </p>

          {/* Animated dots */}
          <div className="flex space-x-2 mb-6">
            <div className="h-2 w-2 bg-orange-500 rounded-full animate-bounce"></div>
            <div
              className="h-2 w-2 bg-orange-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            ></div>
            <div
              className="h-2 w-2 bg-orange-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
          </div>

          {/* Order summary preview */}
          <div className="w-full bg-white rounded-xl p-4 border border-orange-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 font-medium">Order Total</span>
              <span className="font-bold text-orange-600 text-lg">
                ${orderData?.total?.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">
                {orderData?.items?.length} items
              </span>
              <span className="text-gray-500">
                {orderData?.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : "Card Payment"}
              </span>
            </div>
          </div>
        </div>

        {/* CSS for animations */}
        <style>{`
          @keyframes progress {
            0% { width: 0%; }
            100% { width: 100%; }
          }
          .animate-progress {
            animation: progress 2s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0) translateX(0); opacity: 1; }
            50% { transform: translateY(-10px) translateX(5px); opacity: 0.7; }
          }
          .animate-float {
            animation: float 3s ease-in-out infinite;
          }
        `}</style>
      </div>
    </div>
  );
};

// Payment Method Selection Component
const PaymentMethodSelection = ({ orderData, onCancel, onProceed }) => {
  const [selectedMethod, setSelectedMethod] = useState("stripe");

  const handleSubmit = (e) => {
    e.preventDefault();
    onProceed({
      ...orderData,
      paymentMethod: selectedMethod,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Select Payment Method
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div
              className={`flex items-center p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                selectedMethod === "stripe"
                  ? "border-orange-500 bg-orange-50 shadow-lg"
                  : "border-gray-200 hover:border-orange-300 hover:shadow-md"
              }`}
              onClick={() => setSelectedMethod("stripe")}
            >
              <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center mr-4 ${
                selectedMethod === "stripe" 
                  ? "border-orange-500 bg-orange-500" 
                  : "border-gray-300"
              }`}>
                {selectedMethod === "stripe" && (
                  <div className="h-3 w-3 rounded-full bg-white"></div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-lg font-semibold text-gray-800 cursor-pointer">
                  Credit/Debit Card
                </label>
                <p className="text-gray-600 text-sm mt-1">
                  Secure payment via Stripe
                </p>
              </div>
              <div className="w-12 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                Card
              </div>
            </div>

            <div
              className={`flex items-center p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                selectedMethod === "cod"
                  ? "border-orange-500 bg-orange-50 shadow-lg"
                  : "border-gray-200 hover:border-orange-300 hover:shadow-md"
              }`}
              onClick={() => setSelectedMethod("cod")}
            >
              <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center mr-4 ${
                selectedMethod === "cod" 
                  ? "border-orange-500 bg-orange-500" 
                  : "border-gray-300"
              }`}>
                {selectedMethod === "cod" && (
                  <div className="h-3 w-3 rounded-full bg-white"></div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-lg font-semibold text-gray-800 cursor-pointer">
                  Cash on Delivery
                </label>
                <p className="text-gray-600 text-sm mt-1">
                  Pay when you receive your order
                </p>
              </div>
              <div className="w-12 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                COD
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-8">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300 font-medium"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg"
            >
              Continue to Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Shipping Form Component
const ShippingForm = ({ orderData, onCancel, onProceed }) => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate form
    if (
      !formData.name ||
      !formData.mobile ||
      !formData.address ||
      !formData.city ||
      !formData.state ||
      !formData.zipCode
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    // Add shipping details to order data and proceed
    onProceed({
      ...orderData,
      shipping: {
        ...formData,
        cost: 5.0, // Shipping cost
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 shadow-2xl border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Shipping Details
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mobile Number *
              </label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter your mobile number"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Address *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter your complete address"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter your city"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                State *
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter your state"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ZIP Code *
              </label>
              <input
                type="text"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                required
                placeholder="Enter ZIP code"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300 bg-gray-50"
                disabled
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg flex items-center"
            >
              Continue to Payment
              <FaArrowRight className="ml-2" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CheckoutForm = ({
  orderData,
  onCancel,
  onSuccess,
  clientSecret,
  paymentId,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);

  const createPaymentOrderMutation = useMutation({
    mutationKey: ["order", "payment"],
    mutationFn: async () => {
      const response = await axiosInstance.post("/order/secure/payment", {
        ...orderData,
        paymentId,
      });

      return response.data;
    },
    onSuccess: (result) => {
      toast.success("Order placed Successfully");
      onSuccess();
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  const confirmPaymentMutation = useMutation({
    mutationKey: ["confirm-payment"],
    mutationFn: async (id) => {
      const formData = new FormData();
      formData.append("paymentIntentId", id);
      const response = await axiosInstance.post(
        "/payment/secure/confirm-payment",
        formData
      );
      return response.data;
    },
    onSuccess: (result) => {
      toast.success("Payment successful!");
      createPaymentOrderMutation.mutate();
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  useEffect(() => {
    const checkPaymentMethods = async () => {
      if (stripe && orderData) {
        const pr = stripe.paymentRequest({
          country: "US",
          currency: "usd",
          total: {
            label: "Total",
            amount: Math.round(orderData.total * 100),
          },
          requestPayerName: true,
          requestPayerEmail: true,
        });

        const canMakePayment = await pr.canMakePayment();
        setPaymentMethods(canMakePayment ? Object.keys(canMakePayment) : []);
      }
    };

    checkPaymentMethods();
  }, [stripe, orderData]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    if (!stripe || !elements) {
      setError("Stripe has not loaded yet. Please try again.");
      setProcessing(false);
      return;
    }

    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment(
        {
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/payment-success`,
          },
          redirect: "if_required",
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        confirmPaymentMutation.mutate(paymentIntent.id);
      } else {
        setError(`Payment status: ${paymentIntent.status}`);
        setProcessing(false);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 shadow-2xl border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Payment Details
        </h3>

        {clientSecret ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border border-gray-200 rounded-xl p-6 bg-gray-50">
              <PaymentElement
                options={{
                  layout: "tabs",
                  fields: {
                    billingDetails: {
                      name: "auto",
                      email: "auto",
                    },
                  },
                }}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="text-red-700 text-sm font-medium">{error}</div>
              </div>
            )}
            {message && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="text-green-700 text-sm font-medium">{message}</div>
              </div>
            )}

            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!stripe || processing}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none font-semibold shadow-lg"
              >
                {processing
                  ? "Processing..."
                  : `Pay $${orderData.total.toFixed(2)}`}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        )}
      </div>
    </div>
  );
};

// Coupon Code Input Component
const CouponCodeInput = ({ 
  onApplyCoupon, 
  appliedCoupon, 
  onRemoveCoupon,
  isLoading 
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleApply = () => {
    if (couponCode.trim()) {
      onApplyCoupon(couponCode.trim().toUpperCase());
    }
  };

  const handleRemove = () => {
    setCouponCode('');
    onRemoveCoupon();
  };

  return (
    <div className="border-t border-gray-200 pt-6 mt-6">
      {!appliedCoupon ? (
        <div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center text-orange-600 hover:text-orange-700 transition-colors font-medium text-sm"
          >
            <FaTag className="mr-2" />
            {isExpanded ? 'Hide Coupon Code' : 'Apply Coupon Code'}
          </button>
          
          {isExpanded && (
            <div className="mt-4 flex space-x-3">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                disabled={isLoading}
              />
              <button
                onClick={handleApply}
                disabled={!couponCode.trim() || isLoading}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-semibold shadow-lg"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                ) : (
                  'Apply'
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center">
            <FaCheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <span className="text-green-700 font-semibold">{appliedCoupon.code}</span>
              <span className="text-green-600 text-sm ml-2 font-medium">-${appliedCoupon.discountAmount.toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-red-500 hover:text-red-700 transition-colors p-1 rounded-lg hover:bg-red-50"
          >
            <FaTrash className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

const Cart = () => {
  const queryClient = useQueryClient();
  const [localCart, setLocalCart] = useState([]);
  const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);
  const [showShippingForm, setShowShippingForm] = useState(false);
  const [showPaymentMethodSelection, setShowPaymentMethodSelection] =
    useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showOrderAnimation, setShowOrderAnimation] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const navigate = useNavigate();

  const { userId: USER_ID } = queryClient.getQueryData([
    "customer",
    "profile",
  ])?.data;

  const { data: RESULT, isLoading: RESULT_LOADING } = useQuery({
    queryKey: ["customer", "cart"],
    queryFn: async () => {
      const response = await axiosInstance.get("/cart/secure/");
      return response.data;
    },
  });

  // Mutation for verifying coupon code
  const verifyCouponMutation = useMutation({
    mutationKey: ["verify-coupon"],
    mutationFn: async (couponCode) => {
      const formData = new FormData();
      formData.append("code",couponCode);
      const response = await axiosInstance.post("/coupon/secure/verify", formData);
      return response.data;
    },
    onSuccess: (data) => {
      const couponData = data?.data;
      if (couponData) {
        setAppliedCoupon(couponData);
        toast.success(`Coupon applied successfully! Discount: $${couponData.discountAmount}`);
      }
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message || "Invalid coupon code");
    },
  });

  useEffect(() => {
    if (RESULT?.data?.data) {
      const data = RESULT?.data?.data;
      setLocalCart(
        data.data.map((item) => ({
          ...item,
          quantity: item.quantity || 1,
        }))
      );
    }
  }, [RESULT]);

  // Calculate total amount
  const calculateTotal = () => {
    return CART_LIST.reduce((total, item) => {
      return total + item.product.cost * (item.quantity || 1);
    }, 0);
  };

  // Calculate final total with coupon discount
  const calculateFinalTotal = () => {
    const subtotal = calculateTotal();
    const shipping = 5.0;
    const tax = subtotal * 0.08;
    const totalBeforeDiscount = subtotal + shipping + tax;
    
    if (appliedCoupon) {
      const discount = appliedCoupon.discountAmount;
      const finalTotal = Math.max(0, totalBeforeDiscount - discount);
      return {
        subtotal,
        shipping,
        tax,
        discount,
        finalTotal
      };
    }
    
    return {
      subtotal,
      shipping,
      tax,
      discount: 0,
      finalTotal: totalBeforeDiscount
    };
  };

  const CART_LIST = localCart.length > 0 ? localCart : RESULT?.data || [];

  // Handle apply coupon
  const handleApplyCoupon = (couponCode) => {
    verifyCouponMutation.mutate(couponCode);
  };

  // Handle remove coupon
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    toast.success("Coupon removed");
  };

  // Mutation for creating payment intent (for Stripe only)
  const createPaymentIntentMutation = useMutation({
    mutationKey: ["create-payment-intent"],
    mutationFn: async (orderData) => {
      const response = await axiosInstance.post(
        "/payment/secure/create-payment-intent",
        {
          amount: Math.round(orderData.total * 100),
          currency: "usd",
          description: "Order payment",
          metadata: {
            orderId: Date.now().toString(),
            items: JSON.stringify(orderData.items),
          },
          payment_method_types: ["card", "wallets"],
        }
      );
      return response.data;
    },
    onSuccess: (data) => {
      const paymentData = data?.data;
      setClientSecret(paymentData?.clientSecret);
      setPaymentId(paymentData?.id);
      setShowPaymentForm(true);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  // Mutation for creating COD order
  const createCODOrderMutation = useMutation({
    mutationKey: ["create-cod-order"],
    mutationFn: async (orderData) => {
      setShowOrderAnimation(true);
      const response = await axiosInstance.post("/order/secure/cod", {
        ...orderData,
      });
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => {
        setShowOrderAnimation(false);
        toast.success("Order placed successfully!");
        handlePaymentSuccess();
      }, 2000);
    },
    onError: (error) => {
      setShowOrderAnimation(false);
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  // Mutation for removing item from cart
  const removeItemMutation = useMutation({
    mutationFn: async (cartId) => {
      const response = await axiosInstance.delete(`/cart/secure/${cartId}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Item Removed Successfully from cart");
      queryClient.invalidateQueries(["customer", "cart"]);
    },
    onError: (error) => {
      const { message } = getErrorMessage(error);
      toast.error(message);
    },
  });

  // Handle quantity change (local state only)
  const handleQuantityChange = (id, newQuantity) => {
    if (newQuantity < 1) return;

    const updatedCart = CART_LIST.map((item) => {
      if (item.id === id) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    });

    setLocalCart(updatedCart);
  };

  // Handle item removal (API call)
  const handleRemoveItem = (cartId) => {
    removeItemMutation.mutate(cartId);
  };

  // Handle checkout confirmation
  const handleCheckoutConfirm = () => {
    setShowCheckoutConfirm(true);
  };

  // Handle proceed to shipping
  const handleProceedToShipping = () => {
    setShowCheckoutConfirm(false);

    const totals = calculateFinalTotal();
    
    // Prepare initial order data
    const initialOrderData = {
      items: CART_LIST.map((item) => ({
        quantity: item.quantity || 1,
        cartId: item.cartId,
      })),
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      tax: totals.tax,
      discount: totals.discount,
      total: totals.finalTotal,
      userId: USER_ID,
      couponId:appliedCoupon?.couponId || null,
      couponCode: appliedCoupon?.code || null,
      couponDiscount: appliedCoupon?.discountAmount || 0,
    };

    setOrderData(initialOrderData);
    setShowShippingForm(true);
  };

  // Handle shipping form submission
  const handleShippingSubmit = (orderDataWithShipping) => {
    setShowShippingForm(false);
    setOrderData(orderDataWithShipping);
    setShowPaymentMethodSelection(true);
  };

  // Handle payment method selection
  const handlePaymentMethodSelect = (orderDataWithPaymentMethod) => {
    setShowPaymentMethodSelection(false);
    setOrderData(orderDataWithPaymentMethod);

    if (orderDataWithPaymentMethod.paymentMethod === "stripe") {
      createPaymentIntentMutation.mutate(orderDataWithPaymentMethod);
    } else if (orderDataWithPaymentMethod.paymentMethod === "cod") {
      createCODOrderMutation.mutate(orderDataWithPaymentMethod);
    }
  };

  // Handle payment success
  const handlePaymentSuccess = () => {
    const orderReqBody = { ...orderData, paymentId, userId: USER_ID };

    setShowPaymentForm(false);
    setClientSecret(null);
    setPaymentId(null);
    setAppliedCoupon(null);
    queryClient.invalidateQueries(["customer", "cart"]);
    setLocalCart([]);

    navigate("/orders", { state: { orderData } });
  };

  if (RESULT_LOADING) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your cart...</p>
        </div>
      </div>
    );
  }

  const totals = calculateFinalTotal();

  return (
    <div className="min-h-screen bg-white py-8">
      {/* Order Creation Animation Modal */}
      <OrderCreationAnimation
        isOpen={showOrderAnimation}
        orderData={orderData}
      />

      {/* Checkout Confirmation Modal */}
      {showCheckoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
              Confirm Checkout
            </h3>
            <p className="text-gray-600 mb-6 text-center">
              Are you sure you want to proceed to checkout with these items?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowCheckoutConfirm(false)}
                className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleProceedToShipping}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg"
              >
                Continue to Shipping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Form */}
      {showShippingForm && orderData && (
        <ShippingForm
          orderData={orderData}
          onCancel={() => {
            setShowShippingForm(false);
            setOrderData(null);
          }}
          onProceed={handleShippingSubmit}
        />
      )}

      {/* Payment Method Selection */}
      {showPaymentMethodSelection && orderData && (
        <PaymentMethodSelection
          orderData={orderData}
          onCancel={() => {
            setShowPaymentMethodSelection(false);
            setShowShippingForm(true);
          }}
          onProceed={handlePaymentMethodSelect}
        />
      )}

      {/* Payment Form (only for Stripe) */}
      {showPaymentForm &&
        orderData &&
        clientSecret &&
        orderData.paymentMethod === "stripe" && (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm
              orderData={orderData}
              onCancel={() => {
                setShowPaymentForm(false);
                setClientSecret(null);
                setPaymentId(null);
                setShowPaymentMethodSelection(true);
              }}
              onSuccess={handlePaymentSuccess}
              clientSecret={clientSecret}
              paymentId={paymentId}
            />
          </Elements>
        )}

      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
            <p className="text-gray-600">Review your items and proceed to checkout</p>
          </div>
          <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500">
            <FaShoppingBag className="text-orange-500" />
            <span>{CART_LIST.length} items</span>
          </div>
        </div>

        {CART_LIST.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-2xl mx-auto border border-gray-100">
            <div className="w-48 h-48 mx-auto mb-8">
              <div className="relative w-full h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full flex items-center justify-center">
                  <FaShoppingBag className="h-24 w-24 text-orange-300" />
                </div>
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  Empty
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Your cart is empty
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't added any items to your cart yet. Start shopping to discover amazing products!
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate(-1)}
                className="px-8 py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg flex items-center justify-center"
              >
                <FaArrowLeft className="mr-2" />
                Continue Shopping
              </button>
              <button
                onClick={() => navigate("/products")}
                className="px-8 py-4 border border-orange-500 text-orange-500 rounded-xl hover:bg-orange-50 transition-all duration-300 font-semibold"
              >
                Browse Products
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Panel - Cart Items */}
            <div className="lg:w-2/3">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Desktop Header */}
                <div className="hidden md:grid grid-cols-12 bg-gradient-to-r from-orange-50 to-yellow-50 px-8 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-orange-100">
                  <div className="col-span-5">Product</div>
                  <div className="col-span-2 text-center">Price</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>

                {CART_LIST.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors duration-300"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 px-6 md:px-8 py-6 items-center">
                      {/* Product Info */}
                      <div
                        onClick={() =>
                          navigate(`/product?id=${item.product.productId}`)
                        }
                        className="md:col-span-5 cursor-pointer flex items-center group"
                      >
                        <div className="flex-shrink-0 h-24 w-24 rounded-xl overflow-hidden border border-gray-200 shadow-sm group-hover:shadow-md transition-all duration-300">
                          <img
                            src={item.product.mainImgUrl}
                            alt={item.product.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="ml-4 flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
                            {item.product.name}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                            {item.product.description}
                          </p>
                          <div className="mt-2 flex items-center space-x-2 text-xs text-gray-400">
                            <FaTruck className="text-green-500" />
                            <span>Free shipping</span>
                          </div>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="md:col-span-2 flex justify-center">
                        <p className="text-lg font-bold text-gray-900">
                          ${item.product.cost.toFixed(2)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="md:col-span-3 flex justify-center">
                        <div className="flex items-center border border-gray-300 rounded-xl bg-white shadow-sm">
                          <button
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                (item.quantity || 1) - 1
                              )
                            }
                            className="px-4 py-2 text-gray-600 hover:text-orange-500 hover:bg-orange-50 transition-all duration-300 rounded-l-xl"
                          >
                            <FaMinus className="h-3 w-3" />
                          </button>
                          <span className="px-4 py-2 text-gray-800 border-l border-r border-gray-300 font-semibold min-w-12 text-center">
                            {item.quantity || 1}
                          </span>
                          <button
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                (item.quantity || 1) + 1
                              )
                            }
                            className="px-4 py-2 text-gray-600 hover:text-orange-500 hover:bg-orange-50 transition-all duration-300 rounded-r-xl"
                          >
                            <FaPlus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Subtotal & Remove */}
                      <div className="md:col-span-2 flex justify-end items-center space-x-4">
                        <p className="text-lg font-bold text-orange-600">
                          $
                          {(item.product.cost * (item.quantity || 1)).toFixed(
                            2
                          )}
                        </p>
                        <button
                          onClick={() => handleRemoveItem(item.cartId)}
                          disabled={removeItemMutation.isLoading}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-300 disabled:opacity-50"
                        >
                          {removeItemMutation.isPending ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-red-500"></div>
                          ) : (
                            <FaTrash className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Continue Shopping Button */}
              <div className="mt-6">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center text-orange-600 hover:text-orange-700 transition-colors font-semibold group"
                >
                  <FaArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
                  Continue Shopping
                </button>
              </div>
            </div>

            {/* Right Panel - Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-8 border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                  Order Summary
                </h2>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 font-medium">Subtotal</span>
                    <span className="font-bold text-lg">
                      ${totals.subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 font-medium">Shipping</span>
                    <span className="font-bold text-lg">${totals.shipping.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 font-medium">Tax</span>
                    <span className="font-bold text-lg">
                      ${totals.tax.toFixed(2)}
                    </span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between items-center py-2 bg-green-50 rounded-xl p-3 border border-green-200">
                      <span className="text-green-700 font-semibold">Coupon Discount</span>
                      <span className="font-bold text-lg text-green-700">-${totals.discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="border-t border-gray-200 pt-4 mt-2 flex justify-between items-center text-xl font-bold">
                    <span className="text-gray-800">Total</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500 text-2xl">
                      ${totals.finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Coupon Code Input */}
                <CouponCodeInput
                  onApplyCoupon={handleApplyCoupon}
                  appliedCoupon={appliedCoupon}
                  onRemoveCoupon={handleRemoveCoupon}
                  isLoading={verifyCouponMutation.isPending}
                />

                <div className="mt-8">
                  <button
                    onClick={handleCheckoutConfirm}
                    className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-4 px-6 rounded-xl hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg"
                  >
                    Proceed to Checkout
                  </button>
                </div>

                <div className="mt-6 text-center text-sm text-gray-500">
                  <p className="mb-3">or</p>
                  <button
                    onClick={() => navigate(-1)}
                    className="text-orange-500 hover:text-orange-600 transition-colors font-medium"
                  >
                    Continue Shopping
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex justify-center space-x-6 text-gray-400">
                    <div className="flex flex-col items-center">
                      <FaShieldAlt className="h-6 w-6 mb-1" />
                      <span className="text-xs">Secure Payment</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <FaTruck className="h-6 w-6 mb-1" />
                      <span className="text-xs">Free Shipping</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <FaCheckCircle className="h-6 w-6 mb-1" />
                      <span className="text-xs">Quality Guarantee</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;