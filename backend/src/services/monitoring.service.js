import { CheckResult } from "../models/checkResults.models.js";
import {MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js"
import { Incident } from "../models/incidents.models.js";
import { Agent, fetch } from "undici";
import { resolvePublicAddresses } from "../utils/validateEndpointUrl.utils.js";


const createPinnedAgent = (hostname, addresses) => {
    const normalizedHostname = hostname
        .replace(/^\[|\]$/g, "")
        .toLowerCase()
        .replace(/\.$/, "");

    return new Agent({
        connect: {
            lookup: (requestedHostname, options, callback) => {
                const requested = requestedHostname
                    .replace(/^\[|\]$/g, "")
                    .toLowerCase()
                    .replace(/\.$/, "");

                if (requested !== normalizedHostname) {
                    return callback(
                        new Error("Unexpected hostname during connection")
                    );
                }

                const matchingAddresses = options?.family
                    ? addresses.filter(
                        item => item.family === options.family
                    )
                    : addresses;

                if (matchingAddresses.length === 0) {
                    return callback(
                        new Error("No validated IP address available")
                    );
                }

                if (options?.all) {
                    return callback(null, matchingAddresses);
                }

                const selected = matchingAddresses[0];

                return callback(
                    null,
                    selected.address,
                    selected.family
                );
            }
        }
    });
};


const fetchWithSsrfProtection = async (initialUrl, timeout) => {                    
    let currentUrl = new URL(initialUrl);

    const signal = AbortSignal.timeout(timeout || 10000);
    const MAX_REDIRECTS = 5;

    for (let redirectCount = 0; ; redirectCount++) {
        if (!["http:", "https:"].includes(currentUrl.protocol)) {
            throw new Error("Only HTTP and HTTPS URLs are allowed");
        }

        if (currentUrl.username || currentUrl.password) {
            throw new Error("URLs containing credentials are not allowed");
        }

        const hostname = currentUrl.hostname.replace(/^\[|\]$/g, "");

        // Resolve and validate immediately before connecting
        const addresses = await resolvePublicAddresses(hostname);

        // Create an agent that uses only validated IP addresses
        const dispatcher = createPinnedAgent(
            currentUrl.hostname,
            addresses
        );

        try {
            const response = await fetch(currentUrl, {
                method: "GET",
                dispatcher,
                signal,
                redirect: "manual"
            });

            const redirectStatuses = [301, 302, 303, 307, 308];
            const location = response.headers.get("location");

            if (redirectStatuses.includes(response.status) && location) {
                await response.body?.cancel().catch(() => {});

                if (redirectCount >= MAX_REDIRECTS) {
                    throw new Error("Maximum redirect limit exceeded");
                }

                // Resolve relative redirects against the current URL.
                // The next iteration validates the new destination.
                currentUrl = new URL(location, currentUrl);
                continue;
            }

            const statusCode = response.status;

            // We only need the status code, not the response body.
            await response.body?.cancel().catch(() => {});

            return statusCode;

        } finally {
            await dispatcher.close().catch(() => {});
        }
    }
};

export const checkEndpoint = async (endpoint) => {
    const startTime = Date.now();

    try {
        const httpStatus = await fetchWithSsrfProtection(
            endpoint.url,
            endpoint.timeout
        );

        const responseTime = Date.now() - startTime;

        const status =
            httpStatus >= 200 && httpStatus < 400
                ? "UP"
                : "DOWN";

        return {
            status,
            httpStatus,
            responseTime,
            errorMessage: null
        };

    } catch (error) {
        const responseTime = Date.now() - startTime;

        return {
            status: "DOWN",
            httpStatus: null,
            responseTime,
            errorMessage: error.message
        };
    }
};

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

// What fetchWithSsrfProtection  function does 
// Validates the URL protocol and credentials.
// Resolves the hostname and checks every IP address.
// Creates a connection agent pinned to the validated addresses.
// Disables automatic redirects.
// Validates every redirect destination before connecting to it.
// Limits redirects to five,
// Closes the connection agent after each request.