
const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

// Remove uploaded file if database operation fails
const removeUploadedFile = (file) => {
    if (file) {
        fs.unlink(file.path, (error) => {
            if (error) {
                console.error("Failed to remove uploaded file:", error);
            }
        });
    }
};

// CREATE resolution update (Admin only)
const createResolution = async (req, res) => {
    try {
        
        const { report_id, status, update_note } = req.body;
        const admin_id = req.user.id;

        const validStatuses = ["pending", "in_progress", "resolved"];

        if (
            !Number.isInteger(Number(report_id)) ||
            Number(report_id) <= 0 ||
            !validStatuses.includes(status) ||
            !update_note?.trim()
        ) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Valid report ID, status and update note are required"
            });
        }

        const report = await pool.query(
            "SELECT id FROM reports WHERE id = $1",
            [report_id]
        );

        if (report.rows.length === 0) {
            removeUploadedFile(req.file);

            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        const proofPhotoPath = req.file
            ? `uploads/${req.file.filename}`
            : null;

        const result = await pool.query(
            `INSERT INTO resolution_updates
             (report_id, admin_id, status, update_note, proof_photo_path)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                report_id,
                admin_id,
                status,
                update_note.trim(),
                proofPhotoPath
            ]
        );

        res.status(201).json({
            success: true,
            message: "Resolution update created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        removeUploadedFile(req.file);
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create resolution update"
        });
    }
};

// READ resolution updates for a report
const getResolutions = async (req, res) => {
    try {
        const { reportId } = req.params;

        if (!Number.isInteger(Number(reportId)) || Number(reportId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID"
            });
        }

        const result = await pool.query(
            `SELECT resolution_updates.*,
                    users.full_name AS admin_name
             FROM resolution_updates
             JOIN users ON resolution_updates.admin_id = users.id
             WHERE resolution_updates.report_id = $1
             ORDER BY resolution_updates.created_at DESC`,
            [reportId]
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve resolution updates"
        });
    }
};

// UPDATE resolution update (Admin only)
const updateResolution = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, update_note } = req.body;

        const validStatuses = ["pending", "in_progress", "resolved"];

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0 ||
            !validStatuses.includes(status) ||
            !update_note?.trim()
        ) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Valid update ID, status and update note are required"
            });
        }

        const existing = await pool.query(
            "SELECT * FROM resolution_updates WHERE id = $1",
            [id]
        );

        if (existing.rows.length === 0) {
            removeUploadedFile(req.file);

            return res.status(404).json({
                success: false,
                message: "Resolution update not found"
            });
        }

        const proofPhotoPath = req.file
            ? `uploads/${req.file.filename}`
            : existing.rows[0].proof_photo_path;

        const result = await pool.query(
            `UPDATE resolution_updates
             SET status = $1,
                 update_note = $2,
                 proof_photo_path = $3
             WHERE id = $4
             RETURNING *`,
            [status, update_note.trim(), proofPhotoPath, id]
        );

        // Remove old photo only after successful database update
        if (req.file && existing.rows[0].proof_photo_path) {
            const oldFilePath = path.join(
                __dirname,
                "../../",
                existing.rows[0].proof_photo_path
            );

            fs.unlink(oldFilePath, (error) => {
                if (error && error.code !== "ENOENT") {
                    console.error("Failed to remove old proof photo:", error);
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Resolution update updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        removeUploadedFile(req.file);
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update resolution update"
        });
    }
};

// DELETE resolution update (Admin only)
const deleteResolution = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid resolution update ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM resolution_updates
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Resolution update not found"
            });
        }

        // Remove associated proof photo
        if (result.rows[0].proof_photo_path) {
            const filePath = path.join(
                __dirname,
                "../../",
                result.rows[0].proof_photo_path
            );

            fs.unlink(filePath, (error) => {
                if (error && error.code !== "ENOENT") {
                    console.error("Failed to remove proof photo:", error);
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Resolution update deleted successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to delete resolution update"
        });
    }
};

module.exports = {
    createResolution,
    getResolutions,
    updateResolution,
    deleteResolution
};
