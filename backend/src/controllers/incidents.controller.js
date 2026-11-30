import { retrieveIncidents } from "../services/incidents.service.js";

export const retrieveIncidentsController = async(req, res)=>{
    try{const userId = req.user.id
    const incidents = await retrieveIncidents(userId)
    res.status(200).json({
        msg : "Incidents retrieved Successfully", incidents
    })}
    catch(error){
        res.status(500).json({msg: error.message})
    }
}