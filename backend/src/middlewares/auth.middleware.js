import jwt from "jsonwebtoken"

export const verifyToken = async(req,res,next)=>{
    try{
        const authHeader = req.headers.authorization        //  Read Authorization header
        if(!authHeader || !authHeader.startsWith("Bearer ")){           // Check whether token exists
            res.status(401).json({
                msg:"Access denied. No token provided"
            })
        }
        const token = authHeader.split(" ")[1]                  // 3. Extract token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)        // 4. Verify token
        req.user = decoded;                                             // 5. Attach user details to request
        next()
    }
    catch(error){
        return res.status(401).json({
            msg: "Invalid/ expired token"
        })
    }
}