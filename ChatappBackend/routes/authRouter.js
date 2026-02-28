const express = require('express')
const authController = require('../controller/authController')
const router = express.Router();
const identifier = require('../middlewares/identifiers')

// Public routes (no authentication needed)
router.post('/signup', authController.signup)
router.post('/signin', authController.signin)
router.patch('/send-OTP-code', authController.sendOTPCode)
router.patch('/verified-OTP-code', authController.verifiedOTPcode)
router.patch('/forgot-password',authController.forgotPassword)
router.patch('/verify-forgot-password',authController.verifyForgotPasswordCode)

// Protected routes (require authentication)
router.use(identifier) // All routes below this will use identifier
router.post('/signout', authController.signout)
router.patch('/change-password', authController.changePassword)


module.exports = router;