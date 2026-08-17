const generateOTPEmailTemplate = (
  name,
  otp,
  title = "Verify Your Email Address",
  description = "use the code below to complete your ShopKart account verification.",
  expiryText = "2 minutes"
) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>ShopKart Secure Code</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&family=Manrope:wght@400;500;600&family=IBM+Plex+Mono:wght@600&display=swap" rel="stylesheet">
    </head>
    <body style="margin: 0; padding: 0; background-color: #0F091A; font-family: 'Manrope', Arial, sans-serif; color: #1E1530;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background: linear-gradient(135deg, #2A1B47 0%, #1B1130 50%, #0F091A 100%); padding: 40px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background: #FFFFFF; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);">
                        
                        <!-- Header -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #1B1130 0%, #2A1B47 100%); padding: 36px 40px; text-align: center; border-bottom: 3px solid #6E3AC9;">
                                <h1 style="font-family: 'Space Grotesk', sans-serif; color: #d96868; font-size: 28px; margin: 0; font-weight: 700; letter-spacing: -0.02em;">
                                    Shop<span style="color: #a4344d;">Kart</span>
                                </h1>
                            </td>
                        </tr>

                        <!-- Body Content -->
                        <tr>
                            <td style="padding: 45px 40px 35px 40px; background: #FAF9FC;">
                                <h2 style="font-family: 'Space Grotesk', sans-serif; font-size: 24px; color: #1B1130; margin-top: 0; margin-bottom: 12px; font-weight: 700;">
                                    ${title}
                                </h2>
                                <p style="font-size: 15px; color: #6B6180; line-height: 1.6; margin-top: 0; margin-bottom: 30px;">
                                    Hi <strong style="color: #1B1130;">${name}</strong>, ${description}
                                </p>

                                <!-- OTP Highlight Box -->
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background: #F1EEF7; border-radius: 16px; padding: 25px; text-align: center; margin-bottom: 30px; border: 1px solid #E4DFEE;">
                                    <tr>
                                        <td align="center">
                                            <span style="font-size: 11px; font-weight: 700; color: #6B6180; text-transform: uppercase; letter-spacing: 0.1em; display: block; margin-bottom: 10px;">
                                                Your Secure Code
                                            </span>
                                            <div style="font-family: 'IBM Plex Mono', monospace; font-size: 38px; font-weight: 600; color: #6E3AC9; letter-spacing: 8px; background: #FFFFFF; padding: 16px 24px; border-radius: 12px; display: inline-block; border: 1.5px solid #E4DFEE; box-shadow: 0 4px 12px rgba(110,58,201,0.08);">
                                                ${otp}
                                            </div>
                                            <p style="font-size: 13px; color: #8A7CAD; margin-top: 14px; margin-bottom: 0; font-weight: 500;">
                                                ⏳ This code expires in <strong style="color: #FF4B72;">${expiryText}</strong>.
                                            </p>
                                        </td>
                                    </tr>
                                </table>

                                <p style="font-size: 13.5px; color: #6B6180; line-height: 1.5; margin: 0; background: #FFFFFF; padding: 15px 20px; border-radius: 10px; border-left: 4px solid #FFB238;">
                                    <strong style="color: #1B1130;">Security Tip:</strong> Never share this code with anyone. ShopKart support will never ask for your OTP.
                                </p>
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="background-color: #F1EEF7; padding: 25px 40px; border-top: 1px solid #E4DFEE; text-align: center;">
                                <p style="font-size: 12px; color: #8A7CAD; margin: 0 0 6px 0; font-weight: 500;">
                                    &copy; 2026 ShopKart. All rights reserved.
                                </p>
                                <p style="font-size: 11px; color: #A396C2; margin: 0;">
                                    ShopKart Technologies Pvt. Ltd. &bull; Sector V, Salt Lake, Kolkata
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
  `;
};

module.exports = generateOTPEmailTemplate;
