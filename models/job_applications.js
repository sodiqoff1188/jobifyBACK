module.exports = (sequelize, DataTypes) => {
  const JobApplication = sequelize.define("JobApplication", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    job_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    talent_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    resume_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    cover_letter: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    status: {
      type: DataTypes.STRING(30),
      allowNull: true,
      defaultValue: 'pending', 
    },
  });

  return JobApplication;
};