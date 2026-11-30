import { getDashboardOverview, getPerformanceMetrix } from "../services/dashboard.service.js";

export const getDashboardOverviewController = async(req, res)=>{
    try {const userId = req.user.id
    const dashboardDetails = await getDashboardOverview(userId)
    res.status(200).json({
        msg: "Retrived all the dashboard details successfully",
        dashboardDetails
    })}
    catch(err){
        res.status(500).json({
            msg : err.message
        })
    }
}

export const getPerformanceMetrixController = async(req, res)=>{
    try{
        const userId = req.user.id
        const performanceMetrix = await getPerformanceMetrix(userId)
        res.status(200).json({
            msg : "Performance metrix are retrieved successfully",
            performanceMetrix 
        })
    }   
    catch(error){   
        res.status(500).json({
            msg : error.message
        })
    }
}