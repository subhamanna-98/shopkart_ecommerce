const Product = require("../models/Product");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const slugify = require("slugify");
const Review = require("../models/Review");
const Offer = require("../models/offerModel");
const Coupon = require("../models/Coupon");
const Cart = require('../models/cartModel'); 
const Wishlist = require('../models/wishlistModel');
const Contact = require("../models/ContactMessage")
const Newsletter = require("../models/Newsletter")
const Order = require("../models/Order")
const User = require("../models/User")
class ProductController {
  // ১.
 static async getProductsPage(req, res) {
    try {
      const search = req.query.search || "";
      let query = {};
      if (search) {
        query.name = { $regex: search, $options: "i" };
      }

      
      const page = parseInt(req.query.page) || 1;
      const limit = 10; 
      const skip = (page - 1) * limit;

     
      const totalProducts = await Product.countDocuments(query);
      const totalPages = Math.ceil(totalProducts / limit);

      const products = await Product.find(query)
        .populate("category", "name")
        .populate("brand", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const categories = await Category.find();
      const brands = await Brand.find();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ 
          success: true, 
          products, 
          currentPage: page, 
          totalPages 
        });
      }
       const totalCategories = await Category.countDocuments();
          const totalOrders = await Order.countDocuments();
          const totalCustomers = await User.countDocuments({ role: "Customer" });
          const totalNewsletter = await Newsletter.countDocuments();
          const totalCoupons = await Coupon.countDocuments(); 
      const totalReviews = await Review.countDocuments();
      const totalContactMessages = await Contact.countDocuments();
      const totalBrands = await Brand.countDocuments();
      
      res.render("admin/products", {
        title: "Product Management",
        products,
        categories,
        brands,
        searchQuery: search,
        currentPage: page,    
        totalPages: totalPages, 
        user: req.user,
        totalCategories,
        totalOrders,
        totalCustomers,
        totalNewsletter,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalBrands,
        totalProducts
      });
    } catch (err) {
      console.error("Error fetching products:", err);
      res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  // ২.  (Create Product)
  static async createProduct(req, res) {
    try {
      const {
        name,
        sku,
        description,
        price,
        salePrice,
        stock,
        category,
        brand,
        stockStatus,
        status,
        isFeatured,
        isTrending,
        isNewArrival,
        redirectTo,
        colors,
        specifications,
        isDealOfTheDay,
        dealEndsAt,
      } = req.body;

      let thumbnail = "";
      let images = [];

      if (req.files) {
        if (req.files.thumbnail && req.files.thumbnail[0]) {
          thumbnail =
            req.files.thumbnail[0].path || req.files.thumbnail[0].secure_url;
        }
        if (req.files.images) {
          images = req.files.images.map((file) => file.path || file.secure_url);
        }
      } else if (req.file) {
        thumbnail = req.file.path || req.file.secure_url;
      }
      if (isDealOfTheDay === "on" || isDealOfTheDay === true) {
        await Product.updateMany({}, { $set: { isDealOfTheDay: false } });
      }
      const slug = slugify(name, { lower: true, strict: true });

      let parsedColors = [];
      if (colors) {
        parsedColors = typeof colors === "string" ? JSON.parse(colors) : colors;
      }

      let parsedSpecs = [];
      if (specifications) {
        parsedSpecs =
          typeof specifications === "string"
            ? JSON.parse(specifications)
            : specifications;
      }

      const newProduct = new Product({
        name,
        slug,
        sku,
        description,
        price,
        salePrice: salePrice || 0,
        stock,
        category,
        brand,
        thumbnail,
        images,
        colors: parsedColors,
        specifications: parsedSpecs,
        stockStatus: stockStatus || "In Stock",
        status: status || "Active",
        isFeatured: isFeatured === "on" || isFeatured === true,
        isTrending: isTrending === "on" || isTrending === true,
        isNewArrival: isNewArrival === "on" || isNewArrival === true,
        isDealOfTheDay: isDealOfTheDay === "on" || isDealOfTheDay === true,
        dealEndsAt: dealEndsAt || null,
      });

      await newProduct.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(201).json({
          success: true,
          message: "Product created successfully",
          product: newProduct,
        });
      }

      if (req.flash) req.flash("success_msg", "Product created successfully!");

      if (redirectTo === "dashboard") {
        return res.redirect("/admin/dashboard");
      } else {
        return res.redirect("/admin/products");
      }
    } catch (err) {
      console.error("Error creating product:", err);

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(400).json({ success: false, message: err.message });
      }

      if (req.flash) {
        req.flash("error_msg", "Failed to create product: " + err.message);
      }

      return res.redirect("/admin/products/add");
    }
  }

  static async getAddProductPage(req, res) {
    try {
      const categories = await Category.find();
      const brands = await Brand.find();
      const source = req.query.source || "products";

      res.render("admin/add-product", {
        title: "Add New Product",
        categories,
        brands,
        user: req.user,
        redirectSource: source,
      });
    } catch (err) {
      console.error("Error loading add product page:", err);
      res.redirect("/admin/products");
    }
  }

  // ৩.  (Update Product)
  static async updateProduct(req, res) {
    try {
      const productId = req.params.id;
      const existingProduct = await Product.findById(productId);

      if (!existingProduct) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res
            .status(404)
            .json({ success: false, message: "Product not found" });
        }
        if (req.flash) req.flash("error_msg", "Product not found!");
        return res.redirect("/admin/products");
      }

      const {
        name,
        sku,
        description,
        price,
        salePrice,
        stock,
        category,
        brand,
        stockStatus,
        status,
        isFeatured,
        isTrending,
        isNewArrival,
        colors,
        specifications,
        isDealOfTheDay,
        dealEndsAt,
      } = req.body;

     let thumbnail = existingProduct.thumbnail;
