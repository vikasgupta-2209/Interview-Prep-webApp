const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const mongoose = require("mongoose");
const path = require("path");

const { generateReport } = require("../services/ai.service.js");
const { Report } = require("../models/report.model.js");

const MAX_RESUME_CHARACTERS = 30000;
const MAX_JOB_DESCRIPTION_CHARACTERS = 20000;
const MAX_SELF_DESCRIPTION_CHARACTERS = 5000;

function requestError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function extractResumeText(file) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension === ".pdf") {
        const parser = new PDFParse({ data: new Uint8Array(file.buffer) });
        try {
            const result = await parser.getText();
            return result.text;
        } finally {
            await parser.destroy();
        }
    }

    if (extension === ".docx") {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        return result.value;
    }

    if (extension === ".txt") {
        return file.buffer.toString("utf8");
    }

    throw requestError(400, "Unsupported file type. Upload a PDF, DOCX, or TXT file.");
}

async function generateReportController(req, res, next) {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Please upload a resume file." });
        }

        const jobDescription = typeof req.body?.jobDescription === "string"
            ? req.body.jobDescription.trim()
            : "";
        const selfDescription = typeof req.body?.selfDescription === "string"
            ? req.body.selfDescription.trim()
            : "";

        if (!jobDescription || !selfDescription) {
            return res.status(400).json({
                message: "Please provide both the job description and your self-description.",
            });
        }

        if (jobDescription.length > MAX_JOB_DESCRIPTION_CHARACTERS) {
            return res.status(400).json({ message: "The job description is too long." });
        }

        if (selfDescription.length > MAX_SELF_DESCRIPTION_CHARACTERS) {
            return res.status(400).json({ message: "The self-description is too long." });
        }

        let resumeText;
        try {
            resumeText = (await extractResumeText(req.file)).trim();
        } catch (error) {
            if (error.statusCode) throw error;
            throw requestError(422, "We could not read that resume. Please try another PDF, DOCX, or TXT file.");
        }

        if (!resumeText) {
            return res.status(400).json({
                message: "No readable text was found in the resume. Scanned PDFs need OCR before upload.",
            });
        }

        if (resumeText.length > MAX_RESUME_CHARACTERS) {
            return res.status(400).json({
                message: "The extracted resume text is too long. Please upload a shorter resume.",
            });
        }

        const reportData = await generateReport({
            resume: resumeText,
            selfDescription,
            jobDescription,
        });

        const report = await Report.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...reportData,
        });

        return res.status(201).json({
            message: "Interview report generated successfully.",
            report,
        });
    } catch (error) {
        return next(error);
    }
}

async function getReportById(req, res) {
    const { reportId } = req.params;
    if (!mongoose.isValidObjectId(reportId)) {
        return res.status(400).json({ message: "Invalid report id." });
    }

    const report = await Report.findOne({ _id: reportId, user: req.user.id });
    if (!report) {
        return res.status(404).json({ message: "Report not found." });
    }

    return res.status(200).json({
        message: "Report fetched successfully.",
        report,
    });
}

async function getAllReportsOfUser(req, res) {
    const reports = await Report.find({ user: req.user.id })
        .select("title matchScore createdAt updatedAt")
        .sort({ createdAt: -1 })
        .lean();

    return res.status(200).json({
        message: "Reports fetched successfully.",
        reports,
    });
}

module.exports = {
    generateReportController,
    getReportById,
    getAllReportsOfUser,
};
