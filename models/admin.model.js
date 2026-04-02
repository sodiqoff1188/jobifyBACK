module.exports = (sequelize, DataTypes) => {
  const Admin = sequelize.define("Admin", {
    
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    fullname: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    role: {
      type: DataTypes.STRING,
      defaultValue: "admin",
    },

    profileimg_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    

  });

  return Admin;
};