module.exports = (orderData) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ShopKart — Delivery Notification Email</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #EEF1F5; color: #151A23; line-height: 1.6; padding: 20px; margin: 0;">

  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #E4E2DB; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 50px rgba(11,26,51,0.08);">
    
    <!-- Header -->
    <tr>
      <td align="center" style="background: linear-gradient(135deg, #0B1A33 0%, #1C3560 100%); padding: 30px;">
        <span style="font-size: 22px; font-weight: bold; color: #bc2323;">Shop<span style="color: #E4BC6B;">Kart</span></span>
      </td>
    </tr>

    <!-- Hero Block -->
    <tr>
      <td align="center" style="padding: 35px 20px 20px 20px;">
        <table border="0" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="width: 65px; height: 65px; border-radius: 50%; background-color: #3E8E6F; color: #ffffff; font-size: 30px; font-weight: bold; text-align: center; line-height: 65px;">
              ✓
            </td>
          </tr>
        </table>
        <h1 style="font-size: 22px; color: #0B1A33; margin: 15px 0 10px 0;">Your Order Has Been Delivered!</h1>
        <p style="font-size: 14px; color: #5C6572; max-width: 380px; margin: 0 auto;">Hi ${orderData.customerName}, your package was delivered successfully. We hope you love what you ordered!</p>
      </td>
    </tr>

    <!-- Status Pill -->
    <tr>
      <td align="center" style="padding: 10px 20px 25px 20px;">
        <table border="0" cellpadding="0" cellspacing="0">
          <tr>
            <td style="background-color: #E9F9F0; color: #3E8E6F; font-weight: bold; font-size: 12px; padding: 8px 18px; border-radius: 30px; border: 1px solid #C3EAD3;">
              ● DELIVERED
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Details Table -->
    <tr>
      <td style="padding: 0 25px 25px 25px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border: 1.5px solid #E4E2DB; border-radius: 10px; overflow: hidden;">
          
          <tr>
            <td style="padding: 14px 18px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #F1F0EC;">Order ID</td>
            <td align="right" style="padding: 14px 18px; font-size: 13px; color: #0B1A33; font-weight: bold; border-bottom: 1px solid #F1F0EC; font-family: monospace;">${orderData.orderId}</td>
          </tr>

          <tr>
            <td style="padding: 14px 18px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #F1F0EC;">Delivered On</td>
            <td align="right" style="padding: 14px 18px; font-size: 13px; color: #0B1A33; font-weight: bold; border-bottom: 1px solid #F1F0EC;">${orderData.deliveredAt}</td>
          </tr>

          <tr>
            <td style="padding: 14px 18px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #F1F0EC;">Received By</td>
            <td align="right" style="padding: 14px 18px; font-size: 13px; color: #0B1A33; font-weight: bold; border-bottom: 1px solid #F1F0EC;">${orderData.receivedBy}</td>
          </tr>

          <tr>
            <td style="padding: 14px 18px; font-size: 13px; color: #5C6572; font-weight: bold;">Delivered By</td>
            <td align="right" style="padding: 14px 18px; font-size: 13px; color: #0B1A33; font-weight: bold;">${orderData.deliveryAgent}</td>
          </tr>

        </table>
      </td>
    </tr>

    <!-- Rating Block -->
    <tr>
      <td style="padding: 0 25px 25px 25px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F1F0EC; border-radius: 10px; text-align: center;">
          <tr>
            <td style="padding: 20px;">
              <p style="font-size: 13.5px; color: #151A23; font-weight: bold; margin: 0 0 10px 0;">How was your experience with this order?</p>
              <span style="font-size: 24px; color: #C99A3E; letter-spacing: 4px;">★★★★★</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Buttons -->
    <tr>
      <td align="center" style="padding: 0 25px 30px 25px;">
        <table border="0" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-right: 10px;">
              <a href="${orderData.reviewUrl}" target="_blank" style="display: inline-block; background-color: #0B1A33; color: #ffffff; font-weight: bold; font-size: 13px; padding: 12px 22px; border-radius: 8px; text-decoration: none;">Write a Review</a>
            </td>
            <td>
              <a href="${orderData.helpUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #0B1A33; font-weight: bold; font-size: 13px; padding: 11px 22px; border-radius: 8px; text-decoration: none; border: 1.5px solid #E4E2DB;">Need Help?</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td align="center" style="padding: 25px; font-size: 11.5px; color: #5C6572; border-top: 1px solid #E4E2DB;">
        <p style="margin: 0 0 8px 0; font-weight: bold;">
          <a href="#" style="color: #5C6572; text-decoration: none; margin: 0 8px;">My Orders</a> · 
          <a href="#" style="color: #5C6572; text-decoration: none; margin: 0 8px;">Returns</a> · 
          <a href="#" style="color: #5C6572; text-decoration: none; margin: 0 8px;">Contact Us</a>
        </p>
        <p style="margin: 0 0 4px 0;">&copy; 2026 ShopKart. All rights reserved.</p>
        <p style="margin: 0; color: #9AA3AD; font-size: 10.5px;">ShopKart Technologies Pvt. Ltd. · Sector V, Salt Lake, Kolkata — 700091</p>
      </td>
    </tr>

  </table>

</body>
</html>
  `;
};