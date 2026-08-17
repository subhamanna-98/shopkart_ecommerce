const Product = require("../models/Product");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const Newsletter = require("../models/Newsletter");
const Order = require("../models/Order");
const User = require("../models/User");
const Coupon = require("../models/Coupon")
const Review = require("../models/Review")
const  Contact = require("../models/ContactMessage")
exports.getDashboard = async (req, res) => {
  try {
    const user = req.user;

    const { search, category, brand, availability, sort } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;
    if (brand) filter.brand = brand;

    if (availability === "inStock") {
      filter.stock = { $gt: 5 };
    } else if (availability === "lowStock") {
      filter.stock = { $lte: 5, $gt: 0 };
    } else if (availability === "outOfStock") {
      filter.stock = 0;
    }

    let sortQuery = { createdAt: -1 };
    if (sort === "priceLow") sortQuery = { price: 1 };
    else if (sort === "priceHigh") sortQuery = { price: -1 };
    else if (sort === "popular") sortQuery = { sold: -1 };
    else if (sort === "rating") sortQuery = { rating: -1 };

    const totalProducts = await Product.countDocuments();
    const outOfStockCount = await Product.countDocuments({ stock: 0 });
    const lowStockCount = await Product.countDocuments({
      stock: { $lte: 5, $gt: 0 },
    });
    const totalCategories = await Category.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({ role: "Customer" });
    const totalNewsletter = await Newsletter.countDocuments();
    const totalCoupons = await Coupon.countDocuments(); 
const totalReviews = await Review.countDocuments();
const totalContactMessages = await Contact.countDocuments();
const totalBrands = await Brand.countDocuments();
    const salesData = await Order.aggregate([
      { $match: { currentStatus: "Delivered" } },
      { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
    ]);
    const totalSales = salesData.length > 0 ? salesData[0].totalSales : 0;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayOrdersCount = await Order.countDocuments({
      createdAt: { $gte: startOfDay },
    });
    const todaySalesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay },
          orderStatus: { $ne: "Cancelled" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const todaySales = todaySalesData.length > 0 ? todaySalesData[0].total : 0;

    const startOfThisMonth = new Date();
    startOfThisMonth.setDate(1);
    startOfThisMonth.setHours(0, 0, 0, 0);

    const todayNewCustomers = await User.countDocuments({
      role: "Customer",
      createdAt: { $gte: startOfThisMonth },
    });

    const pendingActionsCount = await Order.countDocuments({
      currentStatus: { $in: ["Pending", "Processing"] },
    });

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(4)
      .populate("userId", "name email avatar");
    const lowStockProducts = await Product.find({
      stock: { $lte: 5, $gt: 0 },
    }).limit(4);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          orderStatus: { $ne: "Cancelled" },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalDailySales: { $sum: "$totalAmount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    let chartValues = weeklyRevenue.map((item) => item.totalDailySales);
    let chartLabels = weeklyRevenue.map((item) => item._id);

    if (chartValues.length === 0) {
      chartValues = [0, 0, 0, 0, 0, 0, 0];
      chartLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    }

    const maxVal = Math.max(...chartValues, 100);
    const chartWidth = 700;
    const chartHeight = 185;

    const pointsArray = chartValues.map((val, idx) => {
      const cx = (idx / (chartValues.length - 1 || 1)) * chartWidth;
      const cy = chartHeight - (val / maxVal) * (chartHeight - 30);
      const isMax = val === Math.max(...chartValues);

      return {
        cx: isNaN(cx) ? 0 : cx,
        cy: isNaN(cy) ? chartHeight : cy,
        value: val,
        highlight: isMax,
      };
    });

    let linePathStr = "";
    pointsArray.forEach((pt, idx) => {
      linePathStr += idx === 0 ? `M ${pt.cx} ${pt.cy}` : ` L ${pt.cx} ${pt.cy}`;
    });

    const areaPathStr = `${linePathStr} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`;

    let peakVal = Math.max(...chartValues, 0);
    let peakIndex = chartValues.indexOf(peakVal);
    let peakTitle = chartLabels[peakIndex] || "Today";

    const revenueChart = {
      areaPath: areaPathStr,
      linePath: linePathStr,
      points: pointsArray,
      labels: chartLabels,
      peakLabel: {
        title: `Peak (${peakTitle})`,
        value: `₹${peakVal.toLocaleString("en-IN")}`,
      },
    };

    // Revenue Summary Calculator
    const totalWeekSales = chartValues.reduce((acc, curr) => acc + curr, 0);
    const dailyAvgSales = Math.round(
      totalWeekSales / (chartValues.length || 1)
    );

    const revenueSummary = {
      totalThisWeek: `₹${totalWeekSales.toLocaleString("en-IN")}`,
      dailyAverage: `₹${dailyAvgSales.toLocaleString("en-IN")}`,
      vsLastWeek: "+15.4%",
    };

    const dailyTargetGoal = 120000;

    const todaySalesDataForTarget = await Order.aggregate([
      {
        $match: {
          currentStatus: "Delivered",
          createdAt: { $gte: startOfDay },
        },
      },
      { $group: { _id: null, totalToday: { $sum: "$totalAmount" } } },
    ]);

    const dailyCurrentAchieved =
      todaySalesDataForTarget.length > 0
        ? todaySalesDataForTarget[0].totalToday
        : 0;

    let dailyPercentage = Math.round(
      (dailyCurrentAchieved / dailyTargetGoal) * 100
    );
    if (dailyPercentage > 100) dailyPercentage = 100;

    const dailyTarget = {
      target: `₹${dailyTargetGoal.toLocaleString("en-IN")}`,
      current: `₹${dailyCurrentAchieved.toLocaleString("en-IN")}`,
      percentage: dailyPercentage,
    };

    const orderStatusCounts = await Order.aggregate([
      { $group: { _id: "$currentStatus", count: { $sum: 1 } } },
    ]);

    let statusMap = {
      Delivered: 0,
      "In Transit": 0,
      Processing: 0,
      Cancelled: 0,
    };

    let totalOrderCountForPerc = totalOrders > 0 ? totalOrders : 1;

    orderStatusCounts.forEach((item) => {
      if (item._id) {
        let dbStatus = item._id.trim().toLowerCase();

        if (dbStatus === "delivered") {
          statusMap["Delivered"] += item.count;
        } else if (
          dbStatus === "in transit" ||
          dbStatus === "transit" ||
          dbStatus === "ready to dispatch"
        ) {
          statusMap["In Transit"] += item.count;
        } else if (dbStatus === "processing") {
          statusMap["Processing"] += item.count;
        } else if (dbStatus === "cancelled") {
          statusMap["Cancelled"] += item.count;
        }
      }
    });

    const orderStatusPerc = {
      delivered: Math.round(
        (statusMap["Delivered"] / totalOrderCountForPerc) * 100
      ),
      transit: Math.round(
        (statusMap["In Transit"] / totalOrderCountForPerc) * 100
      ),
      processing: Math.round(
        (statusMap["Processing"] / totalOrderCountForPerc) * 100
      ),
      cancelled: Math.round(
        (statusMap["Cancelled"] / totalOrderCountForPerc) * 100
      ),
    };

    // Greeting & Admin Profile Helpers for View
    const currentHour = new Date().getHours();
    let timeOfDay = "Good Morning";
    if (currentHour >= 12 && currentHour < 17) timeOfDay = "Good Afternoon";
    else if (currentHour >= 17) timeOfDay = "Good Evening";

    const greeting = { timeOfDay };

    const adminName = user && user.name ? user.name : "Subha Admin";
    const nameParts = adminName.split(" ");
    const firstName = nameParts[0];
    const initials =
      nameParts.length > 1
        ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
        : nameParts[0].substring(0, 2).toUpperCase();

    const admin = {
      name: adminName,
      firstName: firstName,
      initials: initials,
      role: user && user.role ? user.role : "Super Admin",
    };

    const stats = {
      totalSales: totalSales,
      totalOrders: totalOrders,
      totalCustomers: totalCustomers,
      totalProducts: totalProducts,
      outOfStockCount: outOfStockCount,
      salesTodayFormatted: todaySales.toLocaleString("en-IN"),
      ordersTodayCount: todayOrdersCount,
      salesTrend: 12,
      ordersTrend: 5,
      customersTrend: 8,
    };

    const sparklines = {
      sales: [40, 60, 35, 80, 55, 90, 70],
      orders: [30, 45, 60, 50, 75, 65, 85],
      customers: [20, 35, 50, 45, 60, 80, 70],
      products: [50, 40, 65, 30, 85, 60, 75],
    };

    const categories = await Category.find();
    const brands = await Brand.find();

    const stockProducts = await Product.find(filter)
      .populate("category brand")
      .sort(sortQuery);

    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(5);
    const totalSubscribers = await Newsletter.countDocuments();

    // Top Products 
    const topProducts = await Order.aggregate([
      {
        $match: {
          currentStatus: { $ne: "Cancelled" },
        },
      },

      { $unwind: "$items" },

      {
        $group: {
          _id: "$items.productId",
          totalRevenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
        },
      },

      { $sort: { totalRevenue: -1 } },

      { $limit: 4 },

      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo",
        },
      },

      { $unwind: "$productInfo" },

      {
        $project: {
          _id: 1,
          totalRevenue: 1,
          name: "$productInfo.name",
          thumbnail: "$productInfo.thumbnail",
        },
      },
    ]);

    // Sales by Category

    // Sales by Category
    const startOfThisWeek = new Date();
    startOfThisWeek.setHours(0, 0, 0, 0);
    startOfThisWeek.setDate(startOfThisWeek.getDate() - 7);

    const categorySales = await Order.aggregate([
      {
        $match: {
          currentStatus: { $ne: "Cancelled" },
          createdAt: { $gte: startOfThisWeek },
        },
      },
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
        $group: {
          _id: "$prod.category",
          categoryRevenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
    ]);

    let salesCategories = [];
    if (Array.isArray(categorySales) && categorySales.length > 0) {
      const totalCatSalesSum = categorySales.reduce(
        (acc, curr) => acc + (curr.categoryRevenue || 0),
        0
      );

      const colorPalette = [
        "#7c3aed",
        "#f59e0b",
        "#10b981",
        "#ec4899",
        "#3b82f6",
        "#6366f1",
      ];

      salesCategories = categorySales.map((item, index) => {
        let valPercentage = Math.round(
          ((item.categoryRevenue || 0) / (totalCatSalesSum || 1)) * 100
        );
        return {
          name:
            item.categoryInfo && item.categoryInfo.name
              ? item.categoryInfo.name
              : "Other",
          image:
            item.categoryInfo && item.categoryInfo.image
              ? item.categoryInfo.image
              : null,
          val: valPercentage,
          color: colorPalette[index % colorPalette.length],
        };
      });
    }

    // Weekly Order Activity
    const orderActivity = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            dayOfWeek: { $dayOfWeek: "$createdAt" },
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    const daysOfWeekList = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const weeklyActivity = daysOfWeekList.map((dayName, index) => {
      const matchedActivity = orderActivity.find(
        (item) => item._id && item._id.dayOfWeek === index + 1
      );
      const count = matchedActivity ? matchedActivity.count : 0;

      let cellsCount = 4;
      let cells = [];
      for (let i = 0; i < cellsCount; i++) {
        let opacityVal =
          count > i * 2
            ? "rgba(110, 58, 201, " + (i + 1) * 0.25 + ")"
            : "#F1EEF7";
        cells.push(opacityVal);
      }

      return {
        day: dayName,
        cells: cells,
      };
    });

    const dashboardData = {
      user,
      admin,
      greeting,
      stats,
      sparklines,
      revenueChart,
      revenueSummary,
      dailyTarget,
      totalProducts,
      outOfStockCount,
      lowStockCount,
      lowStockItems: lowStockProducts,
      lowStockProducts,
      weeklyRevenue,
      totalCategories,
      totalOrders,
      totalOrdersCount: totalOrders,
      totalCustomers,
      totalSales,
      todaySales,
      todayOrdersCount,
      todayNewCustomers,
      pendingActionsCount,
      recentOrders,
      orderStatusCounts,
      orderStatusPerc,
      categories,
      brands,
      stockProducts,
      recentProducts,
      query: req.query,
      totalSubscribers,
      totalNewsletter,
      totalBrands,
      totalContactMessages,
      totalReviews,
      totalCoupons,
      topProducts,
      categorySales,
      salesCategories,
      orderActivity,
      weeklyActivity,
    };

    // Super Admin Dashboard
    if (user && user.role === "Super Admin") {
      return res.render("admin/super-dashboard", {
        ...dashboardData,
        title: "Super Admin Dashboard",
      });
    }

    // Inventory Manager Dashboard
    else if (user && user.role === "Inventory Manager") {
      return res.render("admin/inventory-dashboard", {
        ...dashboardData,
        title: "Inventory Manager Dashboard",
      });
    } else {
      return res.redirect("/");
    }
  } catch (error) {
    console.error("Dashboard Error:", error);
    if (req.flash) req.flash("error_msg", "Server Error loading dashboard");
    res.redirect("/admin/dashboard");
  }
};
