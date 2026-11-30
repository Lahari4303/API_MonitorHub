import { lookup } from "node:dns/promises";
import net from "node:net";
import ipaddr from "ipaddr.js";

export const validateEndpointUrl = async (url) => {
  if (!url || typeof url !== "string") {
    const error = new Error("URL is required");
    error.statusCode = 400;
    throw error;
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    const error = new Error("Invalid URL format");
    error.statusCode = 400;
    throw error;
  }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    const error = new Error("Only HTTP and HTTPS URLs are allowed");
    error.statusCode = 400;
    throw error;
  }
  if (parsedUrl.username || parsedUrl.password) {
    const error = new Error("URLs containing credentials are not allowed");
    error.statusCode = 400;
    throw error;
  }
  const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, "");
  try {
    let addresses;
    if (net.isIP(hostname)) {
      addresses = [{ address: hostname }];
    } else {
      addresses = await lookup(hostname, { all: true });
    }
    if (!addresses.length) {
      throw new Error("Hostname could not be resolved");
    }
    for (const item of addresses) {
      const address = ipaddr.process(item.address);

      if (address.range() !== "unicast") {
        const error = new Error(
          "Private or restricted IP addresses are not allowed",
        );
        error.statusCode = 400;
        throw error;
      }
    }
  } catch (error) {
    if (error.statusCode) throw error;
    const validationError = new Error(
      "Unable to resolve hostname or validate its IP address",
    );
    validationError.statusCode = 400;
    throw validationError;
  }
  return true;
};

export const validateEndpointData = ({ name, interval }) => {
  if (!name || typeof name !== "string" || !name.trim()) {
    const error = new Error("Endpoint name is required");
    error.statusCode = 400;
    throw error;
  }
  const allowedIntervals = [1, 5, 10, 15, 30, 60];
  if (!allowedIntervals.includes(Number(interval))) {
    const error = new Error("Invalid monitoring interval");
    error.statusCode = 400;
    throw error;
  }
};



const allowedFields = ["name", "url", "interval"];

export const validateEndpointUpdate = (updateData) => {
    const fields = Object.keys(updateData);
    if (fields.length === 0) {
        const error = new Error("No update data provided");
        error.statusCode = 400;
        throw error;
    }
    const invalidFields = fields.filter(
        field => !allowedFields.includes(field)
    );
    if (invalidFields.length > 0) {
        const error = new Error(
            `Cannot update fields: ${invalidFields.join(", ")}`
        );
        error.statusCode = 400;
        throw error;
    }
    if ("name" in updateData) {
        if (
            typeof updateData.name !== "string" ||
            !updateData.name.trim()
        ) {
            const error = new Error("Invalid endpoint name");
            error.statusCode = 400;
            throw error;
        }
        updateData.name = updateData.name.trim();
    }
    if ("interval" in updateData) {
        const allowedIntervals = [1, 5, 10, 15, 30, 60];
        if (!allowedIntervals.includes(Number(updateData.interval))) {
            const error = new Error("Invalid monitoring interval");
            error.statusCode = 400;
            throw error;
        }
        updateData.interval = Number(updateData.interval);
    }
};
