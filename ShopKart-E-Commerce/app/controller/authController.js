const User = require("../models/User");
const OTP = require("../models/otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utlis/sendEmail");
const generateOTPEmailTemplate = require("../utlis/emailTemplates/verifyotp");
const {
  registerSchema,
  loginSchema,
  otpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("../validations/authValidation");

class AuthController {
  
  #isApi(req) {
    return (
      req.xhr ||
      req.headers.accept?.includes("json") ||
      req.path.startsWith("/api")
    );
  }

  // Render Views
  renderRegister(req, res) {
    res.render("auth/register");
  }

  renderLogin(req, res) {
    res.render("auth/login");
  }

  renderVerifyOTP(req, res) {
    res.render("auth/verify-otp", { email: req.query.email || "" });
  }

  renderForgotPassword(req, res) {
    res.render("auth/forgot-password");
  }

  renderResetPassword(req, res) {
    res.render("auth/reset-password", { email: req.query.email || "" });
  }

  // 1. REGISTER (Supports both EJS & API)
  register = async (req, res) => {
    try {
      const { error, value } = registerSchema.validate(req.body, {
        abortEarly: true,
      });

      if (error) {
        const errorMsg = error.details[0].message;
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: errorMsg });

        req.flash("error_msg", errorMsg);
        return res.redirect("/register");
      }

      const { name, email, phone, password } = value;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        const msg = "An account with this email already exists.";
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });

        req.flash("error_msg", msg);
        return res.redirect("/register");
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const avatar = req.file
        ? `/uploads/${req.file.filename}`
        : "/uploads/default-avatar.png";

      const newUser = new User({
        name,
        email,
        phone,
        password: hashedPassword,
        avatar,
      });
      await newUser.save();

      const generatedOTP = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      await OTP.deleteMany({ email });
      await OTP.create({ email, otp: generatedOTP });

      const htmlContent = generateOTPEmailTemplate(
        name,
        generatedOTP,
        "Verify Your Email Address",
        "use the code below to complete your ShopKart account verification."
      );

      await sendEmail({
        email,
        subject: "ShopKart - Email Verification OTP",
        message: `Your OTP code is: ${generatedOTP}`,
        html: htmlContent,
      });
      if (this.#isApi(req)) {
        return res.status(201).json({
          success: true,
          message: "Registration successful! OTP sent to your email.",
          email,
        });
      }

      req.flash(
        "success_msg",
        "Registration successful! Please enter the OTP sent to your email."
      );
      return res.redirect(`/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (err) {
      console.error("Register Error:", err);
      if (this.#isApi(req))
        return res
          .status(500)
          .json({ success: false, message: "Internal server error" });

      req.flash("error_msg", "An unexpected error occurred.");
      return res.redirect("/register");
    }
  };

  // 2. VERIFY OTP (Supports both EJS & API)
  verifyOTP = async (req, res) => {
    try {
      const { error, value } = otpSchema.validate(req.body);
      if (error) {
        const msg = error.details[0].message;
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });

        req.flash("error_msg", msg);
        return res.redirect(
          `/verify-otp?email=${encodeURIComponent(req.body.email)}`
        );
      }

      const { email, otp } = value;
      // const otpRecord = await OTP.findOne({ email, otp });
      const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);

      const otpRecord = await OTP.findOne({
        email,
        otp,
        createdAt: { $gte: twoMinutesAgo },
      });

      if (!otpRecord) {
        const msg = "Invalid or expired OTP.";
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });

        req.flash("error_msg", msg);
        return res.redirect(`/verify-otp?email=${encodeURIComponent(email)}`);
      }

      await User.findOneAndUpdate({ email }, { isVerified: true });
      await OTP.deleteOne({ _id: otpRecord._id });

      if (this.#isApi(req)) {
        return res.status(200).json({
          success: true,
          message: "Email verified successfully! Please log in.",
        });
      }

      req.flash("success_msg", "Email verified successfully! Please log in.");
      return res.redirect("/login");
    } catch (err) {
      if (this.#isApi(req))
        return res
          .status(500)
          .json({ success: false, message: "Verification failed" });

      req.flash("error_msg", "Verification failed.");
      return res.redirect(
        `/verify-otp?email=${encodeURIComponent(req.body.email)}`
      );
    }
  };

  // 3. LOGIN (Supports both EJS & API)
  login = async (req, res) => {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        const msg = error.details[0].message;
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });

        req.flash("error_msg", msg);
        return res.redirect("/login");
      }

      const { email, password } = value;
      const user = await User.findOne({ email });

      if (!user || !(await bcrypt.compare(password, user.password))) {
        const msg = "Invalid email or password.";
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });

        req.flash("error_msg", msg);
        return res.redirect("/login");
      }

      if (!user.isVerified) {
        const msg =
          "Your account is not verified. Please check your email for OTP.";
        if (this.#isApi(req))
          return res
            .status(400)
            .json({ success: false, message: msg, email: user.email });

        req.flash("error_msg", msg);
        return res.redirect(
          `/verify-otp?email=${encodeURIComponent(user.email)}`
        );
      }

      const accessToken = jwt.sign(
        {
          id: user._id,
          _id: user._id,
          name: user.name,
          role: user.role,
          email: user.email,
          avatar: user.avatar,
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
      );

      const refreshToken = jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      user.refreshToken = refreshToken;
      await user.save();

      res.cookie("token", accessToken, {
        httpOnly: true,
        maxAge: 15 * 60 * 1000,
      });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      let redirectUrl = "/";
      if (user.role === "Super Admin" || user.role === "Inventory Manager") {
        redirectUrl = "/admin/dashboard";
      } else if (user.role === "Delivery Staff") {
        redirectUrl = "/staff/dashboard";
      }

      if (this.#isApi(req)) {
        return res.status(200).json({
          success: true,
          message: "Login successful!",
          token: accessToken,
          redirectUrl,
        });
      }

      req.flash("success_msg", "Login successful!");
      return res.redirect(redirectUrl);
    } catch (err) {
      console.error("Login Error:", err);
      if (this.#isApi(req))
        return res
          .status(500)
          .json({ success: false, message: "An error occurred during login." });

      req.flash("error_msg", "An error occurred during login.");
      return res.redirect("/login");
    }
  };

  // 4. FORGOT PASSWORD
  forgotPassword = async (req, res) => {
    try {
      const { error, value } = forgotPasswordSchema.validate(req.body);
      if (error) {
        const msg = error.details[0].message;
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });
        req.flash("error_msg", msg);
        return res.redirect("/forgot-password");
      }

      const { email } = value;
      const user = await User.findOne({ email });

      if (!user) {
        const msg = "No account with that email address exists.";
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });
        req.flash("error_msg", msg);
        return res.redirect("/forgot-password");
      }

      const generatedOTP = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      await OTP.deleteMany({ email });
      await OTP.create({ email, otp: generatedOTP });

      const htmlContent = generateOTPEmailTemplate(
        user.name || "Shopper",
        generatedOTP,
        "Reset Your Password",
        "use the code below to reset your ShopKart account password."
      );

      await sendEmail({
        email,
        subject: "ShopKart - Reset Password OTP",
        message: `Your password reset OTP is: ${generatedOTP}`,
        html: htmlContent,
      });

      if (this.#isApi(req)) {
        return res.status(200).json({
          success: true,
          message: "Password reset OTP sent to your email.",
          email,
        });
      }

      req.flash("success_msg", "Password reset OTP sent to your email.");
      return res.redirect(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      if (this.#isApi(req))
        return res
          .status(500)
          .json({ success: false, message: "Error processing request." });
      req.flash("error_msg", "Error processing request.");
      return res.redirect("/forgot-password");
    }
  };

  // 5. RESET PASSWORD
  resetPassword = async (req, res) => {
    try {
      const { error, value } = resetPasswordSchema.validate(req.body);
      if (error) {
        const msg = error.details[0].message;
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });
        req.flash("error_msg", msg);
        return res.redirect(
          `/reset-password?email=${encodeURIComponent(req.body.email)}`
        );
      }

      const { email, otp, newPassword } = value;
      const otpRecord = await OTP.findOne({ email, otp });

      if (!otpRecord) {
        const msg = "Invalid or expired OTP.";
        if (this.#isApi(req))
          return res.status(400).json({ success: false, message: msg });
        req.flash("error_msg", msg);
        return res.redirect(
          `/reset-password?email=${encodeURIComponent(email)}`
        );
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await User.findOneAndUpdate({ email }, { password: hashedPassword });
      await OTP.deleteOne({ _id: otpRecord._id });

      if (this.#isApi(req)) {
        return res.status(200).json({
          success: true,
          message: "Password reset successful! Please log in.",
        });
      }

      req.flash(
        "success_msg",
        "Password reset successful! Please log in with your new password."
      );
      return res.redirect("/login");
    } catch (err) {
      if (this.#isApi(req))
        return res
          .status(500)
          .json({ success: false, message: "Failed to reset password." });
      req.flash("error_msg", "Failed to reset password.");
      return res.redirect(
        `/reset-password?email=${encodeURIComponent(req.body.email)}`
      );
    }
  };

  // 6. LOGOUT
  logout = async (req, res) => {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (refreshToken) {
        await User.findOneAndUpdate(
          { refreshToken },
          { $unset: { refreshToken: "" } }
        );
      }
    } catch (err) {
      console.error("Logout Error:", err);
    }

    res.clearCookie("token");
    res.clearCookie("refreshToken");

    if (this.#isApi(req)) {
      return res
        .status(200)
        .json({ success: true, message: "Logged out successfully." });
    }

    req.flash("success_msg", "Logged out successfully.");
    return res.redirect("/login");
  };
}

module.exports = new AuthController();
