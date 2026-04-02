module.exports = (sequelize, DataTypes) => {
  const Talent = sequelize.define("Talent", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    first_name: DataTypes.STRING(100),
    last_name: DataTypes.STRING(100),

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    gender: DataTypes.STRING(10),
    date_of_birth: DataTypes.DATEONLY,
    country: DataTypes.STRING(100),
    city: DataTypes.STRING(100),
    location: DataTypes.STRING(255),
    phone: DataTypes.STRING(30),

    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    occupation: DataTypes.STRING(150),
    specialty: DataTypes.STRING(150),
    work_type: DataTypes.STRING(30),
    workplace_type: DataTypes.STRING(30),
    minimum_salary: DataTypes.INTEGER,

    skils: DataTypes.JSONB,
    language: DataTypes.JSONB,

    image: DataTypes.TEXT,
    about: DataTypes.TEXT,

    role: {
      type: DataTypes.STRING(30),
      defaultValue: "talent",
    },
    email_code: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },

    email_code_expire: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    telegram_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      unique: true,
    },
  });

  return Talent;
};
