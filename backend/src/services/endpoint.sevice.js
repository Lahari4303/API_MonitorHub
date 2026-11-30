import mongoose from "mongoose";

import {MonitoredEndpoint} from "../models/MonitoredEndpoint.models.js"
import { CheckResult } from "../models/checkResults.models.js";
import { Incident } from "../models/incidents.models.js";
import { validateEndpointUrl,validateEndpointData , validateEndpointUpdate} from "../utils/validateEndpointUrl.utils.js";

export const createEndpoint = async({userId, name, url, interval})=>{
    validateEndpointData({ name, interval });
    await validateEndpointUrl(url);
    const newEndpoint = await MonitoredEndpoint.create({
        userId, name, url, interval
    })
    return newEndpoint
}

export const getAllEndpoints = async (userId) => {
    let user_endpoints =await MonitoredEndpoint.find({userId})      // returns an array of matching documents.
    return user_endpoints
}

export const getEndpointById = async(endpointId, userId )=>{
    const endpoint = await MonitoredEndpoint.findOne({
        _id: endpointId,
        userId
    })
    return endpoint
}

export const updateEndpoint = async(endpointId, userId, updateData)=>{
    validateEndpointUpdate(updateData);
    if(updateData.url !== undefined) {
        await validateEndpointUrl(updateData.url);
    }
    const updatedEndpoint = await MonitoredEndpoint.findOneAndUpdate(
    {                                           // ensures that the endpoint belongs to the logged-in user before updating it.
        _id: endpointId,
        userId
    },
    updateData,
    {
        new: true,
        runValidators : true
    }
    )
    return updatedEndpoint
}

export const deleteEndpoint = async (endpointId, userId) => {
    const session = await mongoose.startSession();      // creates a database session.
    try {
        session.startTransaction();
        const deletedEndpoint = await MonitoredEndpoint.findOneAndDelete(       // Find and delete the endpoint owned by this user
            { _id: endpointId, userId },
            { session }
        );
        if (!deletedEndpoint) {
            await session.abortTransaction();       //rolls back changes if an operation fails.
            return null;
        }
        await CheckResult.deleteMany(               // Delete all related check results
            { endpointId },
            { session }
        );
        await Incident.deleteMany(                    // Delete all related incidents
            { endpointId },
            { session }
        );
        await session.commitTransaction();           // Save all three deletions together,  saves all changes if everything succeeds.
        return deletedEndpoint;
    } catch (error) {
        await session.abortTransaction();       //rolls back changes if an operation fails.
        throw error;
    } finally {
        await session.endSession();             // clean up the session
    }
};



// Transaction execution
// 1. Start session and transaction.
// 2. Delete the user's endpoint.
// 3. Delete its CheckResults.
// 4. Delete its Incidents.
// 5. Commit transaction.