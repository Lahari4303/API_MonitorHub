import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { CheckResult } from "../models/checkResults.models.js";
import { Incident } from "../models/incidents.models.js";

export const getDashboardOverview = async (userId) => {
  const totalEndpoints = await MonitoredEndpoint.countDocuments({
    userId,
  });
  const upEndpoints = await MonitoredEndpoint.countDocuments({
    userId,
    currentStatus: "UP",
  });
  const downEndpoints = await MonitoredEndpoint.countDocuments({
    userId,
    currentStatus: "DOWN",
  });
  const openIncidents = await Incident.countDocuments({
    userId,
    status: "OPEN",
  });

  return {
    totalEndpoints,
    upEndpoints,
    downEndpoints,
    openIncidents,
  };
};

export const getPerformanceMetrix = async (userId) => {
  const endpoints = await MonitoredEndpoint.find(
    { userId },
    { _id: 1 }, // projection, that only include this field
  );
  const endpointIds = endpoints.map((endpoint) => endpoint._id);
  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const checkResults = await CheckResult.find({
    endpointId: { $in: endpointIds },
    checkedAt: { $gte: last24Hours },
  });
  const checkResults30Days = await CheckResult.find({
    endpointId : {$in : endpointIds},
    checkedAt : {$gte : last30Days}
  })
  const successResults = checkResults.filter(               // last 24hrs
    (result) => result.status === "UP",
  );
  const successfulChecks = successResults.length;
  const totalChecks = checkResults.length;
  const uptimePercent =  totalChecks === 0 ? 0 : (successfulChecks / totalChecks) * 100;
  const totalResponseTime = successResults.reduce(
    (acc, ele) => (acc += ele.responseTime),
    0,
  );
  const avgResponse = successfulChecks === 0 ? 0 : totalResponseTime / successfulChecks;

  const successResults30Days = checkResults30Days.filter((res) => res.status==="UP")
  const successfulChecks30Days = successResults30Days.length
  const totalChecks30Days = checkResults30Days.length
  const uptimePercent30Days = totalChecks30Days===0 ? 0 : (successfulChecks30Days / totalChecks30Days) *100
  const totalResponseTime30Days = successResults30Days.reduce((acc, ele) => acc+=ele.responseTime , 0)
  const avgResponse30Days = successfulChecks30Days==0 ? 0 : (totalResponseTime30Days/successfulChecks30Days)
  return {
    uptimePercent,
    avgResponse,
    uptimePercent30Days,
    avgResponse30Days
  };
};
