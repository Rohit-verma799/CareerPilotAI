import User from "../models/user.model.js";
import LoginAttempt from "../models/loginAttempt.model.js";
import PasswordReset from "../models/passwordReset.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { generateTokenAndSetCookie } from "../utils/auth.helper.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const registerHandler = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "user",
    });

    generateTokenAndSetCookie(res, newUser._id);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      id: newUser._id,
      user: {
        id: newUser._id,
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
};

export const loginHandler = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const ip = req.ip || "unknown";
    const identifier = `${ip}:${cleanEmail}`;

    // Brute force check
    const attempt = await LoginAttempt.findOne({ identifier });
    if (attempt && attempt.count >= 5 && attempt.lockedUntil && attempt.lockedUntil > new Date()) {
      return res.status(429).json({
        success: false,
        message: "Too many failed attempts. Try again in 15 minutes.",
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !user.password) {
      if (attempt) {
        attempt.count += 1;
        attempt.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        await attempt.save();
      } else {
        await LoginAttempt.create({
          identifier,
          count: 1,
          lockedUntil: new Date(Date.now() + 15 * 60 * 1000),
        });
      }
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await LoginAttempt.findOneAndUpdate(
        { identifier },
        {
          $inc: { count: 1 },
          $set: { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) },
        },
        { upsert: true }
      );
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Reset failed attempts on success
    await LoginAttempt.deleteOne({ identifier });

    generateTokenAndSetCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "User successfully logged in",
      id: user._id,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
      },
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
};

export const logoutHandler = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
};

export const userDataHandler = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    return res.status(200).json({
      success: true,
      id: user._id,
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      picture: user.picture,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
      },
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { credential, session_id } = req.body;
    let email = "", name = "", picture = "", googleId = "";

    if (credential) {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email.toLowerCase().trim();
      name = payload.name;
      picture = payload.picture || "";
      googleId = payload.sub;
    } else {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name,
        email,
        picture,
        googleId,
        authProvider: "google",
      });
    } else {
      if (picture && user.picture !== picture) {
        user.picture = picture;
      }
      if (googleId && !user.googleId) {
        user.googleId = googleId;
      }
      await user.save();
    }

    generateTokenAndSetCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "Google Login successful",
      id: user._id,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
      },
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: e.message || "Google auth failed",
    });
  }
};

export const forgotPasswordHandler = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If the email exists, a reset link has been sent.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await PasswordReset.create({
      token,
      userId: user._id,
      email: cleanEmail,
      expiresAt,
    });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    console.log(`Password reset link: ${frontendUrl}/reset-password/${token}`);

    return res.status(200).json({
      success: true,
      message: "If the email exists, a reset link has been sent.",
      reset_token: token,
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

export const resetPasswordHandler = async (req, res) => {
  try {
    const { token, new_password, newPassword } = req.body;
    const passwordToUse = new_password || newPassword;

    if (!token || !passwordToUse) {
      return res.status(400).json({ success: false, message: "Token and new password are required" });
    }

    if (passwordToUse.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const resetDoc = await PasswordReset.findOne({ token, used: false });
    if (!resetDoc || resetDoc.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }

    const hashedPassword = await bcrypt.hash(passwordToUse, 10);
    await User.findByIdAndUpdate(resetDoc.userId, { password: hashedPassword });

    resetDoc.used = true;
    await resetDoc.save();

    return res.status(200).json({ success: true, message: "Password reset successfully" });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

export const updateProfileHandler = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

export const changePasswordHandler = async (req, res) => {
  try {
    const { current_password, currentPassword, new_password, newPassword } = req.body;
    const currPass = current_password || currentPassword;
    const newPass = new_password || newPassword;

    if (!currPass || !newPass) {
      return res.status(400).json({ success: false, message: "Current and new passwords are required" });
    }

    if (newPass.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id);
    if (!user.password) {
      return res.status(400).json({ success: false, message: "Cannot change password for social account" });
    }

    const isMatch = await bcrypt.compare(currPass, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPass, 10);
    await user.save();

    return res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

export const refreshTokenHandler = async (req, res) => {
  try {
    const user = req.user;
    generateTokenAndSetCookie(res, user._id);
    return res.status(200).json({ success: true, message: "Token refreshed" });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};
