import { loginUser, registerUser, updateUserProfile } from "../services/auth.service.js";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await registerUser({ name, email, password });     // checking the auth.service.js
    res.status(200).json({
      msg: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
    console.log("User registered successfully:", user.email);
  } catch (error) {
    res.status(400).json({
      msg: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const {user, jwt_token} = await loginUser({ email, password });
    res.status(200).json({
      msg: "Login successful",
      token:jwt_token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(401).json({
      msg: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const updatedUser = await updateUserProfile(userId, req.body);

    res.status(200).json({
      msg: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      msg: error.message,
    });
  }
};