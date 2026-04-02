// const { Telegraf, Markup } = require("telegraf");
// const bot = new Telegraf(process.env.BOT_TOKEN);
// const { Talent, CompanyModel } = require("../models");

// const ADMIN_ID = process.env.ADMIN_ID; // O'zingizning ID-ingizni qo'ying
// const userSessions = new Map();

// function generateCode() {
//   return Math.floor(100000 + Math.random() * 900000).toString();
// }

// // Menyular
// const roleMenu = Markup.inlineKeyboard([
//   [Markup.button.callback("👨‍💻 I'm a Talent", "role_talent")],
//   [Markup.button.callback("🏢 I'm a Company", "role_company")]
// ]);

// const mainMenu = Markup.keyboard([
//   ["👤 My Profile"],
//   ["📧 Verify Email", "🔑 Reset Password"],
//   ["🎧 Connect to Support"],
//   ["🔄 Switch Account (Logout)"]
// ]).resize();

// async function findUserByTgId(tgId) {
//   let user = await Talent.findOne({ where: { telegram_id: tgId } });
//   if (user) return { user, role: "talent" };

//   user = await CompanyModel.findOne({ where: { telegram_id: tgId } });
//   if (user) return { user, role: "company" };

//   return { user: null, role: null };
// }

// // /start komandasi
// bot.start(async (ctx) => {
//   const telegramId = ctx.from.id;
//   const { user, role } = await findUserByTgId(telegramId);

//   const username = ctx.from.username ? `@${ctx.from.username}` : "No username";

//   bot.telegram.sendMessage(
//   ADMIN_ID,
//   `🚀 New user started the bot\n\n` +
//   `👤 Name: ${ctx.from.first_name} ${ctx.from.last_name || ""}\n` +
//   `🔗 Username: ${username}\n` +
//   `🆔 Telegram ID: ${telegramId}`
// );

//   if (user) {
//     return ctx.reply(
//       `Welcome back! You are logged in as a **${role.toUpperCase()}**.`,
//       { parse_mode: 'Markdown', ...mainMenu }
//     );
//   }

//   userSessions.delete(telegramId);
//   await ctx.reply(
//     "👋 Welcome to Jobify Bot!\nPlease select your account type to link your account:",
//     roleMenu
//   );
// });

// // Rol tanlash
// bot.action(/role_(.+)/, async (ctx) => {
//   const role = ctx.match[1];
//   userSessions.set(ctx.from.id, { role, step: 'awaiting_email' });
//   await ctx.answerCbQuery();
//   await ctx.reply(`Please enter your registered **${role.charAt(0).toUpperCase() + role.slice(1)} Email**:`, { parse_mode: 'Markdown' });
// });

// // Matnli va boshqa turdagi xabarlar
// bot.on(["text", "photo", "video", "voice", "document"], async (ctx) => {
//   const telegramId = ctx.from.id;
//   const input = ctx.message.text;
//   const session = userSessions.get(telegramId);

//   // 1. SUPPORT TIZIMI (Har qanday xabarni adminga yo'llash)
//   if (session && session.step === 'support_mode') {
//     if (input === "❌ Cancel Support") {
//       userSessions.delete(telegramId);
//       return ctx.reply("Support mode closed.", mainMenu);
//     }
    
//     // Adminga xabarni yuborish
//     await ctx.telegram.sendMessage(ADMIN_ID, `📩 **Support Request from ${ctx.from.first_name}** (ID: ${telegramId}):`);
//     await ctx.copyMessage(ADMIN_ID); // Xabarni (rasm, video, va h.k.) nusxasini adminga yuboradi
    
//     return ctx.reply("✅ Your message has been sent to support. They will contact you soon.");
//   }

//   // 2. PROFILNI KO'RISH
//   if (input === "👤 My Profile") {
//     const { user, role } = await findUserByTgId(telegramId);
//     if (!user) return ctx.reply("Account not found. Please use /start");

//     const skills = Array.isArray(user.skils) ? user.skils.join(", ") : "Not set";
    
