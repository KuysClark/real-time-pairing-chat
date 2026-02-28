const express = require('express')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const helmet = require('helmet')
const pool = require('./database/db')
const app = express()
const authRouter = require('./routes/authRouter');
const  messageRouter = require('./routes/messageRouter');
const port = process.env.PORT || 5000


app.use(express.json())
app.use(cors({
    origin: 'http://localhost:5173',  // Exact URL ng frontend mo
    credentials: true,                  // IMPORTANT: Para sa cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(helmet())
app.use(cookieParser())
app.use(express.urlencoded({extended:true}))
app.use('/api/auth', authRouter)
app.use('/api/messages', messageRouter)

pool.connect((err) => {
    if (err) {
        console.error('❌ Connection error:', err.stack);
    } else {
        console.log('✅ Connected to chatapp database!');
    }
});

app.get('/', (req,res)=>{
    res.send("<h1>hello world<h1/>")
})






const startServer = async() =>{
    try{
        await app.listen(port)
        console.log(`server running in port ${port}`)
    }catch(error){
        console.log(`server error: ${error}`)
}
}

startServer()