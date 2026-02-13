const express = require('express')
const mongoose = require('mongoose')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const helmet = require('helmet')
const authRouter = require('./routes/authRouter')




const app = express()
const port = process.env.PORT || 5000

app.use(express.json())
app.use(cors())
app.use(helmet())
app.use(cookieParser())
app.use(express.urlencoded({extended:true}))
// app.use('/api/authRouters', authRouter)

app.get('/', (req,res)=>{
    res.send("<h1>hello world<h1/>")
})

mongoose.connect(process.env.DB_URI)
    .then(()=>{
        console.log('Database connected')
    })
    .catch((error)=>{
        console.log(error.messeage)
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