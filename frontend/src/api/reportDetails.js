
const API_URL = 'http://localhost:5000/api';

const getToken = () => {
    const token = localStorage.getItem('token');

    if (!token) {
        throw new Error('Please log in to continue.');
    }

    return token;
};

// Common API request handler
const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(options.body
                ? { 'Content-Type': 'application/json' }
                : {}),
            ...options.headers
        }
    });

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
        throw new Error(
            `Server returned an unexpected response. Check API endpoint: ${endpoint}`
        );
    }

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Request failed.');
    }

    return result.data;
};

// GET comments for a report
export const getReportComments = (reportId) => {
    return apiRequest(`/comments/report/${reportId}`);
};

// CREATE comment
export const addReportComment = (reportId, commentText) => {
    return apiRequest('/comments', {
        method: 'POST',
        body: JSON.stringify({
            report_id: reportId,
            comment_text: commentText
        })
    });
};

// UPDATE comment
export const updateReportComment = (commentId, commentText) => {
    return apiRequest(`/comments/${commentId}`, {
        method: 'PUT',
        body: JSON.stringify({
            comment_text: commentText
        })
    });
};

// DELETE comment
export const deleteReportComment = (commentId) => {
    return apiRequest(`/comments/${commentId}`, {
        method: 'DELETE'
    });
};

// GET resolution updates for a report
// IMPORTANT: Backend uses /api/resolutions (plural)
export const getReportResolutionUpdates = (reportId) => {
    return apiRequest(`/resolutions/report/${reportId}`);
};
