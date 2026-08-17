const Wishlist = require("../models/wishlistModel");
const Product = require("../models/Product");
const  Cart = require("../models/cartModel")
class WishlistController {
  // ১.
  
  static async getWishlist(req, res) {
    try {
      const userId = req.user._id || req.user.id;
      
      // Wishlist na thakle automatic ekta blank wishlist find ba create kore nibe (upsert)
      let wishlist = await Wishlist.findOne({ userId }).populate("products");
      
      if (!wishlist) {
        wishlist = await Wishlist.create({ userId, products: [] });
      }

     

      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({ success: true, wishlist });
      }
// const wishlist = await Wishlist.findOne({ userId: req.user?._id });
      const wishlistCount = wishlist ? wishlist.products.length : 0;

      const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;
      return res.render("customer/wishlist", {
        title: "My Wishlist",
        wishlist: wishlist,
        user: req.user,
         wishlistCount,
        cartCount,
      });
    } catch (err) {
      console.error("Error fetching wishlist:", err);
      return res.status(500).send("Server Error");
    }
  }

 // ২. Toggle Wishlist (Add / Remove)
  static async toggleWishlist(req, res) {
    try {
      const { productId } = req.body;
      
      
      const userId = req.user?.id || req.user?._id;

      if (!userId) {
        return res.status(401).json({ success: false, message: "Please log in first." });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }

      let wishlist = await Wishlist.findOne({ userId });

      if (!wishlist) {
        wishlist = new Wishlist({
          userId, 
          products: [productId]
        });
        await wishlist.save();
        return res.status(200).json({ success: true, added: true, message: "Added to wishlist" });
      }

      const productIndex = wishlist.products.findIndex(
        (id) => id.toString() === productId
      );

      if (productIndex > -1) {
        wishlist.products.splice(productIndex, 1);
        await wishlist.save();
        return res.status(200).json({ success: true, added: false, message: "Removed from wishlist" });
      } else {
        wishlist.products.push(productId);
        await wishlist.save();
        return res.status(200).json({ success: true, added: true, message: "Added to wishlist" });
      }

    } catch (err) {
      console.error("Error toggling wishlist:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ৩. 
  static async removeFromWishlist(req, res) {
    try {
      const { productId } = req.params;
      const userId = req.user._id;

      const wishlist = await Wishlist.findOne({ userId });
      if (!wishlist) {
        return res.status(404).json({ success: false, message: "Wishlist not found" });
      }

      wishlist.products = wishlist.products.filter(id => id.toString() !== productId);
      await wishlist.save();

      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({ success: true, message: "Removed from wishlist" });
      }

      if (req.flash) req.flash("success_msg", "Item removed from wishlist");
      return res.redirect("/wishlist");

    } catch (err) {
      console.error("Error removing from wishlist:", err);
      return res.status(500).send("Server Error");
    }
  }

  // ১. Add All to Cart (Using Flash Message)
  static async addAllToCart(req, res) {
    try {
      const userId = req.user._id || req.user.id;
      const wishlist = await Wishlist.findOne({ userId }).populate("products");

      if (!wishlist || wishlist.products.length === 0) {
        if (req.flash) req.flash("error_msg", "Your wishlist is empty");
        return res.redirect("/wishlist");
      }

      let cart = await Cart.findOne({ userId });
      if (!cart) {
        cart = new Cart({ userId, items: [] });
      }

      for (let product of wishlist.products) {
        if (product.stock > 0) {
          const itemIndex = cart.items.findIndex(item => item.productId.toString() === product._id.toString());
          if (itemIndex > -1) {
            cart.items[itemIndex].quantity += 1;
          } else {
            cart.items.push({
              productId: product._id,
              price: product.price,
              quantity: 1
            });
          }
        }
      }

      await cart.save();
      if (req.flash) req.flash("success_msg", "All available items added to cart!");
      return res.redirect("/cart");
    } catch (err) {
      console.error("Error adding all to cart:", err);
      if (req.flash) req.flash("error_msg", "Server Error");
      return res.redirect("/wishlist");
    }
  }

  // ২. Share Wishlist (Using Flash Message for link copy info)
  static async shareWishlist(req, res) {
    try {
      const userId = req.user._id || req.user.id;
      const shareableLink = `${req.protocol}://${req.get('host')}/wishlist/shared/${userId}`;
      
      // Link ti copy korar jonno JSON pathate hobe kintu message flash er maddhome ba frontend handle korbe
      return res.status(200).json({ success: true, link: shareableLink });
    } catch (err) {
      console.error("Error sharing wishlist:", err);
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async addToWishlistGet(req, res) {
    try {
      const productId = req.params.productId;
      const userId = req.user?.id || req.user?._id;

      if (!userId) {
        return res.redirect("/login");
      }

      let wishlist = await Wishlist.findOne({ userId });

      if (!wishlist) {
        wishlist = new Wishlist({ userId, products: [productId] });
      } else {
        if (!wishlist.products.includes(productId)) {
          wishlist.products.push(productId);
        }
      }

      await wishlist.save();
      if (req.flash) req.flash("success_msg", "Added to wishlist");
      return res.redirect("/wishlist");
    } catch (err) {
      console.error("Error adding to wishlist via GET:", err);
      return res.status(500).send("Server Error");
    }
  }
}

module.exports = WishlistController;