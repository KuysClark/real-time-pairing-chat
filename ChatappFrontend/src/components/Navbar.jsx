import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { MessageSquare, LogOut, Settings, User } from 'lucide-react';

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  // Check kung verified ang user (assuming may isVerified property)
  const isVerified = authUser?.isVerified === true;

  return (
    <header>
      <div className="bg-base-100 border-b border-base-300 fixed w-full top-0 z-40 backdrop-blur-lg bg-base-100/80">
        <div className="container mx-auto px-4 h-16">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-all">
                <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <h1 className="text-lg font-bold">ChatTayo</h1>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {/* Settings - Ipakita lang kung verified ang user */}
              {isVerified && (
                <Link
                  to="/settings"
                  className="btn btn-sm gap-2 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Settings</span>
                </Link>
              )}

              {/* Profile at Logout - Ipakita lang kung verified ang user */}
              {isVerified && (
                <>
                  <Link to="/profile" className="btn btn-sm gap-2">
                    <User className="size-5" />
                    <span className="hidden sm:inline">Profile</span>
                  </Link>

                  <button className="flex gap-2 items-center" onClick={logout}>
                    <LogOut className="size-5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              )}

              {/* Kung hindi verified pero may authUser (nasa verify page) - wala ipapakita */}
              {authUser && !isVerified && (
                <span className="text-sm text-base-content/60">
                  (Please verify your email)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;