//     const profileText = 
//       `👤 **PROFIL MA'LUMOTLARI**\n` +
//       `--- --- --- --- --- ---\n` +
//       `**Role:** ${role.toUpperCase()}\n` +
//       `**Name:** ${user.first_name} ${user.last_name || ''}\n` +
//       `**Email:** ${user.email}\n` +
//       `**Occupation:** ${user.occupation || 'N/A'}\n` +
//       `**Specialty:** ${user.specialty || 'N/A'}\n` +
//       `**Salary:** $${user.minimum_salary || 0}\n` +
//       `**Skills:** ${skills}\n` +
//       `**Status:** ${user.is_verified ? "✅ Verified" : "⚠️ Not Verified"}\n` +
//       `**Location:** ${user.city || ''}, ${user.country || ''}\n` +
//       `--- --- --- --- --- ---\n` +
//       `**About:** ${user.about || 'No description'}`;

//     if (user.image) {
//       return ctx.replyWithPhoto(user.image, { caption: profileText, parse_mode: 'Markdown' });
//     } else {
//       return ctx.reply(profileText, { parse_mode: 'Markdown' });
//     }
//   }

//   // 3. SUPPORT TUGMASI
//   if (input === "🎧 Connect to Support") {
//     userSessions.set(telegramId, { step: 'support_mode' });
//     return ctx.reply(
//       "🛠 **Support Mode Active**\n\nYou can send text, photos, videos, or voice messages. Our admin will receive them directly.",
//       Markup.keyboard([["❌ Cancel Support"]]).resize()
//     );
//   }

//   // 4. EMAIL ORQALI BOG'LANISH
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (input && emailRegex.test(input) && session?.step === 'awaiting_email') {
//     const Model = session.role === "talent" ? Talent : CompanyModel;
//     const user = await Model.findOne({ where: { email: input } });

//     if (!user) return ctx.reply(`❌ This email was not found in our ${session.role} database.`);

//     await user.update({ telegram_id: telegramId });
//     userSessions.delete(telegramId);
//     return ctx.reply(`✅ Success! Your ${session.role} account is now linked.`, mainMenu);
//   }

//   // Boshqa funksiyalar (Verify, Reset)
//   if (input === "📧 Verify Email") return handleRequest(ctx, "verify");
//   if (input === "🔑 Reset Password") return sendResetGuide(ctx);
//   if (input === "🔄 Switch Account (Logout)") return handleLogout(ctx);
// });

// // Funksiyalar
// async function sendResetGuide(ctx) {
//   return ctx.reply(
//     "🛠 **Password Reset Guide:**\n\n1️⃣ Go to Website.\n2️⃣ Click 'Forgot password'.\n3️⃣ Click the button below.",
//     Markup.inlineKeyboard([
//       [Markup.button.callback("🔢 Get Code", "get_reset_code")],
//       [Markup.button.callback("❌ Cancel", "cancel_action")]
//     ])
//   );
// }

// async function handleRequest(ctx, type) {
//   const { user, role } = await findUserByTgId(ctx.from.id);
//   if (!user) return ctx.reply("❌ Account not linked.");
//   if (type === "verify" && user.is_verified) return ctx.reply("✅ Already verified.");

//   const code = generateCode();
//   await user.update({
//     email_code: code,
//     email_code_expire: new Date(Date.now() + 5 * 60 * 1000)
//   });

//   return ctx.reply(`🔢 Your ${role} code: \`${code}\` \n⏳ Valid for 5 mins.`, { parse_mode: 'Markdown' });
// }

// async function handleLogout(ctx) {
//   await Talent.update({ telegram_id: null }, { where: { telegram_id: ctx.from.id } });
//   await CompanyModel.update({ telegram_id: null }, { where: { telegram_id: ctx.from.id } });
//   userSessions.delete(ctx.from.id);
//   return ctx.reply("🚪 Logged out.", Markup.removeKeyboard());
// }

// // Callback handlers
// bot.action("get_reset_code", (ctx) => { ctx.answerCbQuery(); return handleRequest(ctx, "reset"); });
// bot.action("cancel_action", (ctx) => { ctx.answerCbQuery(); return ctx.editMessageText("❌ Cancelled."); });

// bot.launch().then(() => console.log("Jobify Bot Started with Support System"));