const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Talent = require("./talents")(sequelize, Sequelize.DataTypes);
const CompanyModel = require('./companies')(sequelize, Sequelize.DataTypes);
const Job = require('./jobs')(sequelize, Sequelize.DataTypes);
const JobApplication = require('./job_applications')(sequelize, Sequelize.DataTypes);
const Contact = require('./contacts')(sequelize, Sequelize.DataTypes);
const Notification = require('./Notification')(sequelize, Sequelize.DataTypes);
const Admin = require('./admin.model')(sequelize, Sequelize.DataTypes);
const SiteLog = require('./siteLog.model')(sequelize, Sequelize.DataTypes);

// Associations

Job.belongsTo(CompanyModel, {
  foreignKey: 'company_id',
  as: 'company'
});

CompanyModel.hasMany(Job, {
  foreignKey: 'company_id',
  as: 'jobs'
});

JobApplication.belongsTo(Job, {
  foreignKey: 'job_id',
  as: 'job'
});

JobApplication.belongsTo(Talent, {
  foreignKey: 'talent_id',
  as: 'talent'
});

Notification.belongsTo(Talent, {
  foreignKey: "talent_id",
  as: "talent",
});

Notification.belongsTo(CompanyModel, {
  foreignKey: "company_id",
  as: "company",
});

Talent.hasMany(Notification, {
  foreignKey: "talent_id",
  as: "notifications",
});

CompanyModel.hasMany(Notification, {
  foreignKey: "company_id",
  as: "notifications",
});


module.exports = {
  sequelize,
  Talent,
  CompanyModel,
  Job,
  JobApplication,
  Notification,
  Contact,
  Admin,
  SiteLog // 2. Shuni eksportga qo'shing
};
