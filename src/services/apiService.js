import Constants from 'expo-constants';

async function fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timer);
        return response;
    } catch (err) {
        clearTimeout(timer);
        throw err;
    }
}

export function getServerBaseUrl() {
    const hostUri = Constants.expoConfig?.hostUri;
    const ip = hostUri ? hostUri.split(':')[0] : '192.168.0.195';
    return `http://${ip}:5000/api`;
}

export async function registerApi(firstName, lastName, email, password) {
    try {
        const url = `${getServerBaseUrl()}/register`;
        const response = await fetchWithTimeout(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, email, password }),
        });

        const data = await response.json();
        if (response.ok) {
            return { success: true, user: data };
        }
        return { success: false, error: data.error || 'Registration failed' };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function loginApi(email, password) {
    try {
        const url = `${getServerBaseUrl()}/login`;
        const response = await fetchWithTimeout(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (response.ok) {
            return { success: true, user: data };
        }
        return { success: false, error: data.error || 'Invalid credentials' };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function fetchAllViolationsApi() {
    try {
        const url = `${getServerBaseUrl()}/violations`;
        const response = await fetchWithTimeout(url, { method: 'GET' });
        const data = await response.json();
        if (response.ok) {
            return { success: true, violations: data };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function fetchViolationDatesApi() {
    try {
        const url = `${getServerBaseUrl()}/violations/dates`;
        const response = await fetchWithTimeout(url, { method: 'GET' });
        const data = await response.json();
        if (response.ok) {
            return { success: true, dates: data };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function fetchViolationLocationsApi() {
    try {
        const url = `${getServerBaseUrl()}/violations/locations`;
        const response = await fetchWithTimeout(url, { method: 'GET' });
        const data = await response.json();
        if (response.ok) {
            return { success: true, locations: data };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function fetchViolationsByDateApi(date) {
    try {
        const url = `${getServerBaseUrl()}/violations/by-date/${date}`;
        const response = await fetchWithTimeout(url, { method: 'GET' });
        const data = await response.json();
        if (response.ok) {
            return { success: true, violations: data };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function fetchViolationsByLocationApi(lat, lng) {
    try {
        const url = `${getServerBaseUrl()}/violations/by-location?lat=${lat}&lng=${lng}`;
        const response = await fetchWithTimeout(url, { method: 'GET' });
        const data = await response.json();
        if (response.ok) {
            return { success: true, violations: data };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function createViolationApi(violation) {
    try {
        const url = `${getServerBaseUrl()}/violations`;
        const response = await fetchWithTimeout(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(violation),
        });
        const data = await response.json();
        if (response.ok) {
            return { success: true, id: data.id };
        }
        return { success: false, error: data.error };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

export async function deleteViolationApi(id, userId = null) {
    try {
        const queryParam = userId !== null && userId !== undefined ? `?userId=${encodeURIComponent(userId)}` : '';
        const url = `${getServerBaseUrl()}/violations/${id}${queryParam}`;
        const response = await fetchWithTimeout(url, { method: 'DELETE' });
        const data = await response.json();
        if (response.ok) {
            return { success: true };
        }
        return { success: false, error: data.error, status: response.status };
    } catch (error) {
        return { success: false, error: 'Server unreachable', isOffline: true };
    }
}

