const express=require('express')

const {
    registerUserController,
    loginUserController,
    logoutController,
    getmeController
}=require("../controller/auth.controller")

const {authUser}=require("../middleware/auth.middleware")

const authRouter=express.Router()

authRouter.post("/register",registerUserController)
authRouter.post("/login",loginUserController)
authRouter.post("/logout",logoutController)
authRouter.get("/get-me",authUser,getmeController)

module.exports=authRouter
