"use client";
import { Show, UserButton } from "@clerk/nextjs";
import { Home, History, Menu, X } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { usePathname } from "next/navigation";

function NavBar() {
  const [showMenu, setShowMenu] = useState(false);
  const currentRoute = usePathname();

  const getRoute = (route: string) => {
    if (route === "/dashboard") return "/create-property";
    if (route === "/create-property") return "/dashboard";
    return "/dashboard";
  };

  const getRouteLabel = (route: string) => {
    if (getRoute(route) === "/create-property") return "List Property";
    return "Browse";
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-4 sm:px-6 h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex items-center justify-center bg-[#789274] rounded-full p-2">
            <Home className="h-5 w-5 text-white" />
          </div>
          <span className="text-base sm:text-lg font-bold text-[#789274]">Homescape</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-2">
          <Link href={getRoute(currentRoute)}>
            <button className="px-4 py-2 text-sm font-semibold text-gray-600 rounded-xl hover:bg-gray-100 transition-colors">
              {getRouteLabel(currentRoute)}
            </button>
          </Link>
          <Show when="signed-in">
            <UserButton>
              <UserButton.MenuItems>
                <UserButton.Link
                  label="My Listed Properties"
                  labelIcon={<Home />}
                  href="/manage-listings"
                />
                <UserButton.Link
                  label="Rental History"
                  labelIcon={<History />}
                  href="/my-rentals"
                />
              </UserButton.MenuItems>
            </UserButton>
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in">
              <button className="px-4 py-2 text-sm font-semibold text-gray-600 rounded-xl hover:bg-gray-100 transition-colors">
                Sign In
              </button>
            </Link>
            <Link href="/sign-up">
              <button className="px-4 py-2 text-sm font-semibold bg-[#789274] text-white rounded-xl hover:bg-[#5a6d56] transition-colors">
                Sign Up
              </button>
            </Link>
          </Show>
        </div>

        {/* Mobile: UserButton + hamburger */}
        <div className="flex sm:hidden items-center gap-3">
          <Show when="signed-in">
            <UserButton>
              <UserButton.MenuItems>
                <UserButton.Link label="My Listed Properties" labelIcon={<Home />} href="/manage-listings" />
                <UserButton.Link label="Rental History" labelIcon={<History />} href="/my-rentals" />
              </UserButton.MenuItems>
            </UserButton>
          </Show>
          <Show when="signed-out">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              {showMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </Show>
        </div>
      </div>

      {/* Mobile signed-out menu */}
      {showMenu && (
        <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          <Link href={getRoute(currentRoute)} onClick={() => setShowMenu(false)}>
            <button className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">
              {getRouteLabel(currentRoute)}
            </button>
          </Link>
          <Link href="/sign-in" onClick={() => setShowMenu(false)}>
            <button className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">
              Sign In
            </button>
          </Link>
          <Link href="/sign-up" onClick={() => setShowMenu(false)}>
            <button className="w-full px-4 py-3 text-sm font-semibold bg-[#789274] text-white rounded-xl hover:bg-[#5a6d56] transition-colors text-center">
              Sign Up
            </button>
          </Link>
        </div>
      )}
    </nav>
  );
}

export default NavBar;
