import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import {
    fetchUnsyncedViolations,
    reassignViolationId,
    syncServerViolationsToLocal
} from '../db/database';
import uploadImageToCloudinary from './cloudinary';

let isSyncing = false;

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

function getApiUrl() {
    const hostUri = Constants.expoConfig?.hostUri;
    const ip = hostUri ? hostUri.split(':')[0] : '192.168.0.195';
    return `http://${ip}:5000/api/violations`;
}

async function readLocalImageBase64(imageUri) {
    if (!imageUri || typeof imageUri !== 'string') return null;
    if (!imageUri.startsWith('file:') && !imageUri.startsWith('content:')) return null;
    try {
        const file = new File(imageUri);
        if (!file.exists) return null;
        return await file.base64();
    } catch (error) {
        return null;
    }
}

export async function syncOfflineViolations() {
    if (isSyncing) return;
    isSyncing = true;
    try {
        const unsynced = await fetchUnsyncedViolations();
        if (!unsynced || unsynced.length === 0) return;

        const apiUrl = getApiUrl();

        for (const item of unsynced) {
            let cloudinaryUrl = item.url || null;

            if (!cloudinaryUrl) {
                const base64 = await readLocalImageBase64(item.image);
                if (base64) {
                    cloudinaryUrl = await uploadImageToCloudinary(base64);
                    if (!cloudinaryUrl) continue;
                }
            }

            try {
                const response = await fetchWithTimeout(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        description: item.description,
                        url: cloudinaryUrl,
                        date: item.date,
                        time: item.time || null,
                        userId: item.userId,
                        geolocation: item.geolocation,
                    }),
                }, 4000);

                if (response.ok) {
                    const data = await response.json();
                    await reassignViolationId(item.id, data?.id ?? item.id, cloudinaryUrl);
                }
            } catch (err) {
                break;
            }
        }
    } catch (error) {
    } finally {
        isSyncing = false;
    }
}

export async function pullServerViolations() {
    try {
        const apiUrl = getApiUrl();
        const response = await fetchWithTimeout(apiUrl, { method: 'GET' }, 4000);
        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data)) {
                await syncServerViolationsToLocal(data);
            }
        }
    } catch (error) {}
}

export async function syncAll() {
    await syncOfflineViolations();
    await pullServerViolations();
}