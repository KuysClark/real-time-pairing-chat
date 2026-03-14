import React, { useEffect } from 'react'
import Navbar from "./components/Navbar"


import HomePage from "./pages/HomePage"
import SignUpPage from "./pages/SignUpPage"
import VerifyUserPage from "./pages/VerifyUserPage"
import LogInPage from "./pages/LogInPage"
import SettingsPage from "./pages/SettingsPage"
import VerifyFP from "./pages/VerifyFP"
import ChangePW from "./pages/ChangePW"

import { Routes, Route, Navigate } from "react-router-dom"
import { axiosInstance } from './lib/axios'
import { useAuthStore } from './store/useAuthStore'
import { Loader } from "lucide-react"
import { Toaster } from "react-hot-toast"


const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();// kunin mga key na need sa zustand file mo 
 
  useEffect(() => {
    checkAuth();//kunin ang checkAuth sa useAuthStore para tignan kung sino naka login
  }, [checkAuth]);//purpose nito is to trigger again the checkAuth if may changes

  useEffect(() => {
    console.log('Auth state updated:', { authUser, isCheckingAuth });//log ang authUser at isCheckingAuth for debugging purposes
  }, [authUser, isCheckingAuth]);//trigger log ulit pag may new log

 //purpose talaga is to check kung sino naka log in useEffect na ginawa natin na galing sa useAuthStore
 //like para siya yung global variable mo para sa whole frontend side mo

  if (isCheckingAuth && !authUser) { //purpose nito is to show a loading screen hanggat di pa tapos  process sa taas
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  }

//if done na, diretso na sa pag render ng apps


  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> :<Navigate to="/login"/>} />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/"/>}/>
        <Route path="/verify" element={<VerifyUserPage />} />
        <Route path="/login" element={!authUser ? <LogInPage/> : <Navigate to="/"/>} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/verifyFP" element={<VerifyFP />} />
        <Route path="/changePassword" element={<ChangePW />} />
      </Routes>
      <Toaster/>
    </div>
  );
}

export default App;