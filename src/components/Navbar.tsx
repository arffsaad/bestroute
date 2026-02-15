'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, BarChart3, Search, User, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useState, useRef, useEffect } from 'react';
import AuthModal from './AuthModal';

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const links = [
    { href: '/', label: 'Search', icon: Search },
    { href: '/dashboard', label: 'Savings', icon: BarChart3 },
  ];

  return (
    <>
      <nav className="bg-surface border-b border-border sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <MapPin className="w-5 h-5 text-primary" />
            <span>BestRoute</span>
          </Link>

          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  pathname === href
                    ? 'bg-primary text-white'
                    : 'text-muted hover:bg-surface-hover'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}

            {/* Auth section */}
            {!loading && (
              <>
                {user ? (
                  <div ref={menuRef} className="relative ml-2">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-muted hover:bg-surface-hover transition-colors"
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <span className="hidden sm:inline max-w-[120px] truncate">
                        {user.email?.split('@')[0]}
                      </span>
                    </button>

                    {showUserMenu && (
                      <div className="absolute right-0 top-full mt-1 w-56 bg-surface border border-border rounded-xl shadow-lg overflow-hidden z-50">
                        <div className="px-4 py-3 border-b border-border">
                          <p className="text-sm font-medium truncate">{user.email}</p>
                          <p className="text-xs text-muted mt-0.5">Signed in</p>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-surface-hover transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-muted" />
                          My Savings
                        </Link>
                        <button
                          onClick={() => {
                            signOut();
                            setShowUserMenu(false);
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-danger hover:bg-surface-hover transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="ml-2 px-4 py-1.5 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Sign In
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </nav>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
