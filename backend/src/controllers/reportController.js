
const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

// Remove uploaded file if database operation fails
const removeUploadedFile = (file) => {
    if (file) {
        const filePath = path.join(__dirname, "../../uploads", file.filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
};

// CREATE report with optional photo
const createReport = async (req, res) => {
    const client = await pool.connect();

    try {
        const { category_id, title, address, description } = req.body;
        const user_id = req.user.id;

        if (!category_id || !title?.trim() || !address?.trim() || !description?.trim()) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "All report fields are required"
            });
        }

        await client.query("BEGIN");

        const category = await client.query(
            "SELECT id FROM categories WHERE id = $1",
            [category_id]
        );

        if (category.rows.length === 0) {
            await client.query("ROLLBACK");
            removeUploadedFile(req.file);

            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const result = await client.query(
            `INSERT INTO reports
             (category_id, user_id, title, address, description)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                category_id,
                user_id,
                title.trim(),
                address.trim(),
                description.trim()
            ]
        );

        const report = result.rows[0];

        // Save photo details if a photo was uploaded
        if (req.file) {
            await client.query(
                `INSERT INTO attachments
                 (report_id, uploaded_by, file_name, file_path, file_type, file_size)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                    report.id,
                    user_id,
                    req.file.originalname,
                    `uploads/${req.file.filename}`,
                    req.file.mimetype,
                    req.file.size
                ]
            );
        }

        await client.query("COMMIT");

        res.status(201).json({
            success: true,
            message: "Report created successfully",
            data: report
        });

    } catch (error) {
        await client.query("ROLLBACK");
        removeUploadedFile(req.file);

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create report"
        });

    } finally {
        client.release();
    }
};

// READ all reports
const getReports = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT reports.*, categories.name AS category_name,
                    users.full_name AS user_name,
                    COALESCE(
                        (
                            SELECT json_agg(attachments.*)
                            FROM attachments
                            WHERE attachments.report_id = reports.id
                        ),
                        '[]'::json
                    ) AS attachments
             FROM reports
             JOIN categories ON reports.category_id = categories.id
             JOIN users ON reports.user_id = users.id
             ORDER BY reports.created_at DESC`
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve reports"
        });
    }
};

// UPDATE report
const updateReport = async (req, res) => {
    try {
        const { id } = req.params;
        const { category_id, title, address, description } = req.body;
        const user_id = req.user.id;

        if (!category_id || !title?.trim() || !address?.trim() || !description?.trim()) {
            return res.status(400).json({
                success: false,
                message: "All report fields are required"
            });
        }

        const result = await pool.query(
            `UPDATE reports
             SET category_id = $1,
                 title = $2,
                 address = $3,
                 description = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5 AND user_id = $6
             RETURNING *`,
            [
                category_id,
                title.trim(),
                address.trim(),
                description.trim(),
                id,
                user_id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Report not found or you are not allowed to update it"
            });
        }

        res.status(200).json({
            success: true,
            message: "Report updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update report"
        });
    }
};

// DELETE report
const deleteReport = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const result = await pool.query(
            `DELETE FROM reports
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Report not found or you are not allowed to delete it"
            });
        }

        res.status(200).json({
            success: true,
            message: "Report deleted successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to delete report"
        });
    }
};

module.exports = {
    createReport,
    getReports,
    updateReport,
    deleteReport
};
