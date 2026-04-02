module.exports = (sequelize, DataTypes) => {
  const Company = sequelize.define(
    "Company",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      company_name: { 
        type: DataTypes.STRING(255), 
        allowNull: true 
      },

      email: { 
        type: DataTypes.STRING(255), 
        allowNull: false, 
        unique: true,
        validate: { isEmail: true } // Email formatini tekshirish uchun qo'shimcha xavfsizlik
      },

      password: { 
        type: DataTypes.STRING(255), 
        allowNull: false 
      },

      phone: { 
        type: DataTypes.STRING(30), 
        allowNull: true 
      },

      website: { 
        type: DataTypes.STRING(255), 
        allowNull: true 
      },

      industry: { 
        type: DataTypes.STRING(150), 
        allowNull: true 
      },

      country: { 
        type: DataTypes.STRING(100), 
        allowNull: true 
      },

      city: { 
        type: DataTypes.STRING(100), 
        allowNull: true 
      },

      is_verified: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },

      about_company: { 
        type: DataTypes.TEXT, 
        allowNull: true 
      },

      profileimg_url: { 
        type: DataTypes.STRING, 
        allowNull: true 
      },

      // 🔐 EMAIL VERIFICATION / RESET UCHUN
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

      role: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "company",
      },
    },
    {
      // ✅ Muhim: createdAt va updatedAt ustunlarini avtomatik boshqarish
      timestamps: true, 
      underscored: true, // created_at va updated_at ko'rinishida saqlash uchun
      tableName: "Companies", // Bazadagi jadval nomi aniq bo'lishi uchun
    }
  );

  return Company;
};