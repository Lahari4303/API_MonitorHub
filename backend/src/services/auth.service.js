import { User } from "../models/user.models.js";            // Accepts name, email, and password.
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const registerUser = async ({ name, email, password }) => {
    // Your logic here
    const existingUser = await User.findOne({email})        //Receive user details.
    if(existingUser){                                       //Check for an existing email.
        throw new Error("User already existing")
    }
    const hashedPassword = await bcrypt.hash(password,10)      // Hash the password.
    const newUser =await User.create({                          // Create the user in MongoDB
        name, email,
        password : hashedPassword
    })
    return newUser                                          //  Return the created user.
};      

export const loginUser = async ({email,password})=>{
    const user = await User.findOne({email}).select("+password")

    if(!user){
        throw new error("User not found, please Signup")
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    console.log("JWT expiry value:", process.env.JWT_EXPIRES_IN);
console.log("JWT expiry type:", typeof process.env.JWT_EXPIRES_IN);
    const jwt_token = jwt.sign({id: user._id}, process.env.JWT_SECRET , {expiresIn: process.env.JWT_EXPIRES_IN}) 
                    // jwt.sign(payload, secret, options)
    if(!isPasswordValid){
        throw new Error("Invalid Password, enter the correct one")
    }
    return {user, jwt_token}
}