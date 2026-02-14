const jwt = require('jsonwebtoken')
const {signupSchema} = require('../middlewares/validatingIncharge')
// const User = require('../models/userModel')
const {doHash} = require('../utils/hasher')
const pool = require('../database/db');


exports.signup = async (req,res) =>{
    const {email, password} = req.body

    try{
        const  {error, value} = signupSchema.validate({email, password})

        if (error){
            return res.status(400).json({
                succes:false,
                message:`error, invalid credentials = ${error.details[0].message}`
            })
        }

        const checkUser = await pool.query(
            'SELECT id, email FROM users WHERE email = $1',
            [email]  // ← Ito ang value na ipapalit sa $1
        );

        if (checkUser.rowCount > 0) {
            return res.status(400).json({
                success: false,
                message: "User already exist"
            })
        }

        const hashedPassword = await doHash(password, 12)

        const result = await pool.query(
            `INSERT INTO users (email, password_hash, is_verified)
            VALUES ($1, $2,$3)
            RETURNING id, email, is_verified, created_at`,
            [email, hashedPassword, false]
        )

        const newUser = result.rows[0];

        res.status(200).json({
            success: true,
            message: "your account has been created successfully"
        })

    }catch(error){
        console.log(`may error sa signup: ${error}`)
    }
};

