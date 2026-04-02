const { Job, CompanyModel, Talent } = require("../models");
const { Op } = require("sequelize");
const { createLog } = require("../middleware/logger");

const create = async (req, res) => {
  try {
    const {
      company_id,
      occupation,
      specialty,
      job_type,
      workplace_type,
      salary_min,
      salary_max,
      description,
      location,
      skils,
    } = req.body;

    const company = await CompanyModel.findByPk(company_id);
    if (!company) return res.status(404).json({ message: "Company not found" });

    const job = await Job.create({
      company_id,
      occupation,
      specialty,
      job_type,
      workplace_type,
      salary_min,
      salary_max,
      description,
      location,
      skils,
    });

    await createLog(req, "JOB_CREATE", `Yangi vakansiya yaratildi: ${occupation}`, company_id, "company", company.email);

    return res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const getAll = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      include: {
        model: CompanyModel,
        as: "company",
      },
    });
    return res.status(200).json(jobs);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id, {
      include: {
        model: CompanyModel,
        as: "company",
      },
    });
    if (!job) return res.status(404).json({ message: "Job not found" });
    return res.json(job);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const search = async (req, res) => {
  try {
    const { query } = req.query;
    const jobs = await Job.findAll({
      where: {
        [Op.or]: [
          { occupation: { [Op.iLike]: `%${query}%` } },
          { specialty: { [Op.iLike]: `%${query}%` } },
          { location: { [Op.iLike]: `%${query}%` } },
          { skils: { [Op.iLike]: `%${query}%` } },
        ],
      },
    });
    return res.json(jobs);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    await job.update(req.body);
    await createLog(req, "JOB_UPDATE", `Vakansiya yangilandi: ${job.occupation}`, req.user?.id, req.user?.role);

    return res.json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const jobTitle = job.occupation;
    await job.destroy();
    await createLog(req, "JOB_DELETE", `Vakansiya o'chirildi: ${jobTitle}`, req.user?.id, req.user?.role);

    return res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const getByCompany = async (req, res) => {
  try {
    const { company_id } = req.params;
    const jobs = await Job.findAll({
      where: { company_id },
    });
    return res.json(jobs);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const searchBySkillAndCompany = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    if (user.role !== "talent") {
      return res.status(403).json({ message: "Only talent users can search by skills" });
    }

    const talent = await Talent.findByPk(user.id);
    if (!talent) return res.status(404).json({ message: "Talent not found" });

    const skillsArray = talent.skills ? talent.skills.split(",").map((s) => s.trim()) : [];
    const { company_id } = req.query;

    if (skillsArray.length === 0) {
      return res.status(400).json({ message: "You have no skills defined" });
    }

    const jobs = await Job.findAll({
      where: {
        [Op.and]: [
          company_id ? { company_id } : {},
          {
            [Op.or]: skillsArray.map((skill) => ({
              skils: { [Op.iLike]: `%${skill}%` },
            })),
          },
          { skils: { [Op.iLike]: `%%` } },
        ],
      },
      include: {
        model: CompanyModel,
        as: "company",
      },
    });

    await createLog(req, "SKILL_SEARCH", `Talent o'z skillari bo'yicha qidirdi`, user.id, "talent", talent.email);

    return res.json({
      message: "Jobs matching your skills",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

module.exports = {
  create,
  getAll,
  getById,
  search,
  update,
  deleteJob,
  getByCompany,
  searchBySkillAndCompany
};