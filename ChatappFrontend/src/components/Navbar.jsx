import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { LogOut, Settings, User } from 'lucide-react';
import logo from '../assets/chat.png'

const Navbar = () => {
  const { logout, authUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Kapag WALANG user (hindi naka-login)
  if (!authUser) {
    return (
      <header>
        <div className="bg-base-100 border-b border-base-300 fixed w-full top-0 z-40">
          <div className="container mx-auto px-4 h-16">
            <div className="flex items-center h-full">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="text-lg font-bold">ChatTayo</h1>
              </Link>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Kapag MAY user (naka-login) - Dito lalabas ang Settings, Profile, Logout
  return (
    <header>
      <div className="bg-base-100 border-b border-base-300 fixed w-full top-0 z-40 backdrop-blur-lg bg-base-100/80">
        <div className="container mx-auto px-4 h-16">
          <div className="flex items-center justify-between h-full">
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-all">
              <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <h1 className="text-lg font-bold">ChatTayo</h1>
            </Link>

            {/* ITO ANG MAG-DIDISPLAY PAG NAKA-LOGIN */}
            <div className="flex items-center gap-2">
              <Link
                to="/settings"
                className="btn btn-sm gap-2 transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </Link>

              <Link to="/profile" className="btn btn-sm gap-2">
                <User className="size-5" />
                <span className="hidden sm:inline">Profile</span>
              </Link>

              <button 
                className="btn btn-sm gap-2" 
                onClick={handleLogout}
              >
                <LogOut className="size-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;