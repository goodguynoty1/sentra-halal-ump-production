import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
// @ts-ignore
import logoPng from "../icon.png";
import {
  Menu,
  X,
  Landmark,
  ShieldCheck,
  LogIn,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const navLinks = [
    { name: "Beranda", path: "/" },
    { name: "Profil", path: "/profil" },
    { name: "Pelatihan", path: "/pelatihan" },
    { name: "Berita", path: "/berita" },
    { name: "Kontak", path: "/contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      id="app-navbar"
      className="bg-white text-slate-800 shadow-sm sticky top-0 z-50 transition-all duration-200 border-b border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className=" p-2 rounded-xl flex items-center justify-center">
                <img
                  src={logoPng}
                  alt="Logo"
                  className="h-10 w-10 object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="leading-tight">
                <span className="block font-heading text-base sm:text-lg font-black tracking-tight text-[#003da5] group-hover:text-blue-850 transition-colors">
                  SENTRA HALAL <span className="text-gold-deep">UMP</span>
                </span>
                <span className="block font-mono text-[9px] sm:text-[10px] text-slate-400 tracking-widest font-medium uppercase -mt-0.5">
                  Universitas Muhammadiyah Purwokerto
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 ${
                  isActive(link.path)
                    ? "text-[#003da5] border-b-2 border-[#003da5] rounded-none pb-0.5"
                    : "text-slate-500 hover:text-[#003da5] hover:bg-slate-50"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="h-5 w-[1px] bg-slate-200 mx-2"></div>

            {isAuthenticated ? (
              <Link
                to="/admin/dashboard"
                className="flex items-center gap-1.5 bg-[#003da5] hover:bg-[#003da5]/90 text-white font-bold px-5 py-2.5 rounded-full text-xs transition-all hover:scale-105 shadow-sm"
              >
                <LayoutDashboard className="h-3.8 w-3.8" />
                <span>Panel Admin</span>
              </Link>
            ) : (
              <Link
                to="/admin/login"
                className="flex items-center gap-1.5 border border-slate-200 hover:border-[#003da5] bg-white hover:bg-[#003da5] text-slate-600 hover:text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all"
              >
                <LogIn className="h-3.8 w-3.8 text-[#003da5] group-hover:text-white" />
                <span>Portal Admin</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <X className="block h-5 w-5" />
              ) : (
                <Menu className="block h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 animate-fadeIn">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-sm font-semibold ${
                  isActive(link.path)
                    ? "text-[#003da5] bg-slate-50 border-l-4 border-[#003da5]"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-slate-100 my-2 pt-2 px-3">
              {isAuthenticated ? (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 bg-[#003da5] text-white p-3 rounded-md text-center font-bold text-xs shadow-sm"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Panel Admin</span>
                </Link>
              ) : (
                <Link
                  to="/admin/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 border border-slate-200 text-slate-600 p-3 rounded-md text-center font-semibold text-xs hover:bg-[#003da5] hover:text-white"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Portal Admin</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
