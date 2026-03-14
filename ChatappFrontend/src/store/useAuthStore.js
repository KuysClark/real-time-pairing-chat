import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";

export const useAuthStore = create((set) => ({
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,
    isCheckingAuth: true,
    isSendingOTP: false,
    isVerifyingOTP: false,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get('/auth/check');
            console.log('✅ CheckAuth response:', res.data);
            
            if (res.data.user) {
                set({ authUser: res.data.user });
            } else {
                set({ authUser: res.data });
            }
            
        } catch (error) {
            console.log("Error in checkAuth:", error.response?.data || error.message);
            set({ authUser: null });
            
            if (error.response?.status !== 401) {
                toast.error(error.response?.data?.message || "Auth check failed");
            }
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true, isSendingOTP: false });
        try {
            const res = await axiosInstance.post("/auth/signup", data);
            console.log('✅ Signup response:', res.data);
            
            if (res.status === 200 || res.status === 201) {
                toast.success("Account created successfully!");
                set({ isSendingOTP: true });

                try {
                    console.log('📧 Sending OTP to:', data.email);
                    const otpRes = await axiosInstance.patch("/auth/send-OTP-code", {
                        email: data.email 
                    });
                    console.log('✅ OTP sent response:', otpRes.data);

                    if (otpRes.data.success) {
                        toast.success("Verification code sent to your email!");
                    }
                } catch (otpError) {
                    console.log('❌ OTP sending error:', otpError.response?.data || otpError.message);
                } finally {
                    set({ isSendingOTP: false });
                }
                
                return { 
                    success: true, 
                    user: res.data.user || res.data,
                    message: "Account created. Please verify your email."
                };
            }
          
        } catch (error) {
            console.log('Signup error:', error.response?.data);
            toast.error(error.response?.data?.message || "Signup failed");
            throw error;
        } finally {
            set({ isSigningUp: false });
        }
    },

    sendOTP: async (email) => {
        set({ isSendingOTP: true });
        try {
            console.log('Manual OTP request for:', email);
            const res = await axiosInstance.patch("/auth/send-OTP-code", { email });
            console.log('Manual OTP response:', res.data);

            if (res.data.success) {
                toast.success("Verification code sent!");
                return res.data;
            }
        } catch (error) {
            console.log('Manual OTP error:', error.response?.data || error.message);
            toast.error(error.response?.data?.message || "Failed to send code");
            throw error;
        } finally {
            set({ isSendingOTP: false });
        }
    },

    verifyOTP: async (verificationData) => {
        set({ isVerifyingOTP: true });
        try {
            console.log('🔐 Verifying OTP for:', verificationData.email);
            
            const res = await axiosInstance.patch("/auth/verified-OTP-code", {
                email: verificationData.email,
                providedCode: verificationData.code  // 👈 DAPAT "providedCode" based sa backend mo
            });
            
            console.log('✅ Verify OTP response:', res.data);
            
            if (res.data.success) {
                toast.success("Email verified! You can now login.");
                return res.data;
            }
        } catch (error) {
            console.log('❌ Verify OTP error:', error.response?.data || error.message);
            toast.error(error.response?.data?.message || "Verification failed");
            throw error;
        } finally {
            set({ isVerifyingOTP: false });
        }
    },

login: async (data) => {
    set({ isLoggingIn: true });

    try {
        // ✅ Gumawa ng bagong request na walang headers
        const loginResponse = await axiosInstance.post("/auth/signin", data, {
            headers: {
                // Huwag magpadala ng token sa login request
                'Authorization': undefined
            }
        });
        
        console.log("✅ Signin response:", loginResponse.data);

        // ✅ Kunin ang token sa RESPONSE BODY, hindi sa cookie
        const token = loginResponse.data.token;
        
        if (token) {
            console.log("✅ Token received, saving to localStorage");
            localStorage.setItem('token', token);
            
            // ✅ Set token sa default headers for future requests
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }

        const userData = loginResponse.data.user || loginResponse.data;
        set({ authUser: userData });
        
        toast.success("Successfully logged in, welcome!");
        
        return loginResponse.data;

    } catch (error) {
        console.log("❌ signin error:", error.response?.data);
        
        // Clear token kung may nakasabit
        delete axiosInstance.defaults.headers.common['Authorization'];
        
        if (error.response?.status === 403) {
            console.log("🔴 Account not verified");
            throw error;
        } else {
            toast.error(error.response?.data?.message || "Signin failed");
            throw error;
        }

    } finally {
        set({ isLoggingIn: false });
    }
},

    logout: async () => {
        try {
            await axiosInstance.post("/auth/signout");
            // ✅ I-CLEAR ANG TOKEN
            localStorage.removeItem('token');
            delete axiosInstance.defaults.headers.common['Authorization'];
            set({ authUser: null });
            toast.success("Logged out successfully");
        } catch (error) {
            console.log('❌ Logout error:', error.response?.data || error.message);
            // I-clear pa rin kahit may error
            localStorage.removeItem('token');
            delete axiosInstance.defaults.headers.common['Authorization'];
            set({ authUser: null });
        }
    }
}));