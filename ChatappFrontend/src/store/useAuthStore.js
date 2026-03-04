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


    // ANG PURPOSE NG checkAuth AY MAG-VERIFY KUNG MAY NAKA-LOGIN NA USER
    //plus dahil nag rereturn siya ng data ng naka login, yung data is pweede mo gamitin for display sa front in any page since naka zustand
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
        //set true pag done na mag signup, set false sa isSendingOtp kahit naka false naman dati
        //why need gawin yan?, para nag stuck sa sa true yung Isignup, by resending ulit mag switch off siya then on pag mag sesend na ulit ng otp for loading state
        try {
            // send frontend inputed data sa backend signup
            const res = await axiosInstance.post("/auth/signup", data);

            //check response ng backend 
            console.log('✅ Signup response:', res.data);
            
            //if response ng backend is okay or success ang pag sasave sa database sa signup, like 200 or 201 at di 400 up pasok dito sa statement
            if (res.status === 200 || res.status === 201) {
                toast.success("Account created successfully!");
                
                // after signup na no error ay sending otp naman ang next, before seding otp set na natin sa true ang sending para sa loading state
                set({ isSendingOTP: true });
                

                try {
                    //log lang email ng user kung saan sesend ang otp
                    console.log('📧 Sending OTP to:', data.email);
                    
                    //triggering sendOtp controllers sa backend para gawin na sending otp
                    //sending the email inputed by user sa backend na naka object format, dahil backend expected json format
                    const otpRes = await axiosInstance.patch("/auth/send-OTP-code", {
                        email: data.email 
                    });
                    
                    //log response ng backend if successful or hindi ba ang pag sesend
                    console.log('✅ OTP sent response:', otpRes.data);
                    

                    // since ang response ng backend is { success: true, message: "Code sent" }
                    // kunin ang success=true key then lagay sa if statment para toast to notify the user na success ang sending ng otp 
                    if (otpRes.data.success) {
                        toast.success("Verification code sent to your email!");
                    }
                } catch (otpError) {
                    //dito papasok if may status na 400 up, considered error na pag 400 up na ang return kaya ma dedetect na ni catch ito
                    console.log('❌ OTP sending error:', otpError.response?.data || otpError.message);
                    console.log('Status:', otpError.response?.status);
                    // Don't show error toast para hindi mag-alala user
                    // Magre-resend naman sila sa verify page

                } finally {
                    //sa ayaw at sa gusto mo dadaluy ang flow ng code dito/ switching off ang isSending para if mag resend mag di naka default load ang load state ng sending
                    set({ isSendingOTP: false });
                }
                
                //if success at walang error trigger ang return, pero pag may error exit dont trigger this
                return { 
                    success: true, 
                    user: res.data.user || res.data,
                    message: "Account created. Please verify your email."
                };
            }
            
          
        } catch (error) {
            //if may error or 400 up return ng backend sa signup controller, pasok dito
            console.log('Signup error:', error.response?.data);
            toast.error(error.response?.data?.message || "Signup failed");
            throw error;
        } finally {
            //lahat daluy dito may error or wala para i swtich off ang loading state
            set({ isSigningUp: false });
        }
    },

    sendOTP: async (email) => {
        set({ isSendingOTP: true });// switch on ang isSending para sa loading state ng sending otp
        try {
            console.log('Manual OTP request for:', email);//log ang email ng user to make sure na tama ba ang email
            
            const res = await axiosInstance.patch("/auth/send-OTP-code", { email }); ///triggering send otp controller, make sure na ang route ng send otp controller ay tama
            
            console.log('Manual OTP response:', res.data);//check ang response ng backend if success true(200,201) ba or success false(400 up)
            

            // access ang success key galing backend, if true pasok dito sa statement na ito
            if (res.data.success) {
                toast.success("Verification code sent!");
                return res.data;
            }
        
        //if 400 up ang response ng backend pasok sa catch
        } catch (error) {
            console.log('Manual OTP error:', error.response?.data || error.message);
            toast.error(error.response?.data?.message || "Failed to send code");
            throw error;
        } finally {
        ////lahat daluy dito may error or wala para i swtich off ang loading state ng sending otp
            set({ isSendingOTP: false });
        }
    },

    verifyOTP: async (verificationData) => {
        set({ isVerifyingOTP: true });
        try {
            console.log('🔐 Verifying OTP for:', verificationData.email);
            
            const res = await axiosInstance.patch("/auth/verified-OTP-code", {  // 👈 MAY /auth at PATCH
                email: verificationData.email,
                code: verificationData.code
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
            const res = await axiosInstance.post("/auth/signin", data);
            console.log('✅ Login response:', res.data);
            
            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
            }
            
            if (res.data.user) {
                set({ authUser: res.data.user });
            } else {
                set({ authUser: res.data });
            }
            
            toast.success("Logged in successfully");
            return res.data;
            
        } catch (error) {
            console.log('❌ Login error:', error.response?.data);
            
            if (error.response?.data?.message?.toLowerCase().includes('verify')) {
                toast.error("Please verify your email first");
                return { needsVerification: true, email: data.email };
            }
            
            toast.error(error.response?.data?.message || "Login failed");
            throw error;
        } finally {
            set({ isLoggingIn: false });
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post("/auth/signout");
            localStorage.removeItem('token');
            set({ authUser: null });
            toast.success("Logged out successfully");
        } catch (error) {
            console.log('❌ Logout error:', error.response?.data || error.message);
            localStorage.removeItem('token');
            set({ authUser: null });
        }
    }
}));