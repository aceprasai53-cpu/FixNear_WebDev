
const API_URL = 'http://localhost:5000/api/auth';

export const loginUser = async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email,
            password,
        }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Login failed');
    }

    return result;
};

export const registerUser = async (fullName, email, password, profilePicture) => {
    const formData = new FormData();

    formData.append('full_name', fullName);
    formData.append('email', email);
    formData.append('password', password);

    if (profilePicture) {
        formData.append('profile_picture', profilePicture);
    }

    const response = await fetch('http://localhost:5000/api/users/register', {
        method: 'POST',
        body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
    }

    return result;
};
// Update logged-in user's profile picture
export const updateProfilePicture = async (profilePicture) => {
    const formData = new FormData();
    formData.append('profile_picture', profilePicture);

    const token = localStorage.getItem('token');

    const response = await fetch(
        'http://localhost:5000/api/users/profile-picture',
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Profile picture update failed');
    }

    return result;
};