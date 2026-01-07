const express = require("express")
const app=express()
const path = require('path')
const cookieParser= require('cookie-parser')
require("dotenv").config();
const jwt= require('jsonwebtoken')
const bcrypt=require('bcrypt')
const userRouter = require('./routes/userRouter')
const recipeRoutes = require("./routes/recipeRoute");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoute");
const searchRoutes = require('./routes/searchRoutes')
const connectDB = require("./config/mongooseConnection")
const cors= require('cors')
app.use(cors({
    origin: ["http://localhost:5173","https://cravex-frontend.vercel.app"] ,
            
       
    credentials: true
}));
connectDB();
const PORT= process.env.PORT || 3000;
app.set('view engine','ejs');
app.set("views","./views");
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,"public")));
app.use("/uploads",express.static("uploads"));
app.use("/user",userRouter);
app.use("/recipe",recipeRoutes);
app.use("/admin",adminRoutes);
app.use("/notification",notificationRoutes);
app.use("/search", searchRoutes);
app.listen(PORT,()=>console.log("Server running on",PORT))