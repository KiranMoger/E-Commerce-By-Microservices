import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { BrowserRouter,Routes,Route } from "react-router-dom"
import Home from './pages/Home';
import SellerSignUp from './pages/seller/SignUp';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import SellerSignIn from './pages/seller/SignIn';
import SellerApp from './components/seller/SellerApp';
import SellerDashboard from './pages/seller/Dashboard';
import SellerAddproduct from './pages/seller/Addproduct';
import SellerProducts from './pages/seller/Products';
import AdminApp from './components/admin/AdminApp';
import AdminDashboard from './pages/admin/Home'
import AddCategory from './pages/admin/AddCategory';
import AllCategories from './pages/admin/AllCategories';
import AdminProducts from './pages/admin/Products';
import AdminAddProduct from './pages/admin/AddProduct';
import AdminProduct from './pages/admin/Product';
import AdminSellers from './pages/admin/Sellers';
import AdminCustomers from './pages/admin/Customer';
import SellerProduct from './pages/seller/Product';
import CustomerSignUp from './pages/customer/SignUp';
import MainPage from './pages/customer/MainPage';
import Banners from './pages/admin/Banners';
import AddBanner from './pages/admin/AddBanner';
import CustomerProducts from './pages/customer/Products';
import CustomerProduct from './pages/customer/Product';
import CustomerCart from './pages/customer/Cart';
import CustomerOrders from './pages/customer/Orders';
import SellerOrders from './pages/seller/Orders';
import AdminCoupons from './pages/admin/Coupons';
import AddCoupon from './pages/admin/AddCoupon';
import Reviews from './pages/admin/Reviews';


const queryCLient=  new QueryClient();

const App = () => {
  return (
    <>
      <QueryClientProvider client={queryCLient}>
         
         <BrowserRouter>
           
           <Routes>
              
              <Route path='/' element={<Home/>}>
                <Route index element={<MainPage/>}/>
                <Route path='/products' element={<CustomerProducts/>}/>
                <Route path='/product' element={<CustomerProduct/>}/>
                <Route path='/cart' element={<CustomerCart/>}/>
                <Route path='/orders' element={<CustomerOrders/>}/>
              </Route>
              <Route path='/seller/signup' element={<SellerSignUp/>}/>
              <Route path='/customer/signup' element={<CustomerSignUp/>}/>
              <Route path='/signin' element={<SellerSignIn/>}/>

              <Route path='/seller' element={<SellerApp/>}>

                <Route index element={<SellerDashboard/>}/>

                <Route path='/seller/product/add' element={<SellerAddproduct/>}/>
                <Route path='/seller/products' element={<SellerProducts/>}/>
                <Route path='/seller/product' element={<SellerProduct/>}/>
                <Route path='/seller/orders' element={<SellerOrders/>}/>

              </Route>

              <Route path='/admin' element={<AdminApp/>}>

                <Route index element={<AdminDashboard/>}/>

                <Route path='/admin/category/add' element={<AddCategory/>}/>
                <Route path='/admin/categories' element={<AllCategories/>}/>
                <Route path='/admin/products' element={<AdminProducts/>}/>
                <Route path='/admin/product/add' element={<AdminAddProduct/>}/>
                <Route path='/admin/product' element={<AdminProduct/>}/>
                <Route path='/admin/sellers' element={<AdminSellers/>}/>
                <Route path='/admin/customers' element={<AdminCustomers/>}/>
                <Route path='/admin/banners' element={<Banners/>}/>
                <Route path='/admin/banner/add' element={<AddBanner/>}/>
                <Route path='/admin/coupons' element={<AdminCoupons/>}/>
                <Route path='/admin/coupon/add' element={<AddCoupon/>}/>
                <Route path='/admin/reviews' element={<Reviews/>}/>

              </Route>

           </Routes>

         </BrowserRouter>
         <ReactQueryDevtools initialIsOpen={false} />

         <Toaster/>

      </QueryClientProvider>
      
    </>
  )
}

export default App
