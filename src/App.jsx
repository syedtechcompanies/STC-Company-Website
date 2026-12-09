import React from 'react'
import AppRoutes from './routes/AppRoutes'
import { ToastContainer } from "react-toastify";

const App = () => {


  return (
    <>
      <AppRoutes />

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="dark"
      />
    </>
  )
}

export default App
