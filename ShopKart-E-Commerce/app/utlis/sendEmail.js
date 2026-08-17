// // const transporter = require('../config/emailConfig');

// // const sendEmail = async (options) => {
// //   const mailOptions = {
// //     from: `"ShopKart" <${process.env.EMAIL_USER}>`,
// //     to: options.email,
// //     subject: options.subject,
// //     text: options.message,
// //     html: options.html
// //   };

// //   await transporter.sendMail(mailOptions);
// // };

// // module.exports = sendEmail;


// const transporter = require('../config/emailConfig');

// const sendEmail = async (options) => {
//   const htmlTemplate = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="utf-8">
//       <style>
//         body { font-family: 'Inter', Arial, sans-serif; background-color: #FAFAF9; margin: 0; padding: 0; color: #151A23; }
//         .email-container { max-width: 480px; margin: 40px auto; background: #FFFFFF; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(11,26,51,0.08); border: 1px solid #E4E2DB; }
//         .email-header { background: linear-gradient(150deg, #0B1A33 0%, #1C3560 100%); padding: 30px; text-align: center; color: #FFFFFF; }
//         .logo { font-size: 24px; font-weight: 800; font-family: sans-serif; letter-spacing: -0.02em; }
//         .logo span { color: #E4BC6B; }
//         .email-body { padding: 36px 30px; text-align: center; }
//         h2 { font-size: 22px; color: #0B1A33; margin-top: 0; margin-bottom: 12px; }
//         p { font-size: 14px; color: #5C6572; line-height: 1.5; margin-bottom: 24px; }
//         .otp-box { background: #F1F0EC; border-radius: 10px; padding: 16px; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #0B1A33; font-family: monospace; display: inline-block; margin-bottom: 24px; border: 1px dashed #C99A3E; }
//         .footer { background: #FAFAF9; padding: 20px; text-align: center; font-size: 12px; color: #7E8DA5; border-top: 1px solid #E4E2DB; }
//       </style>
//     </head>
//     <body>
//       <div class="email-container">
//         <div class="email-header">
//           <div class="logo">Shop<span>Kart</span></div>
//         </div>
//         <div class="email-body">
//           <h2>Verify Your Email Address</h2>
//           <p>Thank you for registering with ShopKart! Please use the verification code below to complete your account setup. This code is valid for <strong>2 minutes</strong>.</p>
          
//           <div class="otp-box">${options.otpCode || "123456"}</div>
          
//           <p style="font-size: 12px; color: #9AA5B4; margin-bottom: 0;">If you didn't request this, please ignore this email.</p>
//         </div>
//         <div class="footer">
//           &copy; 2026 ShopKart. All rights reserved.
//         </div>
//       </div>
//     </body>
//     </html>
//   `;

//   const mailOptions = {
//     from: `"ShopKart" <${process.env.EMAIL_USER}>`,
//     to: options.email,
//     subject: options.subject,
//     text: options.message,
//     html: options.html || htmlTemplate
//   };

//   await transporter.sendMail(mailOptions);
// };

// module.exports = sendEmail;


const transporter = require('../config/emailConfig');

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"ShopKart" <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      text: options.message || "",
      html: options.html
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully to:", options.email);
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

module.exports = sendEmail;