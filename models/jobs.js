module.exports = (sequelize, DataTypes) => {
  const Job = sequelize.define("Job", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    company_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    occupation: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    specialty: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    job_type: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    workplace_type: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    salary_min: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    salary_max: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    location: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    skils: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_activate: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  });

  return Job;
};