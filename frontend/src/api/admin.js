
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
            ...options.headers
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Request failed.');
    }

    return result.data;
};

// Get all registered users (Admin only)
export const getAllUsers = () => {
    return apiRequest('/users');
};

// Create category
export const createCategory = (name, description = '') => {
    return apiRequest('/categories', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, description })
    });
};

// Update category
export const updateCategory = (categoryId, name, description = '') => {
    return apiRequest(`/categories/${categoryId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, description })
    });
};

// Delete category
export const deleteCategory = (categoryId) => {
    return apiRequest(`/categories/${categoryId}`, {
        method: 'DELETE'
    });
};

// Create resolution update (Admin only)
export const createResolution = (resolutionData) => {
    const formData = new FormData();

    formData.append('report_id', resolutionData.report_id);
    formData.append('status', resolutionData.status);
    formData.append('update_note', resolutionData.update_note);

    if (resolutionData.proof_photo) {
        formData.append('proof_photo', resolutionData.proof_photo);
    }

    return apiRequest('/resolutions', {
        method: 'POST',
        body: formData
    });
};

// Update resolution update (Admin only)
export const updateResolution = (resolutionId, resolutionData) => {
    const formData = new FormData();

    formData.append('status', resolutionData.status);
    formData.append('update_note', resolutionData.update_note);

    if (resolutionData.proof_photo) {
        formData.append('proof_photo', resolutionData.proof_photo);
    }

    return apiRequest(`/resolutions/${resolutionId}`, {
        method: 'PUT',
        body: formData
    });
};

// Delete resolution update (Admin only)
export const deleteResolution = (resolutionId) => {
    return apiRequest(`/resolutions/${resolutionId}`, {
        method: 'DELETE'
    });
};
