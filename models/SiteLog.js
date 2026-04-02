const { DataTypes } = require("sequelize");
const sequelize = require("../config/database"); // Baza ulanishi yo'lini tekshiring

const SiteLog = sequelize.define("SiteLog", {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  userEmail: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  userRole: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  details: {
    type: DataTypes.TEXT,
  },
  ipAddress: {
    type: DataTypes.STRING,
  },
  userAgent: {
    type: DataTypes.STRING,
  }
});

module.exports = SiteLog;