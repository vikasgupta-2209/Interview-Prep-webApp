const express=require("express")
const upload=require("../middleware/file.middleware.js")
const {authUser}=require("../middleware/auth.middleware.js")
const reportRouter=express.Router()


const {
    generateReportController,
    getReportById,
    getAllReportsOfUser,
}=require("../controller/report.controller.js")

reportRouter.post("/create",authUser,upload.single("resume"),generateReportController)

reportRouter.get("/:reportId",authUser,getReportById)

reportRouter.get("/",authUser,getAllReportsOfUser)
 
module.exports=reportRouter
