import mongoose from "mongoose";

const endpointSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    name:{
        type:String,
        required:true,
        trim:true
    },
    url:{
        type:String,
        required:true,
        trim:true
    },
    method:{
        type:String,
        enum:["GET"],
        default:"GET"
    },
    interval:{
        type:Number,
        enum:[1, 5, 10, 15, 30, 60],
        default:5
    },
    timeout:{
        type:Number,
        default:10000
    },
    isActive:{
        type:Boolean,
        default:true
    },
    currentStatus:{
        type:String,
        enum:["UP","DOWN","PENDING"],
        default:"PENDING"
    },
    lastCheckedAt:{
        type:Date,
        default:null
    },
    nextCheckAt:{
        type:Date,
        default:Date.now
    }
},{timestamps:true})

//indexed
endpointSchema.index({userId:1})
endpointSchema.index({isActive:1, nextCheckAt:1})

export const MonitoredEndpoint = mongoose.model("MonitoredEndpoint", endpointSchema)