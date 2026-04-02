const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path"); // Rasmlar yo'li uchun qo'shildi
const cookieParser = require('cookie-parser');
const sequelize = require("./config/database");
const setupSwagger = require("./swagger/swagger");
const seedAdmin = require('./utils/seedAdmin');

// Routes
const talentRoutes = require("./routes/talents.routes");
const companyRoutes = require("./routes/companies.routes");
const jobRoutes = require("./routes/jobs.routes");
const jobApplicationRoutes = require("./routes/job_applications.routes");
const adminRoutes = require("./routes/admin.routes");
const contactRoutes = require('./routes/contacts.routes');
const notificationRoutes = require('./routes/notification.routes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Form-data uchun qo'shildi
app.use(cookieParser());
app.use(cors({
  origin: true, // Frontenddan so'rov kelishiga ruxsat
  credentials: true, // Cookie va Tokenlar uchun muhim
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// 🔥 Statik papka: Yuklangan rasmlarni ko'rish imkonini beradi
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger Documentation
setupSwagger(app);

// API Routes
app.use('/api/talent', talentRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/job-applications', jobApplicationRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

/* ==========================================================================
   DATABASE CONNECTION & SYNC
   ========================================================================== */
// Diqqat: { alter: true } bazadagi ma'lumotlarni o'chirmasdan yangi ustunlarni (otpCode, isVerified) qo'shadi
sequelize
  .sync({ alter: true }) 
  .then(async () => {
    console.log("Bazaga muvaffaqiyatli ulandi va yangilandi ✅");

    // Default admin yaratish (agar yo'q bo'lsa)
    await seedAdmin();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`=============================================`);
      console.log(`🚀 Server ishga tushdi: PORT ${PORT}`);
      console.log(`🔗 Local:   http://localhost:${PORT}`);
      console.log(`📖 Swagger: http://localhost:${PORT}/api-docs`);
      console.log(`=============================================`);
    });
  })
  .catch((err) => {
    console.error("❌ Baza bilan bog'lanishda xatolik:", err.message);
  });