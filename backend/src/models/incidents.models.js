import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
    endpointId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"MonitoredEndpoint",
        required:true
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    status:{
        type:String,
        enum:["OPEN", "RESOLVED"],
        default:"OPEN"
    },
    startedAt:{
        type:Date,
        default:Date.now
    },
    resolvedAt:{
        type:Date,
        default:null
    },
    duration:{
        type:Number,
        default:null
    },
    failureReason:{
        type:String,
        required:true
    }
},{timestamps:true})

incidentSchema.index({ endpointId: 1, status: 1 })

incidentSchema.index({ userId: 1, startedAt: -1 })

export const Incident = mongoose.model("Incident", incidentSchema)