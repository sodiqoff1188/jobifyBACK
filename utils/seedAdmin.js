const bcrypt = require('bcrypt');
const db = require('../models'); 
require('dotenv').config(); // 👈 BU JUDA MUHIM!

const seedAdmin = async () => {
  try {
    // 1. .env dan ma'lumotlarni olish
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminFullname = process.env.ADMIN_FULLNAME || "Super Admin";

    // 2. Agar .env o'qilmasa, konsolga aniq xabar chiqarish
    if (!adminEmail || !adminPassword) {
      console.log("⚠️  DIQQAT: .env faylidan ADMIN_EMAIL yoki ADMIN_PASSWORD o'qilmadi!");
      return;
    }

    // 3. Bazada bor-yo'qligini tekshirish
    const existingAdmin = await db.Admin.findOne({ where: { email: adminEmail } });

    if (existingAdmin) {
      console.log('👉 Admin already exists');
      return;
    }

    // 4. Parolni heshlash
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // 5. Yaratish
    await db.Admin.create({
      fullname: adminFullname,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });

    console.log('✅ Initial admin created successfully!');
  } catch (error) {
    console.error('❌ SeedAdmin xatosi:', error.message);
  }
};

module.exports = seedAdmin;