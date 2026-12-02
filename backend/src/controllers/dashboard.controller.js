import { getDashboardOverview, getPerformanceMetrix , getResponseTimeHistory, getRecentActivity , getHistoricalPerformance} from "../services/dashboard.service.js";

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

export const getResponseTimeHistoryController = async (req, res) => {
  try {
    const userId = req.user.id;

    const responseTimeHistory = await getResponseTimeHistory(userId);

    res.status(200).json({
      msg: "Response time history retrieved successfully",
      responseTimeHistory,
    });
  } catch (error) {
    res.status(500).json({
      msg: error.message,
    });
  }
};

export const getRecentActivityController = async (req, res) => {
  try {
    const userId = req.user.id;

    const recentActivity = await getRecentActivity(userId);

    res.status(200).json({
      msg: "Recent activity retrieved successfully",
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({
      msg: error.message,
    });
  }
};


export const getHistoricalPerformanceController = async (req, res) => {
  try {
    const userId = req.user.id;

    const historicalPerformance = await getHistoricalPerformance(userId);

    res.status(200).json({
      msg: "Historical performance retrieved successfully",
      historicalPerformance,
    });
  } catch (error) {
    res.status(500).json({
      msg: error.message,
    });
  }
};
