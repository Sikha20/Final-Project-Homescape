"use client"
import { Show, UserButton } from '@clerk/nextjs'
import { Menu, Home } from 'lucide-react'
import Link from 'next/link'
import React, { useState, useEffect } from 'react'

function NavBar() {
    const [showMenu, setShowMenu] = useState(false);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const menu = document.getElementById('mobile-menu');
            if (menu && !menu.contains(event.target as Node)) {
                setShowMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-background shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link href={"/"}>
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center justify-center bg-primary rounded-full p-2">
                                <Home className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                            </div>
                            <span className='text-sm sm:text-xl font-bold text-primary'>Homescape</span>
                        </div>
                    </Link>

                    <div className='flex items-center space-x-4'>
                        <Link href="/admin/dashboard">
                            <button className="px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                                Admin Panel
                            </button>
                        </Link>
                        <Link href="/admin/messages">
                            <button className="px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                                Messages
                            </button>
                        </Link>

                        <Show when="signed-in">
                            <div className='flex items-center'>
                                <UserButton />
                            </div>
                        </Show>

                        <Show when="signed-out">
                            <div className='md:hidden relative' id="mobile-menu">
                                <button
                                    onClick={() => setShowMenu(!showMenu)}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                    aria-label="Menu"
                                >
                                    <Menu size={24} />
                                </button>
                                {showMenu && (
                                    <div className='absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50'>
                                        <Link href={"/sign-in"}>
                                            <div className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                                                Sign In
                                            </div>
                                        </Link>
                                        <Link href={"/sign-up"}>
                                            <div className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                                                Sign Up
                                            </div>
                                        </Link>
                                    </div>
                                )}
                            </div>
                            <div className='hidden md:flex items-center space-x-3'>
                                <Link href={"/sign-in"}>
                                    <button className="px-4 py-2 text-sm font-medium text-secondary hover:bg-gray-100 rounded-md transition-colors">
                                        Sign In
                                    </button>
                                </Link>
                                <Link href={"/sign-up"}>
                                    <button className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary/90 transition-colors">
                                        Sign Up
                                    </button>
                                </Link>
                            </div>
                        </Show>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default NavBar

