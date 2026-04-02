module.exports = (sequelize, DataTypes) => {
  const SiteLog = sequelize.define("SiteLog", {
    userId: { type: DataTypes.INTEGER, allowNull: true },
    userEmail: { type: DataTypes.STRING, allowNull: true },
    userRole: { type: DataTypes.STRING, allowNull: true },
    action: { type: DataTypes.STRING, allowNull: false }, // LOGIN_SUCCESS, JOB_CREATE va h.k.
    details: { type: DataTypes.TEXT, allowNull: true },
    ipAddress: { type: DataTypes.STRING, allowNull: true },
    userAgent: { type: DataTypes.STRING, allowNull: true },
  });

  return SiteLog;
};