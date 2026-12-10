import otp from "../config/models/otp.js";
import User from "../config/models/User.js";
const verifyLoginOtp = async (email, userOTP) => {
  try {
    const otpRecord = await otp.findOne({ email });

    const isUser = await User.findOne({ email });

    if (isUser) {
      return {
        success: true,
        message: "User Found"
      };
    }

    if (!otpRecord) {
      return {
        success: false,
        message: "OTP not found or expired"
      };
    }

    if (otpRecord.expiresAt < new Date()) {
      return {
        success: false,
        message: "OTP Expired"
      };
    }

    if (String(otpRecord.otp) !== String(userOTP)) {
      return {
        success: false,
        message: "Invalid OTP"
      };
    }

    return {
      success: true,
      message: "OTP verified"
    };

  } catch (error) {
    throw error;
  }
};

export default verifyLoginOtp;
