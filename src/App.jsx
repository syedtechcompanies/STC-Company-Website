import React from 'react'
import AppRoutes from './routes/AppRoutes'
import { ToastContainer } from "react-toastify";
import { PublicImagesProvider } from "./components/common/PublicImagesProvider.jsx";

const App = () => {


  return (
    <PublicImagesProvider>
      <AppRoutes />

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="dark"
      />
    </PublicImagesProvider>
  )
}

export default App
