const jwt = require('jsonwebtoken')
const {signupSchema, signinSchema, acceptCodeSchema, changePasswordSchema, fpAcceptCodeSchema} = require('../middlewares/validatingIncharge')
// const User = require('../models/userModel')
const {doHash, doHashValidation, hmacProcess} = require('../utils/hasher')
const pool = require('../database/db');
const transport = require('../middlewares/nodeMailer');

exports.signup = async (req,res) =>{
    const {email, password, username} = req.body

    try{
        const {error, value} = signupSchema.validate({email, password, username})

        if (error){
            return res.status(400).json({
                success: false,
                message:`error, invalid credentials = ${error.details[0].message}`
            })
        }
        const usernameCheck = await pool.query(
            `SELECT id FROM users WHERE username = $1`,
            [username]
        );

        if (usernameCheck.rowCount > 0) {
            return res.status(400).json({
                success: false,
                field: 'username',
                message: "Username already taken"
            });
        }
        const emailCheck = await pool.query(
            `SELECT id FROM users WHERE email = $1`,
            [email]
        );

        if (emailCheck.rowCount > 0) {
            return res.status(400).json({
                success: false,
                field: 'email',
                message: "Email already exists"
            });
        }

        const hashedPassword = await doHash(password, 12)
        
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, username, is_verified)
             VALUES ($1, $2, $3, $4)
             RETURNING id, email, username, is_verified, created_at`,
            [email, hashedPassword, username, false]
        )

        const newUser = result.rows[0];

        res.status(200).json({
            success: true,
            message: "Your account has been created successfully"
        })

    }catch(error){
        console.log(`may error sa signup: ${error}`)
        res.status(500).json({
            success: false,
            message: "Server error during signup"
        })
    }
};

// BACKEND - authController.js - SIGNIN FUNCTION
exports.signin = async (req, res) => {
    const { email, password } = req.body;
    try {
        const { error, value } = signinSchema.validate({ email, password });

        if (error) {
            return res
                .status(400)
                .json({ success: false, message: error.details[0].message })
        }

        const checkUser = await pool.query(
            'SELECT id, email, password_hash, is_verified FROM users WHERE email = $1',
            [email]
        );

        if (checkUser.rowCount === 0) {
            return res
                .status(400)
                .json({ success: false, message: "User does not exist" })
        }

        const result = await doHashValidation(password, checkUser.rows[0].password_hash)
        if (!result) {
            return res
                .status(400)
                .json({ success: false, message: 'password incorrect' })
        }

        // 🔴 ITO ANG PROBLEMA - DAPAT NANDITO ANG VERIFICATION CHECK
        let isVerified = checkUser.rows[0].is_verified;
        
        if (typeof isVerified === 'string') {
            isVerified = isVerified === 't' || isVerified === 'true' || isVerified === '1';
        }
        
        // ✅ DAPAT BAGO GUMAWA NG TOKEN
        if (!isVerified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email first. Check your inbox for the verification code.',
                needsVerification: true
            });
        }

        // ✅ Pag verified na, saka lang gagawa ng token
        const token = jwt.sign({
            userId: checkUser.rows[0].id,
            email: checkUser.rows[0].email,
            isVerified: isVerified,
        },
        process.env.TOKEN_SECRET
    )

        res.cookie('Authorization', 'Bearer ' + token, {
            expires: new Date(Date.now() + 8 * 3600000),
            httpOnly: process.env.NODE_ENV === 'production',
            secure: process.env.NODE_ENV === 'production'
        }).json({
            success: true,
            token,
            message: 'logged in successfully'
        })
    } catch (error) {
        console.log(`may error sa signin: ${error}`)
        // 🔴 DAPAT MAY 500 ERROR RESPONSE
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}

exports.signout = async (req,res) =>{
    const {email} = req.body
    try{
        res
         .clearCookie('Authorization')
         .status(200)
         .json({success: true, message:`logged out succesfully ${email}`})
    }catch(error){
        console.log(`may error sa signout: ${error}`)
    }
}

exports.sendOTPCode = async (req,res) =>{
    const {email} = req.body;

    try {
        const checkUser = await pool.query(
            'SELECT email, is_verified FROM users WHERE email = $1',
            [email]
        );
     
        if (checkUser.rowCount === 0){
            return res
                .status(400)
                .json({success:false, message:'User does not exist!'})
        }

        if (checkUser.rows[0].is_verified){
            return res
                .status(400)
                .json({success:false, message:'user already verified'})
        }
        
        const codeValue = Math.floor(10000 + Math.random() * 90000).toString();

        let info = await transport.sendMail({
            from:process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to:checkUser.rows[0].email,
            subject:'verfication code',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; background: #f9f9f9; }
                        .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; }
                        .code { 
                            font-size: 32px; 
                            font-weight: bold; 
                            letter-spacing: 8px;
                            text-align: center;
                            background: #f0f0f0;
                            padding: 20px;
                            margin: 20px 0;
                            border-radius: 8px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h2>Verify Your Email Address</h2>
                        <p>Enter this verification code in the app:</p>
                        <div class="code">${codeValue}</div>
                        <p>This code will expire in <strong>10 minutes</strong>.</p>
                        <p>If you didn't request this code, please ignore this email.</p>
                        <hr>
                        <p style="color: #666; font-size: 12px;">
                            &copy; 2026 Chat App. All rights reserved.
                        </p>
                    </div>
                </body>
                </html>
            `,
        })

        if(info.accepted[0] === checkUser.rows[0].email){
            const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET)
            
            const result = await pool.query(
                `UPDATE users 
                 SET verification_code = $1, 
                     verification_code_expires_at = $2 
                 WHERE email = $3
                 RETURNING verification_code, verification_code_expires_at`,
                [hashedCodeValue, new Date(Date.now() + 10 * 60 * 1000).toISOString(), checkUser.rows[0].email]
            )
            
            return res.status(200).json({success:true, message:'Code sent'})
        }
        
        res.status(400).json({success:false, message:'Code sent failed'})
        
    }catch(error){
        return res
            .status(400)
            .json({success: false, message: `may error sa sendOTPcode ${error}`})
    }
}

