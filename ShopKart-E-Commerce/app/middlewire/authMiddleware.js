// // const jwt = require('jsonwebtoken');
// // const User = require('../models/User');

// // exports.protect = async (req, res, next) => {
// //   let token = req.cookies.token;

// //   if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
// //     token = req.headers.authorization.split(' ')[1];
// //   }

// //   // Auto-Refresh Token Logic
// //   if (!token && req.cookies.refreshToken) {
// //     try {
// //       const refreshToken = req.cookies.refreshToken;
// //       const decodedRefresh = jwt.verify(
// //         refreshToken,
// //         process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
// //       );

// //       const user = await User.findById(decodedRefresh.id);

// //       if (user && user.refreshToken === refreshToken) {
// //         const newAccessToken = jwt.sign(
// //           { id: user._id, name: user.name, role: user.role, email: user.email, avatar: user.avatar },
// //           process.env.JWT_SECRET,
// //           { expiresIn: "15m" }
// //         );

// //         res.cookie("token", newAccessToken, {
// //           httpOnly: true,
// //           maxAge: 15 * 60 * 1000,
// //         });

// //         token = newAccessToken;
// //       }
// //     } catch (refreshErr) {
// //       res.clearCookie('token');
// //       res.clearCookie('refreshToken');
// //     }
// //   }

// //   if (!token) {
// //     if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
// //       return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
// //     }
// //     if (req.flash) req.flash('error_msg', 'Please log in to access this page.');
// //     return res.redirect('/login');
// //   }

// //   try {
// //     const decoded = jwt.verify(token, process.env.JWT_SECRET);
// //     req.user = decoded;
// //     res.locals.user = decoded;
// //     next();
// //   } catch (err) {
// //     res.clearCookie('token');
// //     res.clearCookie('refreshToken');
// //     if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
// //       return res.status(401).json({ success: false, message: 'Invalid or expired token' });
// //     }
// //     if (req.flash) req.flash('error_msg', 'Session expired. Please log in again.');
// //     return res.redirect('/login');
// //   }
// // };

// // exports.authorize = (...roles) => {
// //   return (req, res, next) => {
// //     if (!roles.includes(req.user.role)) {
// //       if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
// //         return res.status(403).json({ success: false, message: 'Access denied: Unauthorized role' });
// //       }
// //       req.flash('error_msg', 'You do not have permission to access this resource.');
// //       return res.redirect('/');
// //     }
// //     next();
// //   };
// // };

// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// exports.protect = async (req, res, next) => {
//   let token = req.cookies.token;

//   if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
//     token = req.headers.authorization.split(' ')[1];
//   }

//   // Auto-Refresh Token Logic
//   if (!token && req.cookies.refreshToken) {
//     try {
//       const refreshToken = req.cookies.refreshToken;
//       const decodedRefresh = jwt.verify(
//         refreshToken,
//         process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
//       );

//       const user = await User.findById(decodedRefresh.id);

//       if (user && user.refreshToken === refreshToken) {
//         const newAccessToken = jwt.sign(
//           { id: user._id, name: user.name, role: user.role, email: user.email, avatar: user.avatar },
//           process.env.JWT_SECRET,
//           { expiresIn: "15m" }
//         );

//         res.cookie("token", newAccessToken, {
//           httpOnly: true,
//           maxAge: 15 * 60 * 1000,
//         });

//         token = newAccessToken;
//       }
//     } catch (refreshErr) {
//       res.clearCookie('token');
//       res.clearCookie('refreshToken');
//     }
//   }

//   if (!token) {
//     if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
//       return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
//     }

//     req.user = null;
//     res.locals.user = null;
//     return next();
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     res.locals.user = decoded;
//     next();
//   } catch (err) {
//     res.clearCookie('token');
//     res.clearCookie('refreshToken');

//     if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
//       return res.status(401).json({ success: false, message: 'Invalid or expired token' });
//     }

//     req.user = null;
//     res.locals.user = null;
//     return next();
//   }
// };

// exports.authorize = (...roles) => {
//   return (req, res, next) => {

//     if (!req.user || !roles.includes(req.user.role)) {
//       if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
//         return res.status(403).json({ success: false, message: 'Access denied: Unauthorized role' });
//       }
//       if (req.flash) req.flash('error_msg', 'You do not have permission to access this resource.');
//       return res.redirect('/login');
//     }
//     next();
//   };
// };

// const jwt = require("jsonwebtoken");
// const User = require("../models/User");

// // 🟢 ১. স্ট্রং প্রোটেকশন মিডলওয়্যার (শুধুমাত্র লগইন করা ইউজার ও অ্যাডমিনদের জন্য)
// exports.protect = async (req, res, next) => {
//   let token = req.cookies.token;

//   if (
//     !token &&
//     req.headers.authorization &&
//     req.headers.authorization.startsWith("Bearer")
//   ) {
//     token = req.headers.authorization.split(" ")[1];
//   }

//   // Auto-Refresh Token Logic
//   if (!token && req.cookies.refreshToken) {
//     try {
//       const refreshToken = req.cookies.refreshToken;
//       const decodedRefresh = jwt.verify(
//         refreshToken,
//         process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
//       );

//       const user = await User.findById(decodedRefresh.id);

//       if (user && user.refreshToken === refreshToken) {
//         const newAccessToken = jwt.sign(
//           {
//             id: user._id,
//             _id: user._id,
//             name: user.name,
//             role: user.role,
//             email: user.email,
//             avatar: user.avatar,
//           },
//           process.env.JWT_SECRET,
//           { expiresIn: "15m" }
//         );