let images = existingProduct.images || []; 

if (req.files) {
    if (req.files.thumbnail && req.files.thumbnail[0]) {
        thumbnail =
            req.files.thumbnail[0].path || req.files.thumbnail[0].secure_url;
    }
    
    if (req.files.images && req.files.images.length > 0) {
        const newImages = req.files.images.map((file) => file.path || file.secure_url);
        
        
        images = [...existingProduct.images, ...newImages];
    }
}

if (isDealOfTheDay === "on" || isDealOfTheDay === true) {
        await Product.updateMany(
          { _id: { $ne: productId } }, 
          { $set: { isDealOfTheDay: false } }
        );
      }
      const slug = name
        ? slugify(name, { lower: true, strict: true })
        : existingProduct.slug;

      let parsedColors = existingProduct.colors;
      if (colors) {
        parsedColors = typeof colors === "string" ? JSON.parse(colors) : colors;
      }

      let parsedSpecs = existingProduct.specifications;
      if (specifications) {
        parsedSpecs =
          typeof specifications === "string"
            ? JSON.parse(specifications)
            : specifications;
      }
      const updateData = {
        name: name || existingProduct.name,
        slug,
        sku: sku || existingProduct.sku,
        description: description || existingProduct.description,
        price: price !== undefined ? price : existingProduct.price,
        salePrice:
          salePrice !== undefined ? salePrice : existingProduct.salePrice,
        stock: stock !== undefined ? stock : existingProduct.stock,
        category: category || existingProduct.category,
        brand: brand || existingProduct.brand,
        thumbnail,
        images,
        colors: parsedColors,
        specifications: parsedSpecs,
        stockStatus: stockStatus || existingProduct.stockStatus,
        status: status || existingProduct.status,
        isFeatured: isFeatured === "on" || isFeatured === true,
        isTrending: isTrending === "on" || isTrending === true,
        isNewArrival: isNewArrival === "on" || isNewArrival === true,
        isDealOfTheDay: isDealOfTheDay === "on" || isDealOfTheDay === true,
        dealEndsAt:
          dealEndsAt !== undefined ? dealEndsAt : existingProduct.dealEndsAt,
      };

      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({
          success: true,
          message: "Product updated successfully",
          product: updatedProduct,
        });
      }

      if (req.flash) req.flash("success_msg", "Product updated successfully!");
      res.redirect("/admin/products");
    } catch (err) {
      console.error("Error updating product:", err);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(400).json({ success: false, message: err.message });
      }
      if (req.flash)
        req.flash("error_msg", "Failed to update product: " + err.message);
      res.redirect("/admin/products");
    }
  }

  // ৪.  (Delete Product)
  static async deleteProduct(req, res) {
    try {
      const deletedProduct = await Product.findByIdAndDelete(req.params.id);
      if (!deletedProduct) {
        return res
          .status(404)
          .json({ success: false, message: "Product not found" });
      }
      res
        .status(200)
        .json({ success: true, message: "Product deleted successfully!" });
    } catch (err) {
      console.error("Error deleting product:", err);
      res
        .status(500)
        .json({ success: false, message: "Failed to delete product" });
    }
  }

  // ৫.
  static async getProductDetails(req, res) {
    try {
      let productId = req.params.id;
      const searchQuery = req.query.search;

      let product;

      if (searchQuery) {
        product = await Product.findOne({
          name: { $regex: searchQuery, $options: "i" },
        })
          .populate("category", "name")
          .populate("brand", "name");
      } else if (productId) {
        product = await Product.findById(productId)
          .populate("category", "name")
          .populate("brand", "name");
      }

      if (!product) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res
            .status(404)
            .json({ success: false, message: "Product not found" });
        }
        if (req.flash) req.flash("error_msg", "Product not found!");
        return res.redirect("/");
      }

      if (typeof product.colors === "string") {
        try {
          product.colors = JSON.parse(product.colors);
        } catch (e) {}
      }
      if (typeof product.specifications === "string") {
        try {
          product.specifications = JSON.parse(product.specifications);
        } catch (e) {}
      }

      const reviews = await Review.find({
        productId: product._id,
        isApproved: true,
      })
        .populate("userId", "name avatar")
        .sort({ createdAt: -1 });

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({
          success: true,
          product,
          reviews,
        });
      }

      let allImages = [];
      if (product.thumbnail) allImages.push(product.thumbnail);
      if (product.images && product.images.length > 0) {
        product.images.forEach(img => {
          if (!allImages.includes(img)) allImages.push(img);
        });
      }
      return res.render("products/details", {
        title: product.name,
        product,
        reviews,
        allImages,
        user: req.user || null,
        orderId: req.query.orderId || ''
      });
    } catch (err) {
      console.error("Error fetching product details:", err);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      if (req.flash) {
        req.flash("error_msg", "Failed to load product details.");
      }
      return res.redirect("/");
    }
  }

  
  static async getProductsByCategory(req, res) {
    try {
      const categoryId = req.params.categoryId;

      const category = await Category.findById(categoryId);
      if (!category) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res
            .status(404)
            .json({ success: false, message: "Category not found" });
        }
        if (req.flash) req.flash("error_msg", "Category not found!");
        return res.redirect("/");
      }

      const products = await Product.find({
        category: categoryId,
        status: "Active",
      })
        .populate("category", "name slug")
        .populate("brand", "name")
        .sort({ createdAt: -1 });

      const categories = await Category.find();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ success: true, category, products });
      }

   
      return res.render("shop", {
        title: category.name,
        category,
        products,
        categories,
        user: req.user || null,
      });
    } catch (err) {
      console.error("Error fetching products by category:", err);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      return res.redirect("/");
    }
  }

 
  static async getShopPage(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 9;
    const skip = (page - 1) * limit;

    let query = {};

    // ২. Category Filter
    if (req.query.category) {
      query.category = {
        $in: Array.isArray(req.query.category)
          ? req.query.category
          : [req.query.category],
      };
    }

    // ৩. Brand Filter
    if (req.query.brand) {
      query.brand = {
        $in: Array.isArray(req.query.brand)
          ? req.query.brand
          : [req.query.brand],
      };
    }

    // ৪. Price Range Filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // ৫. Search Query
    if (req.query.search) {
      query.name = { $regex: req.query.search, $options: "i" };
    }

    // ৬. Stock Filter
    if (req.query.inStock === "true") {
      query.stock = { $gt: 0 };
    }

    // ৭. Rating Filter
    if (req.query.rating) {
      query.averageRating = { $gte: Number(req.query.rating) };
    }

    // ৮. Sorting Logic
    let sortOption = { createdAt: -1 };
    if (req.query.sort === "price-low") sortOption = { price: 1 };
    else if (req.query.sort === "price-high") sortOption = { price: -1 };
    else if (req.query.sort === "newest") sortOption = { createdAt: -1 };
    else if (req.query.sort === "rating") sortOption = { averageRating: -1 };

    // 🟢 ৯. Cart & Wishlist Count Database theke ber korar logic
    let cartCount = 0;
    let wishlistCount = 0;

    if (req.user && req.user.id) {
      const cart = await Cart.findOne({ userId: req.user.id });
      if (cart && cart.items) {
        cartCount = cart.items.length;
      }

      const wishlist = await Wishlist.findOne({ userId: req.user.id });
      if (wishlist && wishlist.products) {
        wishlistCount = wishlist.products.length;
      }
    }

    // Parallel Data Fetching
    const [products, totalProducts, categories, brands] = await Promise.all([
      Product.find(query)
        .populate("category", "name")
        .populate("brand", "name")
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(query),
      Category.find(),
      Brand.find(),
    ]);

    const totalPages = Math.ceil(totalProducts / limit) || 1;

    const responseData = {
      success: true,
      title: "ShopKart — Shop All Products",
      products,
      categories,
      brands,
      currentPage: page,
      totalPages,
      totalProducts,
      query: req.query,
      user: req.user || null,
      cartCount,       
      wishlistCount,  
    };

    if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
      return res.status(200).json(responseData);
    }

    return res.render("shop", responseData);
  } catch (err) {
    console.error("Error loading shop page:", err);
    if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
      return res
        .status(500)
        .json({ success: false, message: "Server Error" });
    }
    return res.redirect("/");
  }
}
}

module.exports = ProductController;
