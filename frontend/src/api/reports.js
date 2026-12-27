
const API_URL = 'http://localhost:5000/api';

// Get categories
export const getCategories = async () => {
    const response = await fetch(`${API_URL}/categories`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to load categories');
    }

    return result.data;
};

// Get all reports
export const getReports = async () => {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_URL}/reports`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to load reports');
    }

    return result.data;
};

// Create report with photo, date and map coordinates
export const createReport = async (reportData) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();

    formData.append('category_id', reportData.category_id);
    formData.append('title', reportData.title);
    formData.append('address', reportData.address);
    formData.append('description', reportData.description);
    formData.append('reported_date', reportData.reported_date);

    if (reportData.latitude !== null && reportData.latitude !== undefined) {
        formData.append('latitude', reportData.latitude);
    }

    if (reportData.longitude !== null && reportData.longitude !== undefined) {
        formData.append('longitude', reportData.longitude);
    }

    if (reportData.photo) {
        formData.append('photo', reportData.photo);
    }

    const response = await fetch(`${API_URL}/reports`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to create report');
    }

    return result;
};

// Update existing report
export const updateReport = async (reportId, reportData) => {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_URL}/reports/${reportId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            category_id: reportData.category_id,
            title: reportData.title,
            address: reportData.address,
            description: reportData.description,
            reported_date: reportData.reported_date,
            latitude: reportData.latitude,
            longitude: reportData.longitude,
        }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to update report');
    }

    return result;
};

// Delete existing report
export const deleteReport = async (reportId) => {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_URL}/reports/${reportId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to delete report');
    }

    return result;
};
