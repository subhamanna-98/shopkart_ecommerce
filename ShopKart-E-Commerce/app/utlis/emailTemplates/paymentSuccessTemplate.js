module.exports = (orderData) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ShopKart — Payment Successful Email</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #EEF1F5; color: #151A23; line-height: 1.5; padding: 20px; margin: 0;">

  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #E4E2DB; border-radius: 8px; overflow: hidden;">
    
    <!-- Header -->
    <tr>
      <td align="center" style="background-color: #0B1A33; padding: 25px;">
        <span style="font-size: 24px; font-weight: bold; color: #ffffff;">Shop<span style="color: #E4BC6B;">Kart</span></span>
      </td>
    </tr>

    <!-- Success Icon & Message -->
    <tr>
      <td align="center" style="padding: 35px 20px 20px 20px;">
        <!-- Checkmark Box (Fixed white/green visibility issue) -->
        <table border="0" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="width: 60px; height: 60px; border-radius: 50%; background-color: #3E8E6F; color: #ffffff; font-size: 30px; font-weight: bold; text-align: center; line-height: 60px;">
              ✓
            </td>
          </tr>
        </table>
        <h1 style="font-size: 22px; color: #0B1A33; margin: 15px 0 10px 0;">Payment Successful! 🎉</h1>
        <p style="font-size: 14px; color: #5C6572; max-width: 380px; margin: 0 auto;">Thank you for shopping with ShopKart. Your order has been successfully placed and payment is verified.</p>
      </td>
    </tr>

    <!-- Status Badge -->
    <tr>
      <td align="center" style="padding: 10px 20px 20px 20px;">
        <span style="display: inline-block; background-color: #E9F9F0; color: #3E8E6F; font-weight: bold; font-size: 12px; padding: 8px 16px; border-radius: 20px; border: 1px solid #C3EAD3;">
          PAID &amp; CONFIRMED
        </span>
      </td>
    </tr>

    <!-- Order Details Table -->
    <tr>
      <td style="padding: 0 20px 20px 20px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #E4E2DB; border-radius: 6px; overflow: hidden;">
          
          <tr>
            <td style="padding: 12px 15px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #F1F0EC;">Order ID</td>
            <td align="right" style="padding: 12px 15px; font-size: 13px; color: #0B1A33; font-weight: bold; border-bottom: 1px solid #F1F0EC; font-family: monospace;">${orderData.orderId}</td>
          </tr>

          <tr>
            <td style="padding: 12px 15px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #F1F0EC;">Payment ID</td>
            <td align="right" style="padding: 12px 15px; font-size: 13px; color: #0B1A33; font-weight: bold; border-bottom: 1px solid #F1F0EC;">${orderData.paymentId || "Online Payment"}</td>
          </tr>

          <tr style="background-color: #F9F9F9;">
            <td style="padding: 14px 15px; font-size: 13px; color: #5C6572; font-weight: bold; border-bottom: 1px solid #E4E2DB;">Total Amount</td>
            <td align="right" style="padding: 14px 15px; font-size: 16px; color: #C99A3E; font-weight: bold; border-bottom: 1px solid #E4E2DB; font-family: monospace;">₹${orderData.totalAmount}</td>
          </tr>

          <tr>
            <td style="padding: 12px 15px; font-size: 13px; color: #5C6572; font-weight: bold;">Delivery Address</td>
            <td align="right" style="padding: 12px 15px; font-size: 13px; color: #0B1A33; font-weight: normal;">${orderData.deliveryAddress || "Standard Delivery"}</td>
          </tr>

        </table>
      </td>
    </tr>

    <!-- Delivery Note -->
    <tr>
      <td style="padding: 0 20px 20px 20px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FBF7EE; border: 1px solid #F0DBB0; border-radius: 6px;">
          <tr>
            <td style="padding: 12px 15px; font-size: 13px; color: #151A23;">
              🚚 We will notify you once your products are shipped out. Have a great day!
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Button -->
    <tr>
      <td align="center" style="padding: 0 20px 30px 20px;">
        <a href="${orderData.trackingUrl || '#'}" target="_blank" style="display: inline-block; background-color: #C99A3E; color: #0B1A33; font-weight: bold; font-size: 14px; padding: 12px 30px; border-radius: 6px; text-decoration: none;">Track Your Order</a>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td align="center" style="background-color: #F9F9F9; padding: 20px; font-size: 11px; color: #5C6572; border-top: 1px solid #E4E2DB;">
        &copy; 2026 ShopKart. All rights reserved.
      </td>
    </tr>

  </table>

</body>
</html>
  `;
};