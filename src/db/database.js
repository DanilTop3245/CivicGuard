import * as SQLite from "expo-sqlite";

let dbInstance = null;

export const openDatabase = async () => {
    if (dbInstance) return dbInstance;
    dbInstance = await SQLite.openDatabaseAsync('mydatabase.db');
    return dbInstance;
};

export const createViolationsTable = async () => {
    try {
        const database = await openDatabase();
        if (!database) return;
        await database.execAsync(`
            PRAGMA journal_mode = WAL;
            CREATE TABLE IF NOT EXISTS violations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                description TEXT NOT NULL,
                image BLOB,
                url TEXT,
                date TEXT NOT NULL,
                userId INTEGER,
                geolocation TEXT NOT NULL,
                isSynced INTEGER DEFAULT 0
            );
        `);
    } catch (error) {
        console.error("Error creating violations table:", error);
    }
};

export const createUsersTable = async () => {
    try {
        const database = await openDatabase();
        if (!database) return;
        await database.execAsync(`
            PRAGMA journal_mode = WAL;
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                firstName TEXT NOT NULL,
                lastName TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL
            );
        `);
    } catch (error) {
        console.error("Error creating users table:", error);
    }
};

export const registerUser = async (firstName, lastName, email, password) => {
    if (!firstName || !lastName || !email || !password) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeFirstName = String(firstName).trim();
        const safeLastName = String(lastName).trim();
        const safeEmail = String(email).trim().toLowerCase();
        const safePassword = String(password);

        const result = await database.runAsync(
            'INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)',
            [safeFirstName, safeLastName, safeEmail, safePassword]
        );
        return {
            id: result.lastInsertRowId,
            firstName: safeFirstName,
            lastName: safeLastName,
            email: safeEmail
        };
    } catch (error) {
        console.error('Error registering user:', error);
        return null;
    }
};

export const loginUser = async (email, password) => {
    if (!email || !password) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeEmail = String(email).trim().toLowerCase();
        const safePassword = String(password);

        const user = await database.getFirstAsync(
            'SELECT id, firstName, lastName, email FROM users WHERE email = ? AND password = ?',
            [safeEmail, safePassword]
        );
        return user || null;
    } catch (error) {
        console.error('Error logging in user:', error);
        return null;
    }
};

export const insertViolation = async (description, image, url, date, userId, geolocation, isSynced = 0) => {
    if (!description || !date || !geolocation) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeDescription = String(description);
        const safeImage = image || null;
        const safeUrl = url ? String(url) : null;
        const safeDate = String(date);
        const safeUserId = userId !== null ? Number(userId) : null;
        const safeGeolocation = String(geolocation);
        const safeIsSynced = Number(isSynced);

        const result = await database.runAsync(
            'INSERT INTO violations (description, image, url, date, userId, geolocation, isSynced) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [safeDescription, safeImage, safeUrl, safeDate, safeUserId, safeGeolocation, safeIsSynced]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error('Error inserting violation:', error);
        return null;
    }
};

export const fetchAllViolations = async () => {
    try {
        const database = await openDatabase();
        if (!database) return [];
        // Згідно з ТЗ, неавторизовані та авторизовані користувачі переглядають правопорушення
        return await database.getAllAsync('SELECT * FROM violations');
    } catch (error) {
        console.error('Error fetching all violations:', error);
        return [];
    }
};

export const fetchViolationsByDate = async (date) => {
    if (!date) return [];
    try {
        const database = await openDatabase();
        if (!database) return [];

        const safeDate = String(date);
        return await database.getAllAsync('SELECT * FROM violations WHERE date = ?', [safeDate]);
    } catch (error) {
        console.error('Error fetching violations by date:', error);
        return [];
    }
};

export const fetchUnsyncedViolations = async () => {
    try {
        const database = await openDatabase();
        if (!database) return [];
        return await database.getAllAsync('SELECT * FROM violations WHERE isSynced = 0');
    } catch (error) {
        console.error('Error fetching unsynced violations:', error);
        return [];
    }
};

export const markViolationAsSynced = async (id, cloudinaryUrl) => {
    if (id === undefined || id === null) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeId = Number(id);
        const safeUrl = cloudinaryUrl ? String(cloudinaryUrl) : null;

        const result = await database.runAsync(
            'UPDATE violations SET isSynced = 1, url = ? WHERE id = ?',
            [safeUrl, safeId]
        );
        return result;
    } catch (error) {
        console.error('Error marking violation as synced:', error);
        return null;
    }
};

export const deleteViolation = async (id) => {
    if (id === undefined || id === null) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeId = Number(id);
        const result = await database.runAsync('DELETE FROM violations WHERE id = ?', [safeId]);
        return result;
    } catch (error) {
        console.error('Error deleting violation:', error);
        return null;
    }
};

