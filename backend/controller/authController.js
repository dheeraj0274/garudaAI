import User from "../config/models/User.js";
import bcrypt from "bcrypt";
import otp from "../config/models/otp.js";
import { signToken } from "../utils/authutiils.js";
import sendEmail from "../utils/sendEmail.js";
import verifyOTP from "../utils/verifyOTP.js";



import fs from "fs";
import path from "path";







export const sendOtp = async (req, res) => {
  try {
    const { name, email, password , purpose } = req.body;
     const isUser = await User.findOne({ email });

    if(purpose=="register" && isUser){
      return res.status(201).json({success:false,message:"Account already exist! please login "})

    }
     if(purpose=="login" && !isUser){
      return res.status(201).json({success:false,message:"Account not found! Register first "})

    }

   
   
    await otp.deleteMany({ email });

    const userOTP = Math.floor(1000 + Math.random() * 9000).toString();
   

    await otp.create({
      email,
      otp: userOTP,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
       const templatePath = path.join(process.cwd(), "utils", "mail.html");

    let html = fs.readFileSync(templatePath, "utf-8");
    html = html.replace("{{OTP}}", userOTP);
    sendEmail({
      to: email,
      subject: "Your Otp for verification",
      html:html,
      
    }).catch(console.error);

    // const hashedPassword = await bcrypt.hash(password, 10);

    // const user = new User({
    //   name,
    //   email,
    //   password: hashedPassword,
    // });

    // const savedUser = await user.save();

    // const token = signToken(savedUser._id);

    // res.cookie('token',token , {
    //   httpOnly:true,
    //   sameSite:'strict',
    //   secure:process.env.NODE_ENV === 'production',
    //   maxAge:24*60*60*1000
    // })

    res.status(200).json({
      success: true,

      message: "OTP sent successfully!",
    });

  

     
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error in register",
    });
  }
};

export const verifyOtpAndRegister = async (req, res) => {
  const { email, name, password, userOTP } = req.body;

  try {
    const response = await verifyOTP(email, userOTP);

    if (!response.success) {
      return res.status(400).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    const savedUser = await user.save();

    const token = signToken(savedUser._id);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000
    });

    const templatePath = path.join(
      process.cwd(),
      "utils",
      "congrats.html"
    );

    let welcome = fs.readFileSync(templatePath, "utf-8");

    welcome = welcome.replace("{{name}}", name);

    sendEmail({
      to: email,
      subject: "Welcome to Garuda-AI",
      html: welcome
    }).catch(console.error);

    return res.status(201).json({
      success: true,
      savedUser,
      message: "User registered successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


export const login = async (req, res) => {
  const { email, password  , userOTP} = req.body;

  const user = await User.findOne({ email });

  if (!user)
    return res.status(201).json({
      success: false,
      message: "Register first!",
    });
 

    if(user && user.authProvider==='google'){
      return res.status(409).json({
        success:false,
        message:'Use google login'

      })
    }
  const isMatched =  bcrypt.compare(password, user.password);

  if (!isMatched)
    return res.status(401).json({
      success: false,
      message: "Incorrect Password",
    });
    //otp verification
  

    const verification = await verifyOTP(email , userOTP)
    console.log(verification)

    if(!verification.success){
      return res.status(400).json(verification)
    }


  const token = signToken(user.id);
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV==='production' ? "none":"lax",
    secure: process.env.NODE_ENV==='production' ,
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    success: true,
    user,
    message: "Login successfully",
  });
};

export const profile = (req, res) => {
  res.status(200).json({
    success: true,
    mesage: "protected route",
    User: req.user,
  });
};

export const logOut = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV==='production' ? "none":"lax",
    secure: process.env.NODE_ENV==='production' ,
  });

  res.status(200).json({
    success: true,
    message: "Logged-Out",
  });
};


const resetPassword = async(req,res)=>{
  const {otp} = req.body;




}
