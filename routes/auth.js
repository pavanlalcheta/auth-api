const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const verifyToken = require('../middleware/verifyToken')

const router = express.Router();
router.use(express.json());

let users = [];
let refreshtokens = []
 

const generateToken = (user)=>{
    return jwt.sign(
        {id:user.id,username:user.username},
        process.env.ACCESS_TOKEN,
        {expiresIn:'1m'}
    )
}

const generateRefreshToken = (user)=>{
    return jwt.sign(
        {id:user.id,username:user.username},
        process.env.REFRESH_TOKEN,
        {expiresIn:'7d'}
    )
}

router.get('/',(req,res)=>{
    res.json({
        message:"Auth API is Working",
        users:users
    });
})

router.post('/register', async (req,res)=>{

    const {username,password} = req.body;
    const hashedPassword = await bcrypt.hash(password,10)
    users.push({id:users.length+1,username:username,password:hashedPassword});
    res.json({
        message:"User Registered SuccessFully",
        user:{username:username,password:hashedPassword}
    })
});

router.post('/login',async (req,res)=>{

    const {username,password} = req.body;
    const user = users.find(u=>u.username === username);
    if(!user){
        return res.status(401).json({
            message:"User Not Found"
        })
    }
    const isMatch = await bcrypt.compare(password,user.password);
    if(!isMatch){
        return res.status(401).json({
            message:"Invalid Credentials"
        })
    }
    const payload = {
        id:user.id,
        username:user.username
    }
    const accessToken = generateToken(payload)
    const refreshToken = generateRefreshToken(payload)
    refreshtokens.push(refreshToken)
    res.json({
        message:"Login Successfull...!",
        accessToken:accessToken,
        refreshToken:refreshToken
    })
})

router.get('/profile',verifyToken,(req,res)=>{
    res.json({
        message:"Welcome to Your Profile",
        user:req.user
    })
})

router.post('/refersh',(req,res)=>{

    const {refreshToken} = req.body;

    if(!refreshToken)
    {
        return res.status(401).json({
            message:"Refresh Token Missing"
        })
    }
    if(!refreshtokens.includes(refreshToken))
    {
        return res.status(403).json({
            message:"Invalid Refersh Token"
        })
    }
    jwt.verify(refreshToken,process.env.REFRESH_TOKEN,(err,user)=>{
        if(err)
        {
            return res.status(403).json({
                message:"Refresh token expired or invalid"
            });
        }
        const  newAccessToken = generateToken({
            id:user.id,
            username:user.username
        })

        res.json({
            accessToken:newAccessToken
        })
    })
})

router.post('/logout',(req,res)=>{

    const {refreshToken} = req.body;

    refershtokens = refershtokens.filter(
        token => token !== refreshToken
    )

    res.json({
        message: "Logout Successful"
    })
})

module.exports = router;