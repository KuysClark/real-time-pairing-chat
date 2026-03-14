import React, { useState } from 'react'
import { useAuthStore } from "../store/useAuthStore";
import {Mail, Lock, Eye, EyeOff, Loader2} from "lucide-react"
import { Link, useNavigate } from "react-router-dom"; 
import toast from "react-hot-toast"
import AuthImagePattern from "../components/AuthImagePattern";
import logo from '../../src/assets/chat.png';

const LogInPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({
    "email":"",
    "password":""
  })

  const navigate = useNavigate();
  const {login, isLoggingIn} = useAuthStore();

  const validateForm = () => {
     if (!loginData.email.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (!loginData.password) {
      toast.error("Password is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const backendData = {
      email: loginData.email,
      password: loginData.password
    }

    console.log('📤 login data to backend:', {...backendData, password: "*****"})
  
    try {
      const result = await login(backendData);
      console.log('✅ Login response:', result);
      
      // ✅ SUCCESS - verified user, may token na
      toast.success('Login successful!');
      navigate("/");
 
    } catch (error) {
      console.log('❌ Login failed:', error);
      console.log('❌ Error status:', error.response?.status);
      console.log('❌ Error data:', error.response?.data);
      
      // 🔴 CHECK KUNG 403 - UNVERIFIED ACCOUNT
      if (error.response?.status === 403) {
        console.log('✅ 403 detected - Account not verified');
        
        // I-save ang email para sa verify page
        localStorage.setItem('pendingVerificationEmail', loginData.email);
        console.log('✅ Email saved:', loginData.email);
        
        // Ipakita ang specific message
        toast.error(error.response?.data?.message || 'Please verify your email first');
        
        // I-redirect sa verify page
        console.log('🔄 Redirecting to /verify...');
        navigate("/verify");
      } 
      // IBA PANG ERROR (wrong password, etc)
      else {
        toast.error(error.response?.data?.message || 'Login failed. Please try again.');
      }
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* left side - main login */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <h1 className="text-2xl font-bold mt-2">Welcome to ChatTayo!</h1>
              <p className="text-base-content/60">
                Log in to start chatting, share ideas, and connect with people.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Email</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                  <Mail className="size-5 text-base-content/40" />
                </div>
                <input
                  type="email"
                  className="input input-bordered w-full pl-10"
                  placeholder="e.g you@example.com"
                  value={loginData.email}
                  onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Password</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                  <Lock className="size-5 text-base-content/40" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className="input input-bordered w-full pl-10"
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={(e) =>
                        setLoginData({ ...loginData, password: e.target.value })
                      }
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="size-5 text-base-content/40" />
                  ) : (
                    <Eye className="size-5 text-base-content/40" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            <button type='submit' className="btn btn-primary w-full" disabled={isLoggingIn}>
              {isLoggingIn ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Don't have an account?{" "}
              <Link to='/signup' className="link link-primary">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right side */}
      <AuthImagePattern 
        title="Join our community"
        subtittle="Connect with friends, share moments, and stay in touch!"
      />
    </div>
  );
};

export default LogInPage;