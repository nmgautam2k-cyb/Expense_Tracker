//Handles register and login with logic (authentication)
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const register= async(req,res,next)=>{
    try{
        const {name,email,password}=req.body;

        if(!name || !email || !password){
            return res.status(400).json({
                message:"All fields are important"
            });
        }
        const existingUser=await User.findOne({
            where:{email}
        });

        if(existingUser){
            return res.status(409).json({
                message:"Email exists"
            });
        }
        const hashPass= await bcrypt.hash(password,10);

        const newUser=await User.create({
            name,
            email,
            password:hashPass
        });
        return res.status(201).json({
            message:"Reg Successfull",
            user:{
                id:newUser.id,
                name:newUser.name,
                email:newUser.email,
                password:newUser.password
            }
        })
    }catch(error){
        next(error);
    }
}

//login

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Enter all fields"
            });
        }

        // 2. Find user in database
        const user = await User.findOne({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // 3. Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid password or email"
            });
        }

        // 4. Generate JWT token
        const token = jwt.sign(      //header
            {
                id: user.id,         //payload
                email: user.email
            },
            process.env.JWT_SECRET,   //signature
            {
                expiresIn: "1h"
            }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
};

export {login,register};