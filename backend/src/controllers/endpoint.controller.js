import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { User } from "../models/user.models.js";
import {
  createEndpoint,
  getAllEndpoints,
  getEndpointById,
  updateEndpoint,
  deleteEndpoint,
} from "../services/endpoint.sevice.js";

export const createEndpointController = async (req, res) => {
  try {
    const { name, url, interval } = req.body;
    const userId = req.user.id; // Get authenticated user ID
    const endpointDetails = await createEndpoint({
      userId,
      name,
      url,
      interval,
    }); // Call service and wait for database operation

    res.status(201).json({
      msg: "Endpoint created successfully",
      endpoint: {
        _id: endpointDetails._id,
        userId: endpointDetails.userId, 
        name: endpointDetails.name,
        url: endpointDetails.url,
        interval: endpointDetails.interval,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
        msg: error.message
    });
}
};

export const getAllEndpointsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const usersEndpoint = await getAllEndpoints(userId);

    console.log("req.user:", req.user);
    console.log("userId:", req.user?.id);

    res.status(200).json({
      msg: "All endpoints fetched successfully",
      usersEndpoint,
    });
  } catch (error) {
    res.status(500).json({
      msg: error.message,
    });
  }
};

export const getEndpointByIdController = async (req, res) => {
  try {
    const endpointId = req.params.id;
    const userId = req.user.id;
    const endpoint = await getEndpointById(endpointId, userId);
    if (!endpoint) {
      return res.status(404).json({
        msg: "Endpoint not found",
      });
    }

    res.status(200).json({
      msg: "Endpoint fetched successfully",
      endpoint,
    });
  } catch (error) {
    res.status(500).json({
      msg: error.message,
    });
  }
};

export const updatedEndpointController = async(req,res)=>{
    try{
        const endpointId = req.params.id
        const userId = req.user.id
        const updatedData = req.body
        const updatedEndpoint = await updateEndpoint(endpointId, userId, updatedData)
        if(!updatedEndpoint){
            return res.status(404).json({
                msg : "Endpoint not found"
            })
        }
        res.status(200).json({
            msg: "Endpoint details were updated",
            updatedEndpoint
        })
    }
    catch(error){
        res.status(500).json({
            msg : error.message
        })
    }
}

export const deleteEndpointController = async(req, res)=>{
    try{
        const endpointId = req.params.id
        const userId = req.user.id
        const deletedEndpoint = await deleteEndpoint(endpointId, userId)
        if(!deleteEndpoint){
            return res.status(404).json({
                msg: "Endpoint not found"
            });
        }
        res.status(200).json({
            msg: "Endpoint deleted successfully",
        })

    }
    catch(error){
        res.status(500).json({
            msg : error.message
        })
    }
}