exports.verifiedOTPcode = async (req,res) =>{
    const {email, providedCode} = req.body;

    try{
        const {error, value} = acceptCodeSchema.validate({email, providedCode});

        if(error){
            return res.status(400).json({success: false, message: error.details[0].message});
        }

        const codeValue = providedCode.toString();

        const checkUser = await pool.query(`
            SELECT is_verified, email, verification_code, verification_code_expires_at 
            FROM users 
            WHERE email = $1
        `, [email]);

        const user = checkUser.rows[0];

        if (checkUser.rowCount === 0){
            return res
                .status(400)
                .json({message:'user does not exist'})
        }

        if (!user.verification_code || !user.verification_code_expires_at){
            return res
                .status(400)
                .json({
                    success:false,
                    message:'walang OTP'
                })
        }

        if (user.is_verified){
            return res
                .status(400)
                .json({message:'user already verified'})
        }

        const expirationTime = new Date(user.verification_code_expires_at).getTime();
        const currentTime = Date.now();

        if (currentTime > expirationTime) {
            return res.status(400).json({
                success: false,
                message: "Code has expired!"
            })
        }

        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);

        if (hashedCodeValue !== user.verification_code) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid verification code' 
            });
        }

        const updateCheckUser = await pool.query(
            'UPDATE users SET is_verified = $1, verification_code = $2, verification_code_expires_at = $3 WHERE email = $4',
            [true, null, null, email]
        );

        return res.status(200).json({ 
            success: true, 
            message: 'Your account has been verified successfully!' 
        });

    } catch(error){
        console.error('Verification error:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Internal server error' 
        });
    }
}

exports.changePassword = async(req, res)=>{
    const {userId, verified} = req.user
    const {oldPassword, newPassword} = req.body

    try{

        console.log(req.user)
        const {error, value} = changePasswordSchema.validate({oldPassword, newPassword})

        if (error){
            return res
                
        }

        if(!verified){
            return res
                .status(400)
                .json({success:false, message:'you are not verified'})
        }

    
        const checkUser = await pool.query(`
            SELECT password_hash FROM users WHERE id=$1 
            `, [userId])
        
         if(checkUser.rowCount === 0){
            return res
                .status(401)
                .json({success: false, message: 'User does not exist'})
    }

    const result = await doHashValidation(oldPassword, checkUser.rows[0].password_hash)
    
    if(!result){
        return res
            .status(400)
            .json({success: false, message: 'Old password is incorrect'})
    }

    const hashedPassword = await doHash(newPassword, 12)
    const updatePassword = pool.query(`UPDATE users 
                 SET password_hash = $1
                 WHERE id = $2
                 RETURNING password_hash`,
                [hashedPassword, userId])

    
    return res
        .status(200)
        .json({success:true, message:'Password updated'})
    }catch(error){
        console.log(`may mali sa changePassword ${error}`)
    }

   
}

