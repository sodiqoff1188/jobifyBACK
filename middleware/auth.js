const jwt = require("jsonwebtoken");
const { Talent, CompanyModel } = require("../models");

const JWT_SECRET = process.env.JWT_SECRET;

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, JWT_SECRET);

    let user = await Talent.findByPk(decoded.id);
    let role = "talent";

    if (!user) {
      user = await CompanyModel.findByPk(decoded.id);
      role = "company";
    }

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role, 
    };

    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);

    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = {
  authenticate,
};
