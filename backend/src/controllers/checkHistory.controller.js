import { getCheckHistory } from "../services/checkHistory.service.js";

export const getCheckHistoryController = async(req, res)=>{
    try{
        let endpointId = req.params.id
        let userId = req.user.id

        const getHistory = await getCheckHistory(endpointId, userId)
        if (!getHistory) {
            return res.status(404).json({
                msg: "Endpoint not found"
            });
        }
        res.status(200).json({
            msg:"History is successfully extracted",
            getHistory
        })
    }
    catch(error){
        res.status(500).json({
            msg : error.message
        })
    }
}