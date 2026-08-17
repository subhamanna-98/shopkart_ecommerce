const Banner = require("../models/BannerModel");
const StaticPage = require("../models/StaticPageModel");

class CMSController {

  // ==================== BANNERS SECTION ====================

  // 1. Get All Banners & Static Pages (Admin Page)
  static async getAdminCMSPage(req, res) {
    try {
      const homepageBanners = await Banner.find({ bannerType: "Homepage Banner" }).sort({ createdAt: -1 });
      const promotionalBanners = await Banner.find({ bannerType: "Promotional Banner" }).sort({ createdAt: -1 });
      const adBanners = await Banner.find({ bannerType: "Advertisement Banner" }).sort({ createdAt: -1 });
      const staticPages = await StaticPage.find().sort({ title: 1 });

      const data = {
        user: req.user,
        homepageBanners,
        promotionalBanners,
        adBanners,
        staticPages
      };

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, data });
      }

      return res.render("admin/cms", data);
    } catch (error) {
      console.error("Get CMS Page Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(500).json({ success: false, message: "Server error" });
      }
      req.flash("error_msg", "Failed to load Banners & CMS page.");
      return res.redirect("/admin/dashboard");
    }
  }

  // 2. Create Banner
  static async createBanner(req, res) {
    try {
      const { title, subtitle, bannerType, positionTag, link, startDate, endDate, noExpiry } = req.body;
      
     let image = "";
if (req.file) {
  image = req.file.path || req.file.secure_url || req.file.url;
} else if (req.body.image) {
  image = req.body.image;
}

      const newBanner = new Banner({
        title,
        subtitle,
        bannerType,
        positionTag,
        image,
        link: link || "#",
        startDate: startDate || null,
        endDate: endDate || null,
        noExpiry: noExpiry === "on" || noExpiry === true,
        isActive: req.body.isActive === "on" || req.body.isActive === true
      });

      await newBanner.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(201).json({ success: true, message: "Banner created successfully", banner: newBanner });
      }

      if (req.flash) req.flash("success_msg", "Banner created successfully!");
      return res.redirect("back");
    } catch (error) {
      console.error("Create Banner Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(400).json({ success: false, message: error.message });
      }
      if (req.flash) req.flash("error_msg", "Failed to create banner: " + error.message);
      return res.redirect("/");
    }
  }

  // 3. Get Single Banner (For Edit Modal/API)
  static async getBannerById(req, res) {
    try {
      const banner = await Banner.findById(req.params.id);
      if (!banner) {
        return res.status(404).json({ success: false, message: "Banner not found" });
      }
      return res.status(200).json({ success: true, banner });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 4. Update Banner (Edit)
  static async updateBanner(req, res) {
    try {
      const { id } = req.params;
      const { title, subtitle, bannerType, positionTag, link, startDate, endDate, noExpiry } = req.body;

      const banner = await Banner.findById(id);
      if (!banner) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Banner not found" });
        }
        req.flash("error_msg", "Banner not found.");
        return res.redirect("/");
      }

     let image = banner.image;
if (req.file) {
  image = req.file.path || req.file.secure_url || req.file.url;
}

      banner.title = title || banner.title;
      banner.subtitle = subtitle !== undefined ? subtitle : banner.subtitle;
      banner.bannerType = bannerType || banner.bannerType;
      banner.positionTag = positionTag || banner.positionTag;
      banner.image = image;
      banner.link = link || banner.link;
      banner.startDate = startDate || banner.startDate;
      banner.endDate = endDate || banner.endDate;
      banner.noExpiry = noExpiry !== undefined ? (noExpiry === "on" || noExpiry === true) : banner.noExpiry;
      banner.isActive = req.body.isActive !== undefined ? (req.body.isActive === "on" || req.body.isActive === true) : banner.isActive;

      await banner.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, message: "Banner updated successfully", banner });
      }

      if (req.flash) req.flash("success_msg", "Banner updated successfully!");
      return res.redirect("/");
    } catch (error) {
      console.error("Update Banner Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(400).json({ success: false, message: error.message });
      }
      if (req.flash) req.flash("error_msg", "Failed to update banner: " + error.message);
      return res.redirect("/");
    }
  }

  // 5. Delete Banner
  static async deleteBanner(req, res) {
    try {
      const { id } = req.params;
      const banner = await Banner.findByIdAndDelete(id);

      if (!banner) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Banner not found" });
        }
        req.flash("error_msg", "Banner not found.");
        return res.redirect("/");
      }

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, message: "Banner deleted successfully" });
      }

      if (req.flash) req.flash("success_msg", "Banner deleted successfully.");
      return res.redirect("/");
    } catch (error) {
      console.error("Delete Banner Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(500).json({ success: false, message: "Server error" });
      }
      req.flash("error_msg", "Server error while deleting banner.");
      return res.redirect("/");
    }
  }

  // 6. Toggle Banner Status (Active/Inactive)
  static async toggleBannerStatus(req, res) {
    try {
      const { id } = req.params;
      const banner = await Banner.findById(id);

      if (!banner) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Banner not found" });
        }
        return res.status(404).send("Banner not found");
      }

      banner.isActive = !banner.isActive;
      await banner.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, message: "Status updated", isActive: banner.isActive });
      }

      return res.redirect("/");
    } catch (error) {
      console.error("Toggle Status Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(500).json({ success: false, message: "Server error" });
      }
      return res.redirect("/");
    }
  }

  // ==================== STATIC PAGES SECTION ====================

  // ==================== STATIC PAGES SECTION ====================

  // 7. Get Single Static Page (For AJAX Edit Modal)
  static async getStaticPageById (req, res) {
    try {
      console.log("Requested Page ID:", req.params.id);
      const page = await StaticPage.findById(req.params.id);
      if (!page) {
        return res.status(404).json({ success: false, message: "Static page not found" });
      }
      return res.status(200).json({ success: true, page });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 8. Update Static Page Content
  static async updateStaticPage(req, res) {
    try {
      const { id } = req.params;
      const { title, content, status } = req.body;

      const page = await StaticPage.findById(id);
      if (!page) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Static page not found" });
        }
        req.flash("error_msg", "Static page not found.");
        return res.redirect("/");
      }

      page.title = title || page.title;
      page.content = content || page.content;
      page.status = status || page.status;
      await page.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, message: "Static page updated successfully", page });
      }

      if (req.flash) req.flash("success_msg", "Static page updated successfully!");
      return res.redirect("/");
    } catch (error) {
      console.error("Update Static Page Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      if (req.flash) req.flash("error_msg", "Failed to update static page.");
      return res.redirect("/");
    }
  }

  // 9. Render Static Page for Public Users (যেমন: /page/about-us)
  static async renderStaticPage(req, res) {
    try {
      const { slug } = req.params;
      const page = await StaticPage.findOne({ slug, status: "Published" });
      
      if (!page) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Page not found" });
        }
        return res.status(404).render("404", { message: "Page not found" });
      }

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, page });
      }

      return res.render("pages/static", { page, user: req.user || null });
    } catch (error) {
      console.error("Render Static Page Error:", error);
      return res.status(500).render("500", { message: "Server error" });
    }
  }



  // 6.5. Create Static Page 
  static async createStaticPage(req, res) {
    try {
      // console.log("RECEIVED REQ BODY:", req.body);
      const { title, slug, icon, group, description, status, content, pageKey } = req.body;

      
      const existingPage = await StaticPage.findOne({ slug });
      if (existingPage) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(400).json({ success: false, message: "A page with this URL slug already exists." });
        }
        if (req.flash) req.flash("error_msg", "A page with this URL slug already exists.");
        return res.redirect("/");
      }

      const newPage = new StaticPage({
        title,
        slug,
        pageKey, // <--- Ekhane pageKey add kore dilam
        icon: icon || '📦',
        group: group || 'Company',
        description,
        status: status || 'Published',
        content: content || '<p>Start writing your content here...</p>'
      });

      await newPage.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(201).json({ success: true, message: "Static page created successfully", page: newPage });
      }

      if (req.flash) req.flash("success_msg", "Static page created successfully!");
      return res.redirect("/");
    } catch (error) {
      console.error("Create Static Page Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(400).json({ success: false, message: error.message });
      }
      if (req.flash) req.flash("error_msg", "Failed to create static page: " + error.message);
      return res.redirect("/");
    }
  }

  // 7.5. Delete Static Page 
  static async deleteStaticPage(req, res) {
    try {
      const { id } = req.params;
      const page = await StaticPage.findByIdAndDelete(id);

      if (!page) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
          return res.status(404).json({ success: false, message: "Static page not found" });
        }
        if (req.flash) req.flash("error_msg", "Static page not found.");
        return res.redirect("/");
      }

      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(200).json({ success: true, message: "Static page deleted successfully" });
      }

      if (req.flash) req.flash("success_msg", "Static page deleted successfully!");
      return res.redirect("/");
    } catch (error) {
      console.error("Delete Static Page Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1 || req.path.startsWith("/api")) {
        return res.status(500).json({ success: false, message: "Server error" });
      }
      if (req.flash) req.flash("error_msg", "Failed to delete static page.");
      return res.redirect("/");
    }
  }
}

module.exports = CMSController;