import { User } from "../models/user.models.js"; // Accepts name, email, and password.
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerUser = async ({ name, email, password }) => {
  // Your logic here
  const existingUser = await User.findOne({ email }); //Receive user details.
  if (existingUser) {
    //Check for an existing email.
    throw new Error("User already existing");
  }
  const hashedPassword = await bcrypt.hash(password, 10); // Hash the password.
  const newUser = await User.create({
    // Create the user in MongoDB
    name,
    email,
    password: hashedPassword,
  });
  return newUser; //  Return the created user.
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new Error("User not found, please Signup");
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid Password, enter the correct one");
  }
  const jwt_token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  // jwt.sign(payload, secret, options)
  // console.log("User loggined with email ", email);
  return { user, jwt_token };
};

export const updateUserProfile = async (userId, { name, email }) => {
  // Find the existing user
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  // Validate input
  if (!name?.trim() || !email?.trim()) {
    throw new Error("Name and email are required");
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check whether another user already uses this email
  const existingUser = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: userId },
  });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  // Update profile
  user.name = name.trim();
  user.email = normalizedEmail;

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};

export const getRecentActivity = async (userId) => {
  // Get all monitors belonging to this user
  const endpoints = await MonitoredEndpoint.find(
    { userId },
    { _id: 1, name: 1 },
  );

  const endpointIds = endpoints.map((endpoint) => endpoint._id);

  // Create a lookup for monitor names
  const endpointMap = new Map(
    endpoints.map((endpoint) => [endpoint._id.toString(), endpoint.name]),
  );

  // Get the latest 10 checks
  const recentChecks = await CheckResult.find({
    endpointId: { $in: endpointIds },
  })
    .sort({ checkedAt: -1 })
    .limit(10)
    .lean();

  return recentChecks.map((check) => ({
    endpointId: check.endpointId,
    monitorName: endpointMap.get(check.endpointId.toString()),
    status: check.status,
    responseTime: check.responseTime,
    httpStatus: check.httpStatus,
    checkedAt: check.checkedAt,
  }));
};
