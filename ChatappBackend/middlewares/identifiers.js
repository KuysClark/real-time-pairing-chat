const jwt = require('jsonwebtoken')

const identifier = (req, res, next) => {
    let token;

    // ✅ OPTION B: Check muna sa authorization header
    if (req.headers.authorization) {
        token = req.headers.authorization;
        console.log('Token from header:', token); // For debugging
    } 
    // ✅ Pag wala, check sa cookies
    else if (req.cookies?.Authorization) {
        token = req.cookies.Authorization;
        console.log('Token from cookie:', token); // For debugging
    }

    // ✅ Check if may token
    if (!token) {
        return res
            .status(401)
            .json({ 
                success: false, 
                message: 'Unauthorized - No token provided' 
            });
    }

    try {
        // ✅ Handle both "Bearer token" and plain token
        let userToken;
        if (token.startsWith('Bearer ')) {
            userToken = token.split(' ')[1];  // Kunin ang token after "Bearer"
        } else {
            userToken = token;  // Diretso na kung walang "Bearer"
        }
        
        console.log('Extracted token:', userToken); // For debugging
        
        // ✅ Verify the token
        const decoded = jwt.verify(userToken, process.env.TOKEN_SECRET); //ang output nito ay ang json data na ginawa natin sa signin
        
        // ✅ Attach user to request
        req.user = decoded;
        
        next();

    } catch (error) {
        console.log('JWT Error:', error.message);
        
        // ✅ Handle specific JWT errors
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                message: 'Unauthorized - Token expired' 
            });
        }
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false, 
                message: 'Unauthorized - Invalid token' 
            });
        }

        // ✅ Generic error
        return res.status(401).json({ 
            success: false, 
            message: 'Unauthorized - Authentication failed' 
        });
    }
}

module.exports = identifier;