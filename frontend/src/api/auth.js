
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

export const registerUser = async (fullName, email, password) => {
   const response = await fetch('http://localhost:5000/api/users/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            full_name: fullName,
            email,
            password,
        }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
    }

    return result;
};
