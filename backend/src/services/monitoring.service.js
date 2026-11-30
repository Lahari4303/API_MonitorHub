import { CheckResult } from "../models/checkResults.models.js";
import {MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js"
import { Incident } from "../models/incidents.models.js";


export const checkEndpoint = async(endpoint) => {
    const startTime =  Date.now()
    try{
        const response= await fetch(endpoint.url, {
            method: "GET",
            signal: AbortSignal.timeout(endpoint.timeout)           // Stops waiting when the configured timeout is reached.
            
        })
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        const status =
            response.status >= 200 && response.status < 400
                ? "UP"
                : "DOWN";
        return {
            status,
            httpStatus: response.status,                            // Gives the HTTP status code, such as 200, 404 or 500.
            responseTime,
            errorMessage: null
        };
    }
    catch(error){
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        return {
            status: "DOWN",
            httpStatus: null,
            responseTime,
            errorMessage: error.message
        };
    }
}


export const monitorEndpoint = async (endpoint) => {
    const result = await checkEndpoint(endpoint);

    const checkedAt = new Date();

    // 1. Save the monitoring result
    await CheckResult.create({
        endpointId: endpoint._id,
        checkedAt,
        status: result.status,
        httpStatus: result.httpStatus,
        responseTime: result.responseTime,
        errorMessage: result.errorMessage
    });

    // 2. Handle incident creation and resolution
    if (result.status === "DOWN") {

        // Find an existing OPEN incident
        const existingIncident = await Incident.findOne({
            endpointId: endpoint._id,
            status: "OPEN"
        });

        // Create an incident only if one doesn't exist
        if (!existingIncident) {
            await Incident.create({
                endpointId: endpoint._id,
                userId: endpoint.userId,
                failureReason: result.errorMessage || `HTTP failure: ${result.httpStatus}`
            });
        }

    } else {

        // Find an existing OPEN incident
        const existingIncident = await Incident.findOne({
            endpointId: endpoint._id,
            status: "OPEN"
        });

        // Resolve the incident if one exists
        if (existingIncident) {
            const resolvedAt = new Date();

            const duration = resolvedAt - existingIncident.startedAt;

            await Incident.findByIdAndUpdate(
                existingIncident._id,
                {
                    status: "RESOLVED",
                    resolvedAt,
                    duration
                }
            );
        }
    }

    // 3. Calculate the next check time
    const nextCheckAt = new Date(
        checkedAt.getTime() + endpoint.interval * 60 * 1000
    );

    // 4. Update the endpoint
    await MonitoredEndpoint.findByIdAndUpdate(
        endpoint._id,
        {
            currentStatus: result.status,
            lastCheckedAt: checkedAt,
            nextCheckAt
        }
    );

    return result;
};

//    Function             	            Responsibility
// checkEndpoint()  	Performs the HTTP request and determines UP/DOWN
// monitorEndpoint()	Saves the result and updates the endpoint document
