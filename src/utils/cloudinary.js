async function fetchWithTimeout(url, options = {}, timeoutMs = 7000) {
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

export default async function uploadImageToCloudinary(base64String) {
    if (!base64String) return null;

    const cloudName = 'kkkinhxi';
    const uploadPreset = 'ml_default';
    const base64Img = `data:image/jpg;base64,${base64String}`;

    try {
        const response = await fetchWithTimeout(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    file: base64Img,
                    upload_preset: uploadPreset,
                }),
            },
            7000
        );

        const data = await response.json();
        if (response.ok && data.secure_url) {
            return data.secure_url;
        }
        return null;
    } catch (error) {
        return null;
    }
}