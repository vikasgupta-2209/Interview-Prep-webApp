const {User}=require("../models/user.model.js")
const TokenBlackList=require("../models/blacklist.model")
const bcrypt=require("bcryptjs")
const jwt=require("jsonwebtoken")

function getAuthCookieOptions() {
    const sameSite = process.env.COOKIE_SAME_SITE || "lax";

    return {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === "true" || sameSite === "none",
        sameSite,
    };
}

async function registerUserController(req,res){
    
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const {password}=req.body || {};

    

    if (!username || !email || !password){
        return res.status(400).json({
            message:"Please provide username, email and password"
        })
    }
    
    const isUserAlreadyExist=await User.findOne({
        $or:[{username},{email}]
    })

    if(isUserAlreadyExist){
        return res.status(409).json({
            message:"An account already exists with this username or email"
        })
    }
    
    const hash=await bcrypt.hash(password,10)

    const user=await User.create({
        username,
        email,
        password: hash
    })
    
    const token=jwt.sign(
        {id: user._id,username:user.username},
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
    )

    res.cookie("token", token, {
        ...getAuthCookieOptions(),
        maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
        message:"User registered successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }

    })

}

async function loginUserController(req,res){
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const {password}=req.body || {};

    if (!email || !password) {
        return res.status(400).json({ message: "Please provide email and password" });
    }

    const user=await User.findOne({email})

    if(!user){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }

    const isPasswordValid=await bcrypt.compare(password,user.password)

    if(!isPasswordValid){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }

    const token=jwt.sign(
        {id:user._id,username:user.username},
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
    )

    res.cookie("token", token, {
        ...getAuthCookieOptions(),
        maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
        message:"User logged in successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })
}

async function logoutController(req,res){
    const token=req.cookies.token

    if(token){
        await TokenBlackList.create({token})
    }

    res.clearCookie("token", getAuthCookieOptions())

    res.status(200).json({
        message:"User logged out successfully"
    })
}

async function getmeController(req, res) {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                message: "Not authenticated",
            });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            message: "User not found",
        });
    }

    return res.status(200).json({
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
        },
    });
    } catch (error) {
        console.error("getmeController error:", error);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

module.exports={
    registerUserController,
    loginUserController,
    logoutController,
    getmeController,
}

