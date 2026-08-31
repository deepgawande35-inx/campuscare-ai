const API_BASE_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('campuscare_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Login user via Backend API
 */
export async function loginApi(email, password, role) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  if (data.token) {
    localStorage.setItem('campuscare_token', data.token);
  }
  return data;
}

/**
 * Get current logged in user profile
 */
export async function getCurrentUserApi() {
  const token = localStorage.getItem('campuscare_token');
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('campuscare_token');
    }
    return null;
  }

  const data = await response.json();
  return data.user;
}

/**
 * Update user settings / profile
 */
export async function updateProfileApi(profileData) {
  const response = await fetch(`${API_BASE_URL}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update settings');
  }
  return data.user;
}

/**
 * Fetch all complaints from backend
 */
export async function getComplaintsApi(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_BASE_URL}/complaints${query ? `?${query}` : ''}`;

  const response = await fetch(url, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch complaints');
  }
  return data;
}

/**
 * Create a new complaint on backend
 */
export async function createComplaintApi(complaintData) {
  let body;
  const headers = { ...getAuthHeaders() };

  // If complaintData has an image File object, send as FormData
  if (complaintData.imageFile) {
    body = new FormData();
    body.append('title', complaintData.title);
    body.append('category', complaintData.category);
    body.append('description', complaintData.description);
    body.append('location', complaintData.location);
    body.append('priority', complaintData.priority);
    body.append('image', complaintData.imageFile);
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(complaintData);
  }

  const response = await fetch(`${API_BASE_URL}/complaints`, {
    method: 'POST',
    headers,
    body,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to submit report');
  }
  return data;
}

/**
 * Update complaint status & admin response (Admin / Professor)
 */
export async function updateComplaintStatusApi(id, { status, adminResponse }) {
  const response = await fetch(`${API_BASE_URL}/complaints/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ status, adminResponse }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to update complaint status');
  }
  return data;
}

/**
 * Clear authentication token on logout
 */
export function logoutApi() {
  localStorage.removeItem('campuscare_token');
  localStorage.removeItem('campuscare_auth');
  localStorage.removeItem('campuscare_user_session');
}
