import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { Server, Menu, X } from 'lucide-react';

const PublicNavbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${
      isScrolled
        ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50'
        : 'bg-white shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="relative">
                <div className="absolute -inset-1 bg-blue-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <span className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">
                EasyShell
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8">
              <Link
                href="/"
                className="text-gray-700 hover:text-blue-700 font-medium transition-all duration-300 relative group px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                Home
                <span className="absolute -bottom-1 left-3 w-0 h-0.5 bg-blue-600 group-hover:w-[calc(100%-1.5rem)] transition-all duration-300"></span>
              </Link>
              <Link
                href="/about"
                className="text-gray-700 hover:text-blue-700 font-medium transition-all duration-300 relative group px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                À propos
                <span className="absolute -bottom-1 left-3 w-0 h-0.5 bg-blue-600 group-hover:w-[calc(100%-1.5rem)] transition-all duration-300"></span>
              </Link>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-blue-700 font-medium transition-all duration-300 relative group px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                Contact
                <span className="absolute -bottom-1 left-3 w-0 h-0.5 bg-blue-600 group-hover:w-[calc(100%-1.5rem)] transition-all duration-300"></span>
              </Link>
              <Link
                href="/login"
            className="relative px-6 py-2 bg-black text-white font-medium rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-lg group"
              >
            <span className="relative z-10 flex items-center">
                Connexion
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
           <Link
            href="/register"
            className="relative px-6 py-2 bg-black text-white font-medium rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-lg group"
            >
            <span className="relative z-10 flex items-center">
                Inscription
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>


            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative p-2 text-gray-700 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-300 group"
            >
              <div className="w-6 h-6 relative">
                <Menu className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${
                  isOpen ? 'rotate-180 opacity-0' : 'rotate-0 opacity-100'
                }`} />
                <X className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${
                  isOpen ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0'
                }`} />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden transition-all duration-300 ease-in-out ${
          isOpen
            ? 'max-h-80 opacity-100 visible'
            : 'max-h-0 opacity-0 invisible'
        } overflow-hidden`}>
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white/95 backdrop-blur-md border-t border-gray-200/50">
            {[
              { name: 'Home', href: '/' },
              { name: 'À propos', href: '/about' },
              { name: 'Contact', href: '/contact' },
              { name: 'Connexion', href: '/login' }
            ].map((item, index) => (
              <Link
                key={item.name}
                href={item.href}
                className={`block px-4 py-3 text-gray-700 hover:text-blue-700 hover:bg-blue-50 rounded-lg font-medium transition-all duration-300 transform hover:translate-x-2 ${
                  isOpen ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
                }`}
                style={{ transitionDelay: `${index * 50}ms` }}
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/register"
              className={`block px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 mt-2 ${
                isOpen ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
              }`}
              style={{ transitionDelay: '200ms' }}
              onClick={() => setIsOpen(false)}
            >
              Inscription
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavbar;
