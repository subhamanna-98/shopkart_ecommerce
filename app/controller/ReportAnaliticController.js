const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category")
const Brand = require("../models/Brand");
const Newsletter = require("../models/Newsletter");
const Coupon = require("../models/Coupon")
const Review = require("../models/Review")
const  Contact = require("../models/ContactMessage")

class AdminController {
  async getAdminReports(req, res) {
    try {
     
       const totalProducts = await Product.countDocuments();
          const totalCategories = await Category.countDocuments();
          const totalOrders = await Order.countDocuments();
          const totalCustomers = await User.countDocuments({ role: "Customer" });
          const totalNewsletter = await Newsletter.countDocuments();
          const totalCoupons = await Coupon.countDocuments(); 
      const totalReviews = await Review.countDocuments();
      const totalContactMessages = await Contact.countDocuments();
      const totalBrands = await Brand.countDocuments();
      const totalinventory = await Newsletter.countDocuments()
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      
      const fourteenDaysAgo = new Date();
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

   
      const currentOrdersCount = await Order.countDocuments({
        createdAt: { $gte: sevenDaysAgo },
      });
      const prevOrdersCount = await Order.countDocuments({
        createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      });

      const currentRevData = await Order.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        { $group: { _id: null, totalRev: { $sum: "$totalAmount" } } },
      ]);
      const totalRevenue =
        currentRevData.length > 0 ? currentRevData[0].totalRev : 0;

