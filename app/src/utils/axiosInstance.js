import axios from "axios";
import toast from "react-hot-toast";

let server_url = "http://localhost:9090/api";


// 🔹 Axios instances
const apiClient = axios.create({
  baseURL: server_url
});

const apiPublic = axios.create({
  baseURL: server_url
});

// 🔹 Attach token for private requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🔹 Response interceptor for token expiry & errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const { status, data } = error?.response || {};

    if (data?.reLogin) {
      toast.error("Session expired. Please login again.");
      
      return Promise.resolve();
    }

    return Promise.reject(error);
  }
);

// 🔹 Exported helpers
export const axiosInstance = apiClient;
export const axiosInstanceNoToken = apiPublic;

export const getErrorMessage = (error) => {
  if (!error) {
    return { message: "Something went wrong", status: 500, isBlocked: false, reLogin: false };
  }

  const status = error?.response?.status || 500;
  const isBlocked = error?.response?.data?.isBlocked || false;
  const reLogin = error?.response?.data?.reLogin || false;

  let message = "Something Went Wrong!";

  if (error?.response?.data?.message) {
    message = error.response.data.message

  } else if (error?.response?.data?.error) {
    message = error.response.data.error

  } else if (error.message === "Network Error" || !window.navigator.onLine) {
    message = "Please connect to the internet";

  } else if (error.code === "ECONNABORTED" || status === 0) {
    message = "Server not reachable. Try again later";
  }

  return { message, status, isBlocked, reLogin };
};

