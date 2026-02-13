const mongoose = require("mongoose")

const userSchema = mongoose.Schema({
    email:{
        type:String,
        required:[true, 'email is required'],
        trim:true,
        unique: [true, 'email must be unique'],
        minleng:[5,'email must have 5 character!'],
        lowercase: true
    },
    password:{
        type:String,
        required:[true, "password must be provided"],
        trim:true,
        select:false
    },
    verified_user:{
        type: Boolean,
        default: false
    },
    verificationCode:{
        type: string,
        select: false
    },
    verificationCodeTime:{
        type:Number,
        select:false,
    },
    forgottenPasswordCode:{
        type: String,

    },
    forgottenPasswordCodeTime:{
        type:Number,
        select:false
    }
},{
    timestamp:true
}

);


module.exports = mongoose.model("User", userSchema)