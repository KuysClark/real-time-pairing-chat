import { useState } from "react"; // useState for dynamic variable
import { useAuthStore } from "../store/useAuthStore"; //import ang useAuthStore para magamit zustand
import { MessageSquare, User, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react"; // lucide-react for icon
import { Link, useNavigate } from "react-router-dom"; // for link and navigation
import AuthImagePattern from "../components/AuthImagePattern"; // right side image pattern
import toast from "react-hot-toast"; // hot toast for notification if success ang sending or not
import logo from '../../src/assets/chat.png'; // Import muna

const SignUpPage = () => {
  
  const [showPassword, setShowPassword] = useState(false); //ito purpose nito siya nag rereveal ng password sa feild
  
  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    password: "",
  }); //purpose naman nito is dito napupunta yung mga tinatype mo sa feild

  const navigate = useNavigate(); // initialize the navigation
  const { signup, isSigningUp } = useAuthStore(); // signup: function to register new user
                                                 // isSigningUp: loading state habang nag-s-signup
  const validateForm = () => {
    if (!formData.userName.trim()) {
      toast.error("Full name is required");//if walang name na ing input after submission, return this error
      return false;  //pluss trim why? simple spaces lang nilagay ni user, pwede na di mag trigger itong statement na to
    }
    if (!formData.email.trim()) {
      toast.error("Email is required"); // if walang email ng ing input after submission, return this error
      return false; //pluss trim why? simple spaces lang nilagay ni user, pwede na di mag trigger itong statement na to
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error("Invalid email format");
      return false;//format ng email
    }
    if (!formData.password) {
      toast.error("Password is required");
      return false;//if walang inputed password dito punta
    }
    if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&_])[A-Za-z\d@$!%*?&_]{6,}$/.test(formData.password)) {
      toast.error("Password must be at least 6 characters and contain uppercase, lowercase, number, and special character (@$!%*?&_)");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return; //purpose nito is to trigger yung validateForm
                                 // if true huwag pumasok sa statement, if false labas na sa handlesubmit

    // Remove spaces from userName for username
    const usernameForBackend = formData.userName.replace(/\s+/g, '');
    
    const backendData = {
      username: usernameForBackend,
      email: formData.email,
      password: formData.password
    }; // Data Transfer Object sa new variable, bale ito na yung data na isesend sa backend

    console.log('Sending to backend (no spaces):', {
      ...backendData,
      password: '***'
    });// i console lag ang isesend sa backend then overide ng dodot yung password, para di makita ang password sa log, for debugging purposes


    try {
      const result = await signup(backendData);
      console.log('✅ Signup successful:', result);
      
      // I-save ang email para magamit sa verification page
      localStorage.setItem('pendingVerificationEmail', formData.email);
 
      
      // Redirect to verification page (HINDI auto-login)
      navigate('/verify');
    } catch (error) {
      console.log('Signup failed:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* left side - main sign-up */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <h1 className="text-2xl font-bold mt-2">Create Account</h1>
              <p className="text-base-content/60">
                Get started with your free account
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Username</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                  <User className="size-5 text-base-content/40" />
                </div>
                <input
                  type="text"
                  className="input input-bordered w-full pl-10"
                  placeholder="e.g. Clark123"
                  value={formData.userName}
                  onChange={(e) => handleInputChange('userName', e.target.value)}
                />
              </div>
            </div>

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
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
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
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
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

            <button type='submit' className="btn btn-primary w-full" disabled={isSigningUp}>
              {isSigningUp ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-base-content/60">
              Already have an account?{" "}
              <Link to='/login' className="link link-primary">
                Sign in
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

export default SignUpPage;