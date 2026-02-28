const Joi = require('joi');

exports.signupSchema = Joi.object({
    email: Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({ tlds: { allow: ['com', 'net'] } })
        .messages({
            'string.email': 'Please enter a valid email (.com or .net only)',
            'string.min': 'Email must be at least 6 characters',
            'string.max': 'Email cannot exceed 60 characters',
            'any.required': 'Email is required'
        }),
    
    username: Joi.string()
        .min(3)
        .max(30)
        .required()
        .alphanum()
        .messages({
            'string.min': 'Username must be at least 3 characters',
            'string.max': 'Username cannot exceed 30 characters',
            'string.alphanum': 'Username can only contain letters and numbers',
            'any.required': 'Username is required'
        }),
    
    password: Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))
        .messages({
            'string.pattern.base': 'Password must contain at least 8 characters, one uppercase, one lowercase, and one number',
            'any.required': 'Password is required'
        })
});

exports.signinSchema = Joi.object({
    email: Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({ tlds: { allow: ['com', 'net'] } }),
    password: Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))
});

exports.acceptCodeSchema = Joi.object({
    email: Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({
            tlds: { allow: ['com', 'net'] }
        }),

    providedCode: Joi.string()
        .length(5)
        .required()
});

exports.changePasswordSchema = Joi.object ({
    oldPassword: Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$')),
    newPassword: Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))
})

exports.fpAcceptCodeSchema = Joi.object({
    newPassword: Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$')),

    providedCode: Joi.string()
        .length(5)
        .required()
});