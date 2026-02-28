import {create} from "zustand"
import { axiosInstance } from "../lib/axios.js"

export const useAuthStore = create((set) => ({
    authUser: null, // dito pumapasok kung sino naka login, kung wala edi null
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,  
    isCheckingAuth: true,       

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get('/auth/check') // //check kung may user,
            set({ authUser: res.data })//if meron update authUser
        } catch(error) { //if wala pasok dito, sa backend pag ang return 400 to 500 dito na matic pasok
            console.log("Error in checkAuth:", error);
            set({ authUser: null }) //set into null
        } finally {
            set({ isCheckingAuth: false })  // indication na done na checkling
        }
    } // eto naman yung function na tatawagin para i-verify kung valid pa 
      //yung logged-in user (kung may tamang token, hindi expired, etc.)
}))