      const prevRevData = await Order.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
            createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
          },
        },
        { $group: { _id: null, totalRev: { $sum: "$totalAmount" } } },
      ]);
      const prevRevenue = prevRevData.length > 0 ? prevRevData[0].totalRev : 0;

      const revGrowth =
        prevRevenue > 0
          ? (((totalRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1)
          : 100;
      const orderGrowth =
        prevOrdersCount > 0
          ? (
              ((currentOrdersCount - prevOrdersCount) / prevOrdersCount) *
              100
            ).toFixed(1)
          : 100;

      const avgOrderValue =
        currentOrdersCount > 0
          ? Math.round(totalRevenue / currentOrdersCount)
          : 0;
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const newCustomersCount = await User.countDocuments({
        role: "Customer",
        createdAt: { $gte: thirtyDaysAgo },
      });
      const prevCustomersCount = await User.countDocuments({
        role: "Customer",
        createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      });
      const customerGrowth =
        prevCustomersCount > 0
          ? (
              ((newCustomersCount - prevCustomersCount) / prevCustomersCount) *
              100
            ).toFixed(1)
          : 100;

      
      const dayWiseSales = await Order.aggregate([
        {
          $group: {
            _id: { $dayOfWeek: "$createdAt" },
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      const daysMap = [
        "",
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      let weeklyChartData = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ].map((dayName) => {
        return { dayName, revenue: 0, orders: 0 };
      });

      let maxDayRev = 1;
      dayWiseSales.forEach((item) => {
        const dayName = daysMap[item._id];
        const target = weeklyChartData.find((d) => d.dayName === dayName);
        if (target) {
          target.revenue = item.revenue;
          target.orders = item.count;
          if (item.revenue > maxDayRev) maxDayRev = item.revenue;
        }
      });

      weeklyChartData = weeklyChartData.map((d) => ({
        ...d,
        heightPercent: Math.max(Math.round((d.revenue / maxDayRev) * 100), 15),
      }));

      // ৩. Sales by Category 

      const categorySales = await Order.aggregate([
        { $unwind: "$items" },
        {
          $lookup: {
            from: "products",
            localField: "items.productId",
            foreignField: "_id",
            as: "prod",
          },
        },
        { $unwind: "$prod" },
        {
          $lookup: {
            from: "categories", 
            localField: "prod.category",
            foreignField: "_id",
            as: "categoryInfo",
          },
        },
        {
          $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true },
        },
        {
          $group: {
            _id: "$categoryInfo.name", 
            rev: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
      ]);

      let totalCatRev = categorySales.reduce((acc, curr) => acc + curr.rev, 0);
      const colorsList = [
        "var(--violet)",
        "var(--marigold)",
        "var(--teal-pop)",
        "var(--rose)",
        "var(--blue)",
      ];
      const salesByCategory = categorySales.map((cat, idx) => ({
        name: cat._id || "Uncategorized",
        percentage:
          totalCatRev > 0 ? Math.round((cat.rev / totalCatRev) * 100) : 0,
        color: colorsList[idx % colorsList.length],
      }));

      // ৪. Top Selling Products
      const topProducts = await Order.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            totalSold: { $sum: "$items.quantity" },
            totalRev: {
              $sum: { $multiply: ["$items.price", "$items.quantity"] },
            },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "products",
            localField: "_id",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: true } },
      ]);

      // ৫. Customer Segments
      const usersWithOrderCount = await Order.aggregate([
        { $group: { _id: "$user", orderCount: { $sum: 1 } } },
      ]);

      let segNew = 0,
        segRepeat = 0,
        segLoyal = 0,
        segVip = 0;
      usersWithOrderCount.forEach((u) => {
        if (u.orderCount <= 1) segNew++;
        else if (u.orderCount >= 2 && u.orderCount <= 5) segRepeat++;
        else if (u.orderCount >= 6 && u.orderCount <= 15) segLoyal++;
        else segVip++;
      });

      let totalSegmentUsers = usersWithOrderCount.length || 1;
      const customerSegments = {
        total: totalSegmentUsers,
        newPct: Math.round((segNew / totalSegmentUsers) * 100),
        repeatPct: Math.round((segRepeat / totalSegmentUsers) * 100),
        loyalPct: Math.round((segLoyal / totalSegmentUsers) * 100),
        vipPct: Math.round((segVip / totalSegmentUsers) * 100),
      };

      // ৬. Coupon Performance
      const couponPerformance = await Order.aggregate([
        { $match: { couponCode: { $ne: null, $exists: true, $ne: "" } } },
        {
          $group: {
            _id: "$couponCode",
            redemptions: { $sum: 1 },
            revenueGenerated: { $sum: "$totalAmount" },
            discountGiven: { $sum: "$discount" },
          },
        },
      ]);
       
      res.render("admin/reports", {
        admin: req.user,
        totalRevenue,
        currentOrdersCount,
        avgOrderValue,
        newCustomersCount,
        revGrowth,
        orderGrowth,
        customerGrowth,
        weeklyChartData,
        salesByCategory,
        topProducts,
        customerSegments,
        couponPerformance,
        totalProducts,
        totalCategories,
        totalBrands,
        totalCustomers,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalOrders,
        totalinventory
      });
    } catch (err) {
      console.error("Reports Error:", err);
      res.status(500).send("Server Error");
    }
  }

  // customar

  // 📈 Admin: Get All Customers with 100% Dynamic Stats & Pagination
  async getCustomersPage(req, res) {
    try {
      const searchQuery = req.query.search || "";
      const filterSegment = req.query.filter || "All";
      const page = parseInt(req.query.page) || 1;
      const limit = 5;
      const skip = (page - 1) * limit;

      let matchQuery = { role: "Customer" };

      if (searchQuery) {
        matchQuery.$or = [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { phone: { $regex: searchQuery, $options: "i" } },
        ];
      }

      if (filterSegment === "Blocked") {
        matchQuery.isBlocked = true;
      }

     
      let customersPipeline = [
        { $match: matchQuery },
        {
          $lookup: {
            from: "orders",
            let: { userId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $or: [
                      { $eq: ["$user", "$$userId"] },
                      { $eq: ["$customer.userId", "$$userId"] }
                    ]
                  }
                }
              }
            ],
            as: "userOrders"
          }
        },
        {
          $addFields: {
            orderCount: { $size: "$userOrders" },
            totalSpent: { $sum: "$userOrders.totalAmount" },
            segment: {
              $cond: {
                if: { $gte: [{ $size: "$userOrders" }, 5] },
                then: "Loyal",
                else: {
                  $cond: {
                    if: { $gt: [{ $size: "$userOrders" }, 1] },
                    then: "Repeat",
                    else: "New"
                  }
                }
              }
            }
          }
        }
      ];

      if (filterSegment === "New") {
        customersPipeline.push({ $match: { orderCount: { $lte: 1 } } });
      } else if (filterSegment === "Repeat") {
        customersPipeline.push({ $match: { orderCount: { $gt: 1 } } });
      } else if (filterSegment === "Loyal") {
        customersPipeline.push({ $match: { orderCount: { $gte: 5 } } });
      } else if (filterSegment === "VIP") {
        customersPipeline.push({ $match: { totalSpent: { $gte: 10000 } } });
      }

      const totalPipeline = [...customersPipeline, { $count: "count" }];
      const totalResult = await User.aggregate(totalPipeline);
      const totalCustomers = totalResult.length > 0 ? totalResult[0].count : 0;
      const totalPages = Math.ceil(totalCustomers / limit) || 1;

      customersPipeline.push({ $sort: { createdAt: -1 } });
      customersPipeline.push({ $skip: skip });
      customersPipeline.push({ $limit: limit });

      const customers = await User.aggregate(customersPipeline);

      const blockedCount = await User.countDocuments({
        role: "Customer",
        isBlocked: true,
      });

      const allRepeatQuery = await User.aggregate([
        { $match: { role: "Customer" } },
        {
          $lookup: {
            from: "orders",
            let: { userId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $or: [
                      { $eq: ["$user", "$$userId"] },
                      { $eq: ["$customer.userId", "$$userId"] }
                    ]
                  }
                }
              }
            ],
            as: "userOrders"
          }
        },
        { $addFields: { orderCount: { $size: "$userOrders" } } },
        { $match: { orderCount: { $gt: 1 } } },
        { $count: "repeatTotal" }
      ]);
      const repeatCount = allRepeatQuery.length > 0 ? allRepeatQuery[0].repeatTotal : 0;

      const ltvResult = await Order.aggregate([
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" }, totalBuyers: { $addToSet: "$user" } } }
      ]);
      let avgLTV = 0;
      if (ltvResult.length > 0 && ltvResult[0].totalBuyers.length > 0) {
        avgLTV = Math.round(ltvResult[0].totalRevenue / ltvResult[0].totalBuyers.length);
      }

       const totalProducts = await Product.countDocuments();
          const totalCategories = await Category.countDocuments();
          const totalOrders = await Order.countDocuments();
   
          const totalNewsletter = await Newsletter.countDocuments();
          const totalCoupons = await Coupon.countDocuments(); 
      const totalReviews = await Review.countDocuments();
      const totalContactMessages = await Contact.countDocuments();
      const totalBrands = await Brand.countDocuments();
      const totalinventory = await Newsletter.countDocuments()
      res.render("admin/customers", {
        customers,
        totalCustomers,
        blockedCount,
        searchQuery,
        filterSegment,
        repeatCount,
        avgLTV,
        currentPage: page,
        totalPages,
        limit,
         totalProducts,
        totalCategories,
        totalBrands,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalOrders,
        totalinventory
      });
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).send("Internal Server Error");
    }
  }
}

module.exports = new AdminController();
