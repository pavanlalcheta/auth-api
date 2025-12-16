const jwt = require('jsonwebtoken')


const verifyToken = (req,res,next)=>{

    const authHeader = req.headers.authorization;
    if(!authHeader)
    {
        return res.status(401).json({
            message:"Access token is Missing"
        })
    }

    const token = authHeader.split(" ")[1];
    
    if(!token)
    {
        return res.status(401).json({
            message:"Invalid Token"
        })
    }
    jwt.verify(token,process.env.ACCESS_TOKEN,(err,user)=>{
        if(err)
        {
            return res.status(403).json({
                message:"Token is not valid or Expired"
            })
        }
        req.user = user;
        next();
    })
}

module.exports = verifyToken