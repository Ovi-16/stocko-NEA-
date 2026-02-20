const PORT=process.env.PORT || 8080;//port that the back-end server runs on 
const express=require('express');//express library needed as it simplifies making APIs
const bodyParser=require('body-parser');//body-parser libray needed to allow access to request body and to easily parse it
const cookieParser = require('cookie-parser');//cookie parser library to easily access user cookies for authentication processes
require('dotenv').config();//env file
const router=require('./Routes');//get routes from route file

const app=express();//define express App

app.use(bodyParser.json());//let app use bodyparser
app.use(cookieParser());//let app use cookie parser
app.use("/",router);//add the routes in the router file to the app



app.listen(PORT,()=>{//run App/server on Port 8080
    console.log('Server is running on port 8080');
});