//         res.cookie("token", newAccessToken, {
//           httpOnly: true,
//           maxAge: 15 * 60 * 1000,
//         });

//         token = newAccessToken;
//       }
//     } catch (refreshErr) {
//       res.clearCookie("token");
//       res.clearCookie("refreshToken");
//     }
//   }

//   if (!token) {
//     if (
//       req.xhr ||
//       req.headers.accept?.includes("json") ||
//       req.path.startsWith("/api")
//     ) {
//       return res
//         .status(401)
//         .json({ success: false, message: "Not authorized, token missing" });
//     }
//     if (req.flash) req.flash("error_msg", "Please log in to access this page.");
//     return res.redirect("/login");
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     res.locals.user = decoded;
//     next();
//   } catch (err) {
//     res.clearCookie("token");
//     res.clearCookie("refreshToken");
//     if (
//       req.xhr ||
//       req.headers.accept?.includes("json") ||
//       req.path.startsWith("/api")
//     ) {
//       return res
//         .status(401)
//         .json({ success: false, message: "Invalid or expired token" });
//     }
//     if (req.flash)
//       req.flash("error_msg", "Session expired. Please log in again.");
//     return res.redirect("/login");
//   }
// };

// // 🟢 ২. অপশনাল মিডলওয়্যার (ল্যান্ডিং পেজ বা শপ পেজের জন্য, যেখানে লগইন বাধ্যতামূলক নয় কিন্তু ইউজার থাকলে চিনতে হবে)
// exports.checkUser = async (req, res, next) => {
//   let token = req.cookies.token;

//   if (!token) {
//     req.user = null;
//     res.locals.user = null;
//     return next();
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     res.locals.user = decoded;
//     next();
//   } catch (err) {
//     req.user = null;
//     res.locals.user = null;
//     next();
//   }
// };

// // 🟢 ৩. রোল অথরাইজেশন
// exports.authorize = (...roles) => {
//   return (req, res, next) => {
//     if (!req.user || !roles.includes(req.user.role)) {
//       if (
//         req.xhr ||
//         req.headers.accept?.includes("json") ||
//         req.path.startsWith("/api")
//       ) {
//         return res
//           .status(403)
//           .json({
//             success: false,
//             message: "Access denied: Unauthorized role",
//           });
//       }
//       if (req.flash)
//         req.flash(
//           "error_msg",
//           "You do not have permission to access this resource."
//         );
//       return res.redirect("/");
//     }
//     next();
//   };
// };


const jwt = require("jsonwebtoken");
const User = require("../models/User");

// 🟢 ১. স্ট্রং প্রোটেকশন মিডলওয়্যার (Protect)
exports.protect = async (req, res, next) => {
  let token = req.cookies.token;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  // Auto-Refresh Token Logic (১৫ মিনিট পর অটোমেটিক নতুন টোকেন জেনারেট করবে)
  if (!token && req.cookies.refreshToken) {
    try {
      const refreshToken = req.cookies.refreshToken;
      const decodedRefresh = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
      );

      // ডাটাবেস থেকে শুধু ইউজার চেক করা হচ্ছে (টোকেন মিসম্যাচের ঝামেলা রাখা হয়নি)
      const user = await User.findById(decodedRefresh.id);

      if (user) {
        const newAccessToken = jwt.sign(
          {
            id: user._id,
            _id: user._id,
            name: user.name,
            role: user.role,
            email: user.email,
            avatar: user.avatar,
          },
          process.env.JWT_SECRET,
          { expiresIn: "15m" } // ১৫ মিনিট বহাল থাকল
        );

        res.cookie("token", newAccessToken, {
          httpOnly: true,
          maxAge: 15 * 60 * 1000,
        });

        token = newAccessToken;
      }
    } catch (refreshErr) {
      res.clearCookie("token");
      res.clearCookie("refreshToken");
    }
  }

  if (!token) {
    if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
      return res.status(401).json({ success: false, message: "Not authorized, token missing" });
    }
    if (req.flash) req.flash("error_msg", "Please log in to access this page.");
    return res.redirect("/login");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ডাটাবেস থেকে লেটেস্ট ইউজার ডাটা ফেচ করা যাতে নাম বা রোল পরিবর্তন করলে সাথে সাথে আপডেট পায়
    const currentUser = await User.findById(decoded.id || decoded._id);
    if (currentUser) {
      req.user = {
        id: currentUser._id,
        _id: currentUser._id,
        name: currentUser.name,
        role: currentUser.role,
        email: currentUser.email,
        avatar: currentUser.avatar
      };
    } else {
      req.user = decoded;
    }

    res.locals.user = req.user;
    next();
  } catch (err) {
    res.clearCookie("token");
    res.clearCookie("refreshToken");
    if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
    if (req.flash) req.flash("error_msg", "Session expired. Please log in again.");
    return res.redirect("/login");
  }
};

// 🟢 ২. অপশনাল মিডলওয়্যার (Check User)
exports.checkUser = async (req, res, next) => {
  let token = req.cookies.token;

  if (!token) {
    req.user = null;
    res.locals.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    res.locals.user = decoded;
    next();
  } catch (err) {
    req.user = null;
    res.locals.user = null;
    next();
  }
};

// 🟢 ৩. রোল অথরাইজেশন (Authorize)
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
        return res.status(403).json({ success: false, message: "Access denied: Unauthorized role" });
      }
      if (req.flash) req.flash("error_msg", "You do not have permission to access this resource.");
      return res.redirect("/");
    }
    next();
  };
};