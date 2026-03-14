import React, { useState, useEffect } from 'react'
import { useAuthStore } from "../store/useAuthStore";
import { Link, useNavigate } from "react-router-dom"; 
import AuthImagePattern from "../components/AuthImagePattern";
import logo from '../../src/assets/chat.png'; 
import { Mail, ArrowLeft, Loader } from "lucide-react";
import toast from "react-hot-toast"; // Don't forget to import toast

const VerifyUserPage = () => {
  const [otpData, setOtpData] = useState({
    "OTP": "",
  }); // dito papasok yung final inputed na verification code
  
  const [isLoading, setIsLoading] = useState(false);//simple siya ang incharge sa loading state 
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", ""]); //lahat ng ing input na otp dito una papasok
  const [userEmail, setUserEmail] = useState(''); // lagayan ng email
  
  const navigate = useNavigate(); // use for navigate, ito yung ginagamit for redirection
  const { verifyOTP, isLoading: authLoading, sendOTP } = useAuthStore();
  
  useEffect(() => {
    // get ang email na sinave sa local storage sa browser na galing sa singup page
    const email = localStorage.getItem('pendingVerificationEmail');
    console.log('Email from localStorage:', email); // Debug log if may email talaga
    
    setUserEmail(email); //set as a current email for resending otp
    
  }, []);//[] TRIGGER ONCE PAG INOPEN ANG VERIFY PAGE
  
  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;// first input, check kung isa lang naman ng specific field
    
    const newOtpDigits = [...otpDigits]; // apply the current value ng otpDigits sa new variable na ito
    newOtpDigits[index] = value; //apply the inputed value ng user sa newly created na array
    setOtpDigits(newOtpDigits); //update yung main array na OtpDigits, para mag display sa screen yung ing input at para sa next na round updated na yung ibibigay array
    

    setOtpData({ OTP: newOtpDigits.join('') });//inpunin at pag-isahin sa iisang string ang mga inputed value, ito sesend sa backend
    

    if (value && index < 4) { //check if may value at check kung di pa ba lagpas sa 5 ang box
      const nextInput = document.getElementById(`otp-${index + 1}`);// since nakalatag dati ang input field, access natin sila 1by1 using +1 para makuha unique id ng bawat input feild
      if (nextInput) nextInput.focus();//if na access na, focus ka dito, helpful to para di na mag click 1by1 si user
    }
  };
  
  const handleKeyDown = (index, e) => { // kunin ang index kung saan current focus ng  user sa box(example: boxs 3 , index = 2) NOTE: id nila ang index
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {//make sure na backspace ang pinindot, and dapat laman ang index, and last check if di pa sagad sa first box ang focus [2 > 0]
      const prevInput = document.getElementById(`otp-${index - 1}`);//minus 1 kada press para lumipat ang focus sa previous boxs [2-1] so dahil now nasa 3 box ka, dahil sa -1 magiging 1 na ang index so ang acces na is yung box na may id na 1 
      if (prevInput) prevInput.focus();//if na access na, focus na dito
    }
  };
  
  const handlePaste = (e) => { //function for auto pasting sa buong feild boxs
    e.preventDefault(); // use this para ma prevent deafult behaviuor ng browser, which is pasting isang buong copied data sa iisang box
    const pastedData = e.clipboardData.getData('text'); //i access ang clipBoardData sa event object, 
    //and i access ang function na getData na may paremeter na "text" dahil text want natin kunin, at hindi image or html
    const pastedOtp = pastedData.replace(/\D/g, '').slice(0, 5); //tanggalin ang space kung may space sa ing copy 
    //and then make sure first 5 number lang kunin
    if (pastedOtp) {
      const newOtpDigits = [...pastedOtp, ...Array(5 - pastedOtp.length).fill('')];
      //purpose nito is to fill up ang blankspace sa otp box
      //...pastedData (spread ang value ni pastedData  as an array ex. [1,2,3])
      //dahil 5 digits ang need sa otp, make sure 5 digits ang array na i papaste
      //...Array(5 - pastedOtp.length).fill('') make an array na may 5 slot, pero pag may kulang punuin nalang ng empty string (5 - dami ng array ex. 3, 5-3=2) 
      //if 2 kulang, meaning required punuin ni fill('') ang missing slot kaya final result is [1,2,3,'','']
      console.log(newOtpDigits)
      setOtpDigits(newOtpDigits);//i update ang state after pasting, para ipakita sa ui na ito ang ing paste mo
      setOtpData({ OTP: pastedOtp });//i upate ang otp base sa ing paste mo, para ito yung sesend sa backend
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    //if walang 5 digits ang value ni OTP intercept, huwag payagan mag submit
    if (otpData.OTP.length !== 5) return;
    
    //trigger loading is nasa 5 digits
    setIsLoading(true);
    try {
      //trigger na verifyOTP function para maisend na rin yung data sa backend
      await verifyOTP({
    email: userEmail,       
    code: otpData.OTP        
    });
      // Clear email from localStorage after successful verification
      localStorage.removeItem('pendingVerificationEmail');
      //notify na okay na verification
      toast.success('Email verified successfully!');
      navigate('/home'); // if success na direct na sa home, huwag na sa login para no extra click pa
    } catch (error) {
      console.error('OTP verification failed:', error);//if may return status 400 up galing backend pasok dito
      toast.error('Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);//off na loading state
    }
  };
  
  const handleResendOTP = async () => {// function to resend otp
    try {
      await sendOTP(userEmail)//send email data papunta sa useAuthStore, then send sa backend
      toast.success(`New OTP sent to ${userEmail}`);//notify na nag resend na ng OTP
    } catch (error) { // pag may 400 up na status sa backend, trigger this error
      console.error('Failed to resend OTP:', error);
      toast.error('Failed to resend OTP. Please try again.');
    }
  };
  

  const maskEmail = (email) => { //optional for display purposes
    if (!email) return '';//if walang email, blank ang i-display
    const [username, domain] = email.split('@');
    //i-split ang string email and convert into array, ang splitting point niya ay sa bandang @(username@.gmail.com)
    //final result ["username"(username),"@gmail.com"(domain)]                                         
    if (username.length <= 3) return email;//check if ang mail kung maiksi lang, display
    const maskedUsername = username.slice(0, 3) + '***' + username.slice(-1);//kunin ang first 3 letter concatenate sa ***, then kunin last letter sa dulo and concatenate din dito
    return `${maskedUsername}@${domain}`;//combine ulit ang updated mask username sa domain for final displaying na
  };
  
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Column - OTP Form */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div className="size-20 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <img src={logo} alt="Logo" className='w-12 h-12 object-contain' />
              </div>
              <h1 className="text-2xl font-bold mt-4">Verify Your Account</h1>
              
              {/* EMAIL DISPLAY SECTION - THIS IS WHAT YOU NEED */}
              {userEmail && (
                <div className="flex items-center justify-center gap-2 mt-2 p-3 bg-base-200 rounded-lg w-full">
                  <Mail className="size-5 text-primary" />
                  <span className="text-sm font-medium">
                     {/* triggger ang function maskEmail kasama ang email ni user then display na naka mask na ang email */}
                    {maskEmail(userEmail)}
                  </span>
                </div>
              )}
              
              <p className="text-base-content/60 text-sm mt-2">
                Enter the 5-digit OTP sent to your email
              </p>
            </div>
          </div>

          {/* OTP Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* OTP Input Fields - 5 digits */}
            <div className="flex justify-center gap-2 sm:gap-3">
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className="w-12 h-12 sm:w-14 sm:h-14 text-center text-xl font-semibold border-2 rounded-lg focus:border-primary focus:outline-none bg-base-100"
                  disabled={isLoading || authLoading}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={otpData.OTP.length !== 5 || isLoading || authLoading}
            >
              {isLoading || authLoading ? (
                <>
                  <Loader className="size-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify OTP"
              )}
            </button>

            {/* Resend OTP Link */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOTP}
                className="text-primary hover:underline text-sm"
                disabled={isLoading || authLoading}
              >
                Didn't receive OTP? Resend
              </button>
            </div>

            {/* Back to Login Link */}
            <div className="text-center">
              <Link 
                to="/login" 
                className="text-sm text-primary hover:underline inline-flex items-center gap-1"
              >
                <ArrowLeft className="size-4" />
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column - Auth Image Pattern */}
      <AuthImagePattern 
        title="Secure Verification"
        subtittle="Please verify your email address to continue using ChatApp"
      />
    </div>
  )
}

export default VerifyUserPage