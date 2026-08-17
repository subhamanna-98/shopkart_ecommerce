class PrivacyController {
  static renderPrivacyPage(req, res) {
    try {
      // Dynamic current date generate korar jonno
      const options = { day: 'numeric', month: 'long', year: 'numeric' };
      const currentDate = new Date().toLocaleDateString('en-GB', options); // Result: e.g., "28 July 2026"

      return res.render("pages/privacy", { 
        user: req.user || null,
        lastUpdated: currentDate // Ekhon eta automatic current date dekhabe
      });
    } catch (error) {
      console.error("Render Privacy Error:", error);
      return res.status(500).send("Server Error");
    }
  }
}

module.exports = PrivacyController;