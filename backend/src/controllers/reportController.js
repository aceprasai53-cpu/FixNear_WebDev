
const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

// Remove uploaded file if database operation fails
const removeUploadedFile = (file) => {
    if (!file) return;

    const filePath = path.join(__dirname, "../../uploads", file.filename);

    fs.unlink(filePath, (error) => {
        if (error && error.code !== "ENOENT") {
            console.error("Failed to remove uploaded file:", error);
        }
    });
};

// Validate date in YYYY-MM-DD format
const isValidDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
};

// Validate latitude and longitude
const parseCoordinate = (value, minimum, maximum) => {
    if (value === undefined || value === null || value === "") {
        return { valid: true, value: null };
    }

    const number = Number(value);

    if (!Number.isFinite(number) || number < minimum || number > maximum) {
        return { valid: false, value: null };
    }

    return { valid: true, value: number };
};

// CREATE report with optional photo
const createReport = async (req, res) => {
    let client;
    let transactionStarted = false;

    try {
        const {
            category_id,
            title,
            address,
            description,
            reported_date,
            latitude,
            longitude
        } = req.body;

        const user_id = req.user.id;

        if (
            !Number.isInteger(Number(category_id)) ||
            Number(category_id) <= 0 ||
            typeof title !== "string" ||
            title.trim().length < 8 ||
            title.trim().length > 200 ||
            typeof address !== "string" ||
            !address.trim() ||
            address.trim().length > 255 ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Enter a valid category, title (minimum 8 characters), address and description"
            });
        }

        if (reported_date && !isValidDate(reported_date)) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Valid reported date in YYYY-MM-DD format is required"
            });
        }

        const latitudeResult = parseCoordinate(latitude, -90, 90);
        const longitudeResult = parseCoordinate(longitude, -180, 180);

        if (
            !latitudeResult.valid ||
            !longitudeResult.valid ||
            (latitudeResult.value === null) !== (longitudeResult.value === null)
        ) {
            removeUploadedFile(req.file);

            return res.status(400).json({
                success: false,
                message: "Please provide valid latitude and longitude coordinates together"
            });
        }

        client = await pool.connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const category = await client.query(
            "SELECT id FROM categories WHERE id = $1",
            [category_id]
        );

        if (category.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            removeUploadedFile(req.file);

            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const result = await client.query(
            `INSERT INTO reports
             (category_id, user_id, title, address, description,
              reported_date, latitude, longitude)
             VALUES ($1, $2, $3, $4, $5,
                     COALESCE($6::date, CURRENT_DATE), $7, $8)
             RETURNING *`,
            [
                category_id,
                user_id,
                title.trim(),
                address.trim(),
                description.trim(),
                reported_date || null,
                latitudeResult.value,
                longitudeResult.value
            ]
        );

        const report = result.rows[0];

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
        transactionStarted = false;

        res.status(201).json({
            success: true,
            message: "Report created successfully",
            data: report
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Transaction rollback failed:", rollbackError);
            }
        }

        removeUploadedFile(req.file);
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create report"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};

// READ all reports
const getReports = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT reports.*,
                    categories.name AS category_name,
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

// UPDATE report (owner or admin)
const updateReport = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            category_id,
            title,
            address,
            description,
            reported_date,
            latitude,
            longitude
        } = req.body;

        const user_id = req.user.id;
        const user_role = req.user.role;

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0 ||
            !Number.isInteger(Number(category_id)) ||
            Number(category_id) <= 0 ||
            typeof title !== "string" ||
            title.trim().length < 8 ||
            title.trim().length > 200 ||
            typeof address !== "string" ||
            !address.trim() ||
            address.trim().length > 255 ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid report ID, category, title, address and description are required"
            });
        }

        if (reported_date && !isValidDate(reported_date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reported date"
            });
        }

        const latitudeResult = parseCoordinate(latitude, -90, 90);
        const longitudeResult = parseCoordinate(longitude, -180, 180);

        if (
            !latitudeResult.valid ||
            !longitudeResult.valid ||
            (latitudeResult.value === null) !== (longitudeResult.value === null)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid latitude or longitude coordinates"
            });
        }

        const category = await pool.query(
            "SELECT id FROM categories WHERE id = $1",
            [category_id]
        );

        if (category.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const result = await pool.query(
            `UPDATE reports
             SET category_id = $1,
                 title = $2,
                 address = $3,
                 description = $4,
                 reported_date = COALESCE($5::date, reported_date),
                 latitude = COALESCE($6::numeric, latitude),
                 longitude = COALESCE($7::numeric, longitude),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
               AND ($9 = 'admin' OR user_id = $10)
             RETURNING *`,
            [
                category_id,
                title.trim(),
                address.trim(),
                description.trim(),
                reported_date || null,
                latitudeResult.value,
                longitudeResult.value,
                id,
                user_role,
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

// DELETE report (owner or admin)
const deleteReport = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;
        const user_role = req.user.role;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM reports
             WHERE id = $1
               AND ($2 = 'admin' OR user_id = $3)
             RETURNING *`,
            [id, user_role, user_id]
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
