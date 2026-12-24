
const pool = require("../config/database");

// CREATE comment
const createComment = async (req, res) => {
    try {
        const { report_id, comment_text } = req.body;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(report_id)) || Number(report_id) <= 0 || !comment_text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Valid report ID and comment text are required"
            });
        }

        const report = await pool.query(
            "SELECT id FROM reports WHERE id = $1",
            [report_id]
        );

        if (report.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO comments (report_id, user_id, comment_text)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [report_id, user_id, comment_text.trim()]
        );

        res.status(201).json({
            success: true,
            message: "Comment created successfully",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create comment"
        });
    }
};

// READ comments for a report
const getComments = async (req, res) => {
    try {
        const { reportId } = req.params;

        if (!Number.isInteger(Number(reportId)) || Number(reportId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID"
            });
        }

        const result = await pool.query(
            `SELECT comments.*, users.full_name AS user_name
             FROM comments
             JOIN users ON comments.user_id = users.id
             WHERE comments.report_id = $1
             ORDER BY comments.created_at ASC`,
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
            message: "Failed to retrieve comments"
        });
    }
};

// UPDATE comment
const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { comment_text } = req.body;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || !comment_text?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Valid comment ID and comment text are required"
            });
        }

        const result = await pool.query(
            `UPDATE comments
             SET comment_text = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND user_id = $3
             RETURNING *`,
            [comment_text.trim(), id, user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not allowed to update it"
            });
        }

        res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to update comment"
        });
    }
};

// DELETE comment
const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM comments
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not allowed to delete it"
            });
        }

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to delete comment"
        });
    }
};

module.exports = {
    createComment,
    getComments,
    updateComment,
    deleteComment
};
