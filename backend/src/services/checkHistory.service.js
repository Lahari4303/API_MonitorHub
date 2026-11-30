import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { CheckResult } from "../models/checkResults.models.js";

export const getCheckHistory = async (endpointId, userId) => {
  const endpoint = await MonitoredEndpoint.findOne({
    // ownership verification, endpoint belongs to specific owner or not
    _id: endpointId,
    userId,
  });
  if (!endpoint) {
    return null;
  }

  const checkResults = await CheckResult.find({
    endpointId,
  }).sort({ checkedAt: -1 });

  return checkResults;
};
