import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'hpcl_submissions';

export const getSubmissions = async () => {
    try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error reading submissions:', e);
        return [];
    }
};

export const saveSubmission = async (submission) => {
    try {
        const existing = await getSubmissions();
        const newSubmission = {
            ...submission,
            id: 'HPCL-' + Date.now().toString(36).toUpperCase(),
            timestamp: new Date().toISOString(),
        };
        existing.unshift(newSubmission);
        // Try to upload to backend (fire and forget or await)
        uploadSubmission(newSubmission).then(res => {
            if (res) console.log('Uploaded successfully to portal');
        });

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
        return newSubmission;
    } catch (e) {
        console.error('Error saving submission:', e);
        throw e;
    }
};

// Replace with your computer's local network IP
const SERVER_URL = 'http://10.103.156.144:3000/api/submit';

export const uploadSubmission = async (submission) => {
    try {
        const formData = new FormData();
        formData.append('projectNumber', submission.projectNumber);
        formData.append('yearMonth', submission.yearMonth);
        formData.append('includeGPS', String(submission.includeGPS));
        if (submission.latitude) formData.append('latitude', String(submission.latitude));
        if (submission.longitude) formData.append('longitude', String(submission.longitude));
        if (submission.address) formData.append('address', submission.address);

        if (submission.photoUri) {
            const filename = submission.photoUri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image/jpeg`;
            formData.append('photo', { uri: submission.photoUri, name: filename, type });
        }

        const response = await fetch(SERVER_URL, {
            method: 'POST',
            body: formData,
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        if (!response.ok) throw new Error('Server returned ' + response.status);

        return await response.json();
    } catch (e) {
        console.log('Upload failed (offline mode):', e.message);
        return null;
    }
};

export const clearSubmissions = async () => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.error('Error clearing submissions:', e);
    }
};
