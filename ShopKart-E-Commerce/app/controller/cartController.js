const Cart = require("../models/cartModel");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const User = require("../models/User")
const Wishlist = require("../models/wishlistModel");
const Settings = require("../models/Setting");
class CartController {
  // 1. Get User Cart Page
  static async getCart(req, res) {
    try {
      const userId = req.user?._id || req.user?.id;

      let cart = await Cart.findOne({ userId }).populate({
        path: "items.productId",
        model: "Product",
      });

      let formattedCart = {
        items: [],
        appliedCoupon: cart ? cart.appliedCoupon : null,
      };
      let subtotal = 0;

      if (cart && cart.items && cart.items.length > 0) {
        cart.items.forEach((item) => {
          const productObj = item.productId || item.product;

          if (productObj) {
            const itemPrice = productObj.price || 0;
            subtotal += itemPrice * item.quantity;

            formattedCart.items.push({
              _id: item._id,
              product: productObj,
              quantity: item.quantity,
              size: item.size,
              color: item.color,
              price: itemPrice,
              oldPrice: productObj.salePrice || productObj.oldPrice || null,
            });
          }
        });
      }

      // Settings fetch kora
      const settings = (await Settings.findOne()) || {};

      if (cart && cart.appliedCoupon && cart.appliedCoupon.couponId) {
        const Coupon = require("../models/Coupon");
        const activeCoupon = await Coupon.findById(cart.appliedCoupon.couponId);

        if (
          !activeCoupon ||
          (activeCoupon.minPurchaseAmount &&
            subtotal < activeCoupon.minPurchaseAmount)
        ) {
          cart.appliedCoupon = undefined;
          await cart.save();
          formattedCart.appliedCoupon = null;
        }
      }

      const freeDeliveryLimit = settings.freeDeliveryLimit || 499;
      const deliveryFee = settings.deliveryCharge || 50;
      const deliveryCharge =
        subtotal >= freeDeliveryLimit
          ? 0
          : formattedCart.items.length > 0
          ? deliveryFee
          : 0;

      const discountAmount =
        formattedCart.appliedCoupon &&
        formattedCart.appliedCoupon.discountAmount
          ? formattedCart.appliedCoupon.discountAmount
          : 0;

      // ট্যাক্স হিসাব করার অংশ
      let taxAmount = 0;
      // সেটিং থেকে ট্যাক্স মেথড নিয়ে সেটিকে ছোট হাতের অক্ষরে রূপান্তর করা
      const taxMethod = (settings.taxCalculationMethod || "").toLowerCase();

      // যদি মেথডে 'exclusive' কথাটি থাকে তবেই কেবল ট্যাক্স যোগ হবে
      if (taxMethod.includes("exclusive")) {
        cart.items.forEach((item) => {
          const productObj = item.productId || item.product;
          if (productObj) {
            // ডিফল্ট ট্যাক্স রেট (যেমন 18) সংখ্যা হিসেবে নেওয়া
            let itemTaxRate = Number(settings.defaultTaxRate) || 0;

            // যদি ক্যাটাগরি ওয়াইজ আলাদা ট্যাক্স রেট থাকে
            if (productObj.category && settings.categoryTaxRates) {
              const categoryTax = settings.categoryTaxRates.find(
                (cat) =>
                  cat.category.toString() === productObj.category.toString()
              );
              if (categoryTax) {
                itemTaxRate = Number(categoryTax.taxRate) || itemTaxRate;
              }
            }

            const itemPrice = productObj.price || 0;
            const itemTotal = itemPrice * item.quantity;
            taxAmount += (itemTotal * itemTaxRate) / 100;
          }
        });
      } else {
        // Inclusive হলে কার্টে আলাদা করে ট্যাক্স যোগ হবে না (দামেসহ ইনক্লুডেড থাকে)
        taxAmount = 0;
      }

      // গ্র্যান্ড টোটাল হিসাব
      const grandTotal = Math.max(
        0,
        subtotal -
          discountAmount +
          deliveryCharge +
          (taxMethod.includes("exclusive") ? taxAmount : 0)
      );

      // Wishlist count fetch kora
      let wishlistCount = 0;
      if (userId) {
        const userWishlist = await Wishlist.findOne({ userId });
        if (userWishlist && userWishlist.products) {
          wishlistCount = userWishlist.products.length;
        }
      }

      const cartCount = formattedCart.items.reduce(
        (acc, item) => acc + item.quantity,
        0
      );

      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({
          success: true,
          cart: formattedCart,
          subtotal,
          discountAmount,
          taxAmount,
          grandTotal,
          cartCount,
          wishlistCount,
        });
      }

      return res.render("customer/cart", {
        title: "Shopping Cart",
        cart: formattedCart,
        subtotal,
        discountAmount,
        taxAmount,
        grandTotal,
        settings,
        user: req.user,
        wishlistCount,
        cartCount,
      });
    } catch (err) {
      console.error("Error fetching cart:", err);
      return res.status(500).send("Server Error");
    }
  }

  // 2. Add to Cart
  static async addToCart(req, res) {
    try {
      const { productId, quantity = 1 } = req.body;

      // Ekhane safety check add kore dilam jate undefined na hoy
      const userId = req.user?._id || req.user?.id;

      if (!userId) {
        if (req.xhr || req.headers.accept?.includes("application/json")) {
          return res
            .status(401)
            .json({ success: false, message: "Please login first" });
        }
        return res.redirect("/login");
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res
          .status(404)
          .json({ success: false, message: "Product not found" });
      }

      const price = product.salePrice > 0 ? product.salePrice : product.price;
      let cart = await Cart.findOne({ userId });

      if (!cart) {
        // Notun cart bananor somoy userId ti pass hocche
        cart = new Cart({
          userId,
          items: [{ productId, quantity: Number(quantity), price }],
          totalPrice: price * Number(quantity),
        });
      } else {
        const itemIndex = cart.items.findIndex(
          (item) => item.productId.toString() === productId
        );

        if (itemIndex > -1) {
          cart.items[itemIndex].quantity += Number(quantity);
        } else {
          cart.items.push({ productId, quantity: Number(quantity), price });
        }

        cart.totalPrice = cart.items.reduce(
          (acc, item) => acc + item.price * item.quantity,
          0
        );
      }

      await cart.save();

      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res
          .status(200)
          .json({ success: true, message: "Added to cart successfully", cart });
      }

      if (req.flash) req.flash("success_msg", "Product added to cart!");
      return res.redirect("/cart");
    } catch (err) {
      console.error("Error adding to cart:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // 3. Update Cart Quantity
  static async updateCartQuantity(req, res) {
    try {
      const { productId, quantity } = req.body;
      const userId = req.user?._id || req.user?.id;

      const cart = await Cart.findOne({ userId });
      if (!cart) {
        return res
          .status(404)
          .json({ success: false, message: "Cart not found" });
      }

      const itemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === productId
      );
      if (itemIndex > -1) {
        if (quantity <= 0) {
          cart.items.splice(itemIndex, 1);
        } else {
          cart.items[itemIndex].quantity = Number(quantity);
        }

        cart.totalPrice = cart.items.reduce(
          (acc, item) => acc + item.price * item.quantity,
          0
        );
        await cart.save();
      }

      return res
        .status(200)
        .json({ success: true, message: "Cart updated", cart });
    } catch (err) {
      console.error("Error updating cart:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // 4. Remove Item from Cart
  // 4. Remove Item from Cart
  static async removeFromCart(req, res) {
    try {
      const { productId } = req.params;
      const userId = req.user._id;

      const cart = await Cart.findOne({ userId });
      if (!cart) {
        if (req.xhr || req.headers.accept?.includes("application/json")) {
          return res
            .status(404)
            .json({ success: false, message: "Cart not found" });
        }
        if (req.flash) req.flash("error_msg", "Cart not found");
        return res.redirect("/cart");
      }

      // Ekhane productId ba item._id duita diyei check korar bebochha kora holo
      cart.items = cart.items.filter(
        (item) =>
          item.productId.toString() !== productId &&
          item._id.toString() !== productId
      );

      cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      await cart.save();

      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res
          .status(200)
          .json({ success: true, message: "Item removed from cart", cart });
      }

      if (req.flash) req.flash("success_msg", "Item removed from cart");
      return res.redirect("/cart");
    } catch (err) {
      console.error("Error removing item:", err);
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(500).json({ success: false, message: err.message });
      }
      return res.status(500).send("Server Error");
    }
  }

  // 7. Save For Later (Notun add kora holo jate Cannot GET error na ashe)
  // 5. Save For Later (Cart theke remove kore Wishlist-e pathabe)
  static async saveForLater(req, res) {
    try {
      const { itemId } = req.params;
      const userId = req.user?._id || req.user?.id;

      const cart = await Cart.findOne({ userId });
      if (!cart) {
        if (req.xhr || req.headers.accept?.includes("application/json")) {
          return res
            .status(404)
            .json({ success: false, message: "Cart not found" });
        }
        return res.redirect("/cart");
      }

      // Cart item khuje ber kora (_id ba productId diye)
      const itemToSave = cart.items.find(
        (item) =>
          item._id.toString() === itemId || item.productId.toString() === itemId
      );

      if (itemToSave) {
        const productId = itemToSave.productId;

        // Wishlist-e product ache kina check kora, na thakle add kora
        let wishlist = await Wishlist.findOne({ userId });
        if (!wishlist) {
          wishlist = new Wishlist({ userId, products: [productId] });
        } else {
          // ensure products array exists
          if (!wishlist.products) wishlist.products = [];
          if (!wishlist.products.includes(productId)) {
            wishlist.products.push(productId);
          }
        }
        await wishlist.save();

        // Cart theke item remove kora
        cart.items = cart.items.filter(
          (item) =>
            item._id.toString() !== itemId &&
            item.productId.toString() !== itemId
        );
        cart.totalPrice = cart.items.reduce(
          (acc, item) => acc + item.price * item.quantity,
          0
        );
        await cart.save();
      }

      // নতুন উইশলিস্ট কাউন্ট হিসাব করা
      const updatedWishlist = await Wishlist.findOne({ userId });
      const wishlistCount =
        updatedWishlist && updatedWishlist.products
          ? updatedWishlist.products.length
          : 0;

      // যদি AJAX রিকোয়েস্ট হয়, তবে JSON রেসপন্স রিটার্ন করবে যেন পেজ রিফ্রেশ ছাড়াই কাউন্ট আপডেট হয়
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({
          success: true,
          message: "Item moved to wishlist successfully",
          wishlistCount,
        });
      }

      if (req.flash)
        req.flash("success_msg", "Item moved to wishlist / save for later");
      return res.redirect("/cart");
    } catch (err) {
      console.error("Error saving for later:", err);
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(500).json({ success: false, message: err.message });
      }
      return res.redirect("/cart");
    }
  }

  static async applyCoupon(req, res) {
    try {
      const userId = req.user._id;
      const { couponCode } = req.body;

      if (!couponCode) {
        return res
          .status(400)
          .json({ success: false, message: "Please provide a coupon code" });
      }

      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
      });
      if (!coupon) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid or inactive coupon code" });
      }

      if (new Date() > new Date(coupon.expiresAt)) {
        return res
          .status(400)
          .json({ success: false, message: "This coupon has expired" });
      }

      const cart = await Cart.findOne({ userId });
      if (!cart || cart.items.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: "Your cart is empty" });
      }

      const subtotal = cart.items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );

      if (coupon.minPurchaseAmount && subtotal < coupon.minPurchaseAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase of ₹${coupon.minPurchaseAmount} is required for this coupon`,
        });
      }

      let discountAmount = 0;
      if (coupon.discountType === "percentage") {
        discountAmount = (subtotal * coupon.discountValue) / 100;
        if (
          coupon.maxDiscountAmount &&
          discountAmount > coupon.maxDiscountAmount
        ) {
          discountAmount = coupon.maxDiscountAmount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      cart.appliedCoupon = {
        couponId: coupon._id,
        code: coupon.code,
        discountAmount: discountAmount,
      };

      await cart.save();

      return res.status(200).json({
        success: true,
        message: "Coupon applied successfully",
      });
    } catch (error) {
      console.error("Error applying coupon:", error);
      res.status(500).send("Server Error");
    }
  }

  static async removeCoupon(req, res) {
    try {
      const userId = req.user._id;
      const cart = await Cart.findOne({ userId });

      if (!cart) {
        return res.redirect("/cart");
      }

      cart.appliedCoupon = undefined;
      await cart.save();

      return res.redirect("/cart");
    } catch (error) {
      console.error("Error removing coupon:", error);
      res.status(500).send("Server Error");
    }
  }
// Direct Checkout (Buy Now)
  static async directCheckout(req, res) {
    try {
      const { productId, quantity = 1 } = req.body;
      const userId = req.user._id;

      if (!productId) {
        return res.status(400).send("Product ID is missing");
      }

    
      let cart = await Cart.findOne({ userId });
      
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).send("Product not found");
      }

      const price = product.salePrice > 0 ? product.salePrice : product.price;

      if (!cart) {
        cart = new Cart({
          userId,
          items: [{ productId, quantity: Number(quantity), price }],
          totalPrice: price * Number(quantity),
        });
      } else {
       
        const itemIndex = cart.items.findIndex(
          (item) => item.productId.toString() === productId
        );
        if (itemIndex > -1) {
          cart.items[itemIndex].quantity = Number(quantity);
        } else {
          cart.items.push({ productId, quantity: Number(quantity), price });
        }
      }

      await cart.save();

     
      return res.redirect("/cart/checkout");
    } catch (err) {
      console.error("Direct checkout error:", err);
      return res.status(500).send("Server Error");
    }
  }
  // 5. Get Checkout Page
  static async getCheckoutPage(req, res) {
    try {
      
      const cart = await Cart.findOne({ userId: req.user._id }).populate(
        "items.productId"
      );
      
      if (!cart || cart.items.length === 0) {
        if (req.flash) req.flash("error_msg", "Your cart is empty!");
        return res.redirect("/cart");
      }

      
      const currentUser = await User.findById(req.user._id);

 
      const settings = await Settings.findOne() || {};

      
      let subtotal = 0;
      cart.items.forEach(item => {
        const product = item.productId || item.product;
        if (product) {
          subtotal += (product.price || 0) * item.quantity;
        }
      });

     
      let taxAmount = 0;
      const taxMethod = (settings.taxCalculationMethod || "Inclusive").toLowerCase();
      
      if (taxMethod.includes("exclusive")) {
        cart.items.forEach((item) => {
          const productObj = item.productId || item.product;
          if (productObj) {
            let itemTaxRate = Number(settings.defaultTaxRate) || 0;
            if (productObj.category && settings.categoryTaxRates) {
              const categoryTax = settings.categoryTaxRates.find(
                (cat) => cat.category.toString() === productObj.category.toString()
              );
              if (categoryTax) {
                itemTaxRate = Number(categoryTax.taxRate) || itemTaxRate;
              }
            }
            const itemPrice = productObj.price || 0;
            taxAmount += (itemPrice * item.quantity * itemTaxRate) / 100;
          }
        });
      }

      
      let deliveryCharge = 50; 
      if (settings.freeDeliveryLimit && subtotal >= settings.freeDeliveryLimit) {
        deliveryCharge = 0;
      }

      
      const discountAmount = cart.discountAmount || 0;

     
      const grandTotal = Math.max(
        0,
        subtotal - discountAmount + deliveryCharge + (taxMethod.includes("exclusive") ? taxAmount : 0)
      );

     
      return res.render("customer/checkout", {
        title: "Checkout",
        cart,
        user: currentUser,
        settings,
        subtotal,
        taxAmount,
        deliveryCharge,
        discountAmount,
        grandTotal,
        RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID
      });
      
    } catch (err) {
      console.error("Error loading checkout:", err);
      return res.status(500).send("Server Error");
    }
  }
  // 6. Place Order from Checkout

static async placeOrder(req, res) {
    try {
      console.log("=== PLACE ORDER FUNCTION TRIGGERED ===");
      const { selectedAddressId, paymentMethod } = req.body;
      const user = req.user;

    
      console.log("Received Address ID:", selectedAddressId);


      const freshUser = await User.findById(user._id || user.id);
      const userAddresses = freshUser ? freshUser.addresses : (user.addresses || []);

    
      let selectedAddr = null;
      if (selectedAddressId && userAddresses.length > 0) {
        selectedAddr = userAddresses.id(selectedAddressId) || 
                       userAddresses.find(addr => addr._id && addr._id.toString() === selectedAddressId);
      }

     
      if (!selectedAddr && userAddresses.length > 0) {
        selectedAddr = userAddresses.find(addr => addr.isDefault) || userAddresses[0];
      }

      if (!selectedAddr) {
        return res.status(400).json({ success: false, message: "Please select a valid delivery address." });
      }

      const cart = await Cart.findOne({ 
        $or: [{ userId: user._id }, { user: user._id }] 
      }).populate("items.productId").populate("items.product");
console.log("CART FOUND IN PLACE ORDER:", cart);
      if (!cart || !cart.items || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: "Cart is empty" });
      }

      
      let subtotal = 0;
      const orderItems = cart.items.map(item => {
        const prod = item.productId || item.product || {};
        const price = prod.price || item.price || 0;
        const productName = prod.name || prod.title || item.name || "Product Item";
        const productImage = prod.thumbnail || prod.image || (prod.images && prod.images[0]) || "";
        
        subtotal += price * item.quantity;

        return {
          productId: prod._id || item.productId || item.product,
          productName: productName,
          productImage: productImage,
          price: price,
          quantity: item.quantity,
          size: item.size || "",
          color: item.color || ""
        };
      });

     let discountAmount = cart.appliedCoupon && cart.appliedCoupon.discountAmount ? cart.appliedCoupon.discountAmount : 0;
let appliedCouponCode = cart.appliedCoupon && cart.appliedCoupon.code ? cart.appliedCoupon.code : null;
      const settings = (await Settings.findOne()) || {};
      const freeDeliveryLimit = settings.freeDeliveryLimit || 499;
      const deliveryFee = settings.deliveryCharge || 50;
      let deliveryCharge = subtotal >= freeDeliveryLimit ? 0 : deliveryFee;
      let totalAmount = Math.max(0, subtotal - discountAmount + deliveryCharge);

      const orderId = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      
      const formattedDeliveryAddress = {
        fullName: selectedAddr.fullName || selectedAddr.name || user.name || "N/A",
        street: selectedAddr.street || selectedAddr.address || selectedAddr.addressLine1 || "N/A",
        city: selectedAddr.city || "N/A",
        state: selectedAddr.state || "N/A",
        zipCode: selectedAddr.zipCode || selectedAddr.pincode || selectedAddr.zip || "N/A",
        phone: selectedAddr.phone || selectedAddr.mobile || user.phone || "N/A"
      };
let taxAmount = 0; 
const taxMethod = (settings.taxCalculationMethod || "Inclusive").toLowerCase();
if (taxMethod.includes("exclusive")) {

  cart.items.forEach((item) => {
    const productObj = item.productId || item.product || {};
    let itemTaxRate = Number(settings.defaultTaxRate) || 0;
    const itemPrice = productObj.price || item.price || 0;
    taxAmount += (itemPrice * item.quantity * itemTaxRate) / 100;
  });
}

      
      const newOrder = new Order({
        orderId,
        customer: {
          userId: user._id,
          name: user.name,
          phone: user.phone || "",
          avatar: user.avatar || "",
        },
        deliveryAddress: formattedDeliveryAddress,
        items: orderItems,
        paymentMethod: paymentMethod || "COD",
        subtotal: subtotal,
        deliveryCharge: deliveryCharge,
        totalAmount: totalAmount,
        estimatedDelivery: "Within 4-5 Business Days",
        currentStatus: "Processing",
        discount: discountAmount,      
        couponCode: appliedCouponCode,
        totalAmount: totalAmount,
        tax: taxAmount,
      });

      await newOrder.save();
console.log("SUCCESSFULLY APPLIED COUPON TO CART:", cart.appliedCoupon);
      
      await Cart.findOneAndDelete({ $or: [{ userId: user._id }, { user: user._id }] });

      return res.status(200).json({
        success: true,
        redirectUrl: `/orders/confirmation/${newOrder._id}`
      });

    } catch (err) {
      console.error("Order Place Error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = CartController;
