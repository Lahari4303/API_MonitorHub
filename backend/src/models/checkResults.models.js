import mongoose from "mongoose";

const checkresultsSchema = new mongoose.Schema({
    endpointId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"MonitoredEndpoint",
        required:true
    },
    checkedAt:{
        type:Date,
        default:Date.now
    },
    status:{
        type:String,
        enum:["UP", "DOWN"],
        required:true
    },
    httpStatus:{
        type:Number,
        default:null
    },
    responseTime:{
        type:Number,
        default:null
    },
    errorMessage:{
        type:String,
        default:null
    }
},{timestamps:true})

checkresultsSchema.index({ endpointId: 1, checkedAt: -1 })

checkresultsSchema.index(
    { checkedAt: 1 },
    { expireAfterSeconds: 2592000 }
);

export const CheckResult = mongoose.model("CheckResult" , checkresultsSchema)