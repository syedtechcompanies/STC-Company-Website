import React, { Suspense } from 'react'
import Navbar2 from './Navbar2'
import Footer from './Footer'
import Loader from '../UI/Loader'
import { Outlet } from 'react-router-dom'

const Layout = () => {
    return (
        <>
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-black focus:px-4 focus:py-2 focus:text-white"
            >
                Skip to content
            </a>

            <header>
                <Navbar2 />
            </header>

            <main id="main-content" className='w-full max-w-[1600px] mx-auto px-2 sm:px-3 lg:px-4 pb-2 overflow-x-clip'>
                {/* Suspense lives here so the navbar and footer never disappear while a page chunk loads */}
                <Suspense
                    fallback={
                        <div className="flex min-h-[70vh] items-center justify-center">
                            <Loader />
                        </div>
                    }
                >
                    <Outlet />
                </Suspense>
            </main>

            <Footer />
        </>
    )
}

export default Layout
