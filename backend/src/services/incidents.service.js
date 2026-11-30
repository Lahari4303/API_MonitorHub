import { Incident } from "../models/incidents.models.js"

export const retrieveIncidents = async(userId)=>{
    const incidents = await Incident.find({userId}).sort({startedAt:-1})
    return incidents
}   