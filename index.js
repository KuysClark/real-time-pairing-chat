const express = require('express')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const helmet = require('helmet')
const pool = require('./database/db')
const app = express()
const authRouter = require('./routes/authRouter');

const port = process.env.PORT || 5000


app.use(express.json())
app.use(cors())
app.use(helmet())
app.use(cookieParser())
app.use(express.urlencoded({extended:true}))
app.use('/api/authRouters', authRouter)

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