const { Notification, Talent, CompanyModel } = require("../models");
const sendEmail = require("../utils/sendEmail"); 
const { Telegraf } = require("telegraf");

// Bot instance (O'chirib tashlamaymiz, lekin ishlatmaymiz yoki helperda qoldiramiz)
const bot = new Telegraf(process.env.BOT_TOKEN || "mock_token");

// 🔔 1. Bildirishnoma yuborish (Email + DB)
exports.sendNotification = async (req, res) => {
  try {
    const { talent_id, company_id, title, message, type } = req.body;

    // Validatsiya: Faqat bittasi bo'lishi shart
    if ((!talent_id && !company_id) || (talent_id && company_id)) {
      return res.status(400).json({
        success: false,
        message: "Faqat bitta qabul qiluvchini tanlang (talent_id yoki company_id)",
      });
    }

    let user;
    let recipientType = "";

    // Foydalanuvchini bazadan qidirish
    if (talent_id) {
      user = await Talent.findByPk(talent_id);
      recipientType = "Talent";
    } else {
      user = await CompanyModel.findByPk(company_id);
      recipientType = "Company";
    }

    if (!user) {
      return res.status(404).json({ success: false, message: `${recipientType} topilmadi` });
    }

    let sentToEmailStatus = false;

    // Telegram o'rniga Emailga yuborish
    if (user.email) {
      try {
        await sendEmail({
          email: user.email,
          subject: `Workify Notification: ${title}`,
          code: message // Utilsingizdagi text maydoniga qarab (code deb yubordik)
        });
        sentToEmailStatus = true;
      } catch (err) {
        console.error(`Email xatolik (${user.email}):`, err.message);
        sentToEmailStatus = false;
      }
    }

    // DB ga saqlash (Modeldagi sent_to_telegram ustunini ishlatamiz)
    const notification = await Notification.create({
      talent_id: talent_id || null,
      company_id: company_id || null,
      title,
      message,
      type,
      sent_to_telegram: sentToEmailStatus, // Email holatini shu yerga yozamiz
    });

    res.status(201).json({
      success: true,
      message: sentToEmailStatus 
        ? "Xabar Email va Tizimga yuborildi" 
        : "Xabar faqat Tizimga saqlandi (Emailga yuborilmadi)",
      notification,
    });

  } catch (error) {
    console.error("Umumiy xatolik:", error);
    res.status(500).json({ success: false, message: "Serverda xatolik yuz berdi" });
  }
};

// 📥 2. User notificationlarini olish
exports.getUserNotifications = async (req, res) => {
  try {
    const { talent_id, company_id } = req.query;
    let whereCondition = {};

    if (talent_id) whereCondition.talent_id = talent_id;
    if (company_id) whereCondition.company_id = company_id;

    const notifications = await Notification.findAll({
      where: whereCondition,
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ 3. O‘qilgan qilish
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);

    if (!notification)
      return res.status(404).json({ success: false, message: "Notification topilmadi" });

    notification.is_read = true;
    await notification.save();

    res.json({ success: true, message: "Notification o‘qilgan qilindi" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 🗑 4. O‘chirish
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);

    if (!notification)
      return res.status(404).json({ success: false, message: "Notification topilmadi" });

    await notification.destroy();
    res.json({ success: true, message: "Notification o‘chirildi" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 🔔 5. Helper (Eski kod saqlab qolindi, lekin emailga moslandi)
exports.sendTelegramNotification = async ({ email, title, message }) => {
  if (!email) return false;
  try {
    await sendEmail({ email, subject: title, code: message });
    return true;
  } catch (err) {
    console.log("Helper email error:", err.message);
    return false;
  }
};