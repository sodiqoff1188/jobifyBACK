const { JobApplication, Job, Talent, CompanyModel, Notification } = require("../models");
const notificationController = require("./notification.controller");
const { createLog } = require("../middleware/logger");

const create = async (req, res) => {
  try {
    const { job_id, talent_id, cover_letter } = req.body;
    let resume_url = null;

    if (req.file) {
      resume_url = req.file.location;
    }

    const application = await JobApplication.create({
      job_id,
      talent_id,
      cover_letter,
      resume_url,
    });

    const jobData = await Job.findByPk(job_id, {
      include: [{ model: CompanyModel, as: "company" }]
    });
    
    const talentData = await Talent.findByPk(talent_id);

    await createLog(req, "JOB_APPLY", `Vakansiyaga ariza topshirildi: ${jobData?.occupation || job_id}`, talent_id, "talent", talentData?.email);

    if (jobData && jobData.company) {
      const company = jobData.company;
      const title = "New job application! 📄";
      const message = `${talentData.first_name} ${talentData.last_name} your "${jobData.occupation}" has applied for your vacancy.`;

      let sentToTelegram = false;
      if (company.telegram_id) {
        sentToTelegram = await notificationController.sendTelegramNotification({
          telegram_id: company.telegram_id,
          title: title,
          message: message
        });
      }

      await Notification.create({
        company_id: company.id,
        title: title,
        message: message,
        type: "job_application",
        sent_to_telegram: sentToTelegram
      });
    }

    return res.status(201).json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error("Create JobApplication error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getAll = async (req, res) => {
  try {
    const applications = await JobApplication.findAll({
      include: [
        {
          model: Job,
          as: "job",
          include: [
            { model: CompanyModel, as: "company" }
          ]
        },
        { model: Talent, as: "talent" }
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.error("GetAll JobApplications error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getById = async (req, res) => {
  try {
    const application = await JobApplication.findByPk(req.params.id, {
      include: [
        { model: Job, as: "job" },
        { model: Talent, as: "talent" },
      ],
    });

    if (!application)
      return res.status(404).json({ success: false, message: "Not found" });

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    console.error("Get JobApplication by ID error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const update = async (req, res) => {
  try {
    const { status, cover_letter } = req.body;
    const { id } = req.params;

    const application = await JobApplication.findByPk(id, {
      include: [
        { model: Job, as: "job" },
        { model: Talent, as: "talent" }
      ]
    });

    if (!application) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const oldStatus = application.status;

    if (status) application.status = status;
    if (cover_letter) application.cover_letter = cover_letter;
    if (req.file) {
      application.resume_url = req.file.location;
    }

    await application.save();

    await createLog(req, "APPLICATION_UPDATE", `Ariza holati yangilandi: ${oldStatus} -> ${status || oldStatus}`, req.user?.id, req.user?.role);

    if (status && status !== oldStatus) {
      const talent = application.talent;
      const job = application.job;

      if (talent) {
        const title = "Application status changed! 🔔";
        const statusText = status === 'accepted' ? "Accepted ✅" : 
                           status === 'rejected' ? "Rejected ❌" : status;
        
        const message = `Your application for "${job ? job.occupation : 'Vacancy'}" has been updated.\n\nNew status: ${statusText}`;

        let sentToTelegram = false;

        if (talent.telegram_id) {
          sentToTelegram = await notificationController.sendTelegramNotification({
            telegram_id: talent.telegram_id,
            title: title,
            message: message
          });
        }

        await Notification.create({
          talent_id: talent.id,
          title: title,
          message: message,
          type: "application_status_change",
          sent_to_telegram: sentToTelegram
        });
      }
    }

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    console.error("Update JobApplication error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const deleteApplication = async (req, res) => {
  try {
    const application = await JobApplication.findByPk(req.params.id);
    if (!application)
      return res.status(404).json({ success: false, message: "Not found" });

    const appId = application.id;
    await application.destroy();
    
    await createLog(req, "APPLICATION_DELETE", `Ariza o'chirildi. ID: ${appId}`, req.user?.id, req.user?.role);

    return res
      .status(200)
      .json({ success: true, message: "Job application deleted" });
  } catch (error) {
    console.error("Delete JobApplication error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  deleteApplication,
};