exports.forgotPassword = async (req, res) => {
    const {email} = req.body

    try{
       const checkUser = await pool.query(
            'SELECT email, is_verified FROM users WHERE email = $1',
            [email]
        );
     
        if (checkUser.rowCount === 0){
            return res
                .status(400)
                .json({success:false, message:'User does not exist!'})
        }
        
        const codeValue = Math.floor(10000 + Math.random() * 90000).toString();

        let info = await transport.sendMail({
            from:process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to:checkUser.rows[0].email,
            subject:'Forgot password code',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; background: #f9f9f9; }
                        .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; }
                        .code { 
                            font-size: 32px; 
                            font-weight: bold; 
                            letter-spacing: 8px;
                            text-align: center;
                            background: #f0f0f0;
                            padding: 20px;
                            margin: 20px 0;
                            border-radius: 8px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h2>Forgot password code</h2>
                        <p>Enter this forgot password code in the app:</p>
                        <div class="code">${codeValue}</div>
                        <p>This code will expire in <strong>5 minutes</strong>.</p>
                        <p>If you didn't request this code, please ignore this email.</p>
                        <hr>
                        <p style="color: #666; font-size: 12px;">
                            &copy; 2026 Chat App. All rights reserved.
                        </p>
                    </div>
                </body>
                </html>
            `,
        })

        if(info.accepted[0] === checkUser.rows[0].email){
            const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET)
            
            const result = await pool.query(
                `UPDATE users 
                 SET reset_password_token = $1, 
                     reset_password_expires = $2 
                 WHERE email = $3
                 RETURNING verification_code, verification_code_expires_at`,
                [hashedCodeValue, new Date(Date.now() + 10 * 60 * 1000).toISOString(), checkUser.rows[0].email]
            )
            
            return res.status(200).json({success:true, message:'Code sent'})
        }
        
        res.status(400).json({success:false, message:'Code sent failed'}) 
    }catch(error){
        return res
            .status(400)
            .json({success:false, messagae:`may mali sa forgot password: ${error}`})
    }
}

exports.verifyForgotPasswordCode = async (req, res) => {
    const {email, providedCode, newPassword} = req.body;

    try{
        const checkUser = await pool.query(`SELECT email, reset_password_token, reset_password_expires FROM users WHERE email = $1 `, [email])
        const {error, value} = fpAcceptCodeSchema.validate({newPassword, providedCode});
        const user = checkUser.rows[0]
        const codeValue = providedCode

        if(checkUser.rowCount === 0){
            return res
                .status(400)
                .json({success:false, message:'User does not exist!'})
        }

        if(error){
            return res
                .status(400)
                .json({success:false, message:'invalid credentials'})
        }

        if (!user.reset_password_token){
            return res
                .status(400)
                .json({success:false, message:'walang OTP'})
        }

        const expirationTime = new Date(user.reset_password_expires).getTime();
        const currentTime = Date.now();

        if (currentTime > expirationTime) {
            return res.status(400).json({
                success: false,
                message: "Code has expired!"
            })
        }

        
        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);

        if (hashedCodeValue !== user.reset_password_token) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid verification code' 
            });
        }

        const hashedPassword = await doHash(newPassword, 12)
        const updatePassword = await pool.query(`UPDATE users 
                 SET password_hash = $1,
                 reset_password_token = $2, 
                 reset_password_expires = $3
                 WHERE email = $4
                 RETURNING password_hash`,
                [hashedPassword,null,null,email])

    return res
        .status(200)
        .json({succes:true, message:'Password updated!'})

    }catch(error){
        return res
            .status(400)
            .json({success:false, message:`may mali sa verifyForgotPasswordCode: ${error}`})
    }
}