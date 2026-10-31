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
        try {
            await database.execAsync('ALTER TABLE violations ADD COLUMN time TEXT');
        } catch (migrationError) {}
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

export const saveUserLocally = async (user, password) => {
    if (!user || !user.email) return;
    try {
        const database = await openDatabase();
        if (!database) return;
        const safeEmail = String(user.email).trim().toLowerCase();
        const safeId = user.id !== null && user.id !== undefined ? Number(user.id) : null;
        const safeFirstName = String(user.firstName || '').trim();
        const safeLastName = String(user.lastName || '').trim();
        let safePassword = password ? String(password) : '';

        if (!safePassword) {
            const prevUser = await database.getFirstAsync(
                'SELECT password FROM users WHERE email = ?',
                [safeEmail]
            );
            if (prevUser?.password) {
                safePassword = prevUser.password;
            }
        }

        if (safeId) {
            const conflictUser = await database.getFirstAsync(
                'SELECT id, email FROM users WHERE id = ?',
                [safeId]
            );
            if (conflictUser && conflictUser.email !== safeEmail) {
                const nextRow = await database.getFirstAsync(
                    'SELECT IFNULL(MAX(id), 0) + 1 AS nextId FROM users'
                );
                const nextId = Math.max(Number(nextRow?.nextId || 1), safeId + 1);
                await database.runAsync('UPDATE users SET id = ? WHERE id = ?', [nextId, safeId]);
                await database.runAsync('UPDATE violations SET userId = ? WHERE userId = ?', [nextId, safeId]);
            }
        }

        const existing = await database.getFirstAsync('SELECT id FROM users WHERE email = ?', [safeEmail]);
        if (existing) {
            if (safeId && existing.id !== safeId) {
                await database.runAsync(
                    'UPDATE users SET id = ?, firstName = ?, lastName = ?, password = ? WHERE email = ?',
                    [safeId, safeFirstName, safeLastName, safePassword, safeEmail]
                );
            } else {
                await database.runAsync(
                    'UPDATE users SET firstName = ?, lastName = ?, password = ? WHERE email = ?',
                    [safeFirstName, safeLastName, safePassword, safeEmail]
                );
            }
        } else {
            if (safeId) {
                await database.runAsync(
                    'INSERT OR REPLACE INTO users (id, firstName, lastName, email, password) VALUES (?, ?, ?, ?, ?)',
                    [safeId, safeFirstName, safeLastName, safeEmail, safePassword]
                );
            } else {
                await database.runAsync(
                    'INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)',
                    [safeFirstName, safeLastName, safeEmail, safePassword]
                );
            }
        }
    } catch (error) {
        console.error('Error caching user locally:', error);
    }
};

export const insertViolation = async (description, image, url, date, userId, geolocation, isSynced = 0, time = null) => {
    if (!description || !date || !geolocation) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeDescription = String(description);
        const safeImage = image || null;
        const safeUrl = url ? String(url) : null;
        const safeDate = String(date);
        const safeUserId = userId !== null && userId !== undefined ? Number(userId) : null;
        const safeGeolocation = String(geolocation);
        const safeIsSynced = Number(isSynced);

        const result = await database.runAsync(
            'INSERT INTO violations (description, image, url, date, userId, geolocation, isSynced, time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [safeDescription, safeImage, safeUrl, safeDate, safeUserId, safeGeolocation, safeIsSynced, time ? String(time) : null]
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
        return await database.getAllAsync('SELECT * FROM violations ORDER BY id DESC');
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
        return await database.getAllAsync('SELECT * FROM violations WHERE date = ? ORDER BY id DESC', [safeDate]);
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

export const markViolationAsSynced = async (id, cloudinaryUrl = null) => {
    if (id === undefined || id === null) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeId = Number(id);
        const safeUrl = cloudinaryUrl ? String(cloudinaryUrl) : null;

        const result = await database.runAsync(
            'UPDATE violations SET isSynced = 1, url = COALESCE(?, url) WHERE id = ?',
            [safeUrl, safeId]
        );
        return result;
    } catch (error) {
        console.error('Error marking violation as synced:', error);
        return null;
    }
};

export const reassignViolationId = async (localId, serverId, cloudinaryUrl = null) => {
    if (localId === undefined || localId === null || serverId === undefined || serverId === null) return null;
    try {
        const database = await openDatabase();
        if (!database) return null;

        const safeLocalId = Number(localId);
        const safeServerId = Number(serverId);
        const safeUrl = cloudinaryUrl ? String(cloudinaryUrl) : null;

        if (safeLocalId === safeServerId) {
            return await markViolationAsSynced(safeLocalId, safeUrl);
        }

        const clash = await database.getFirstAsync('SELECT id, isSynced FROM violations WHERE id = ?', [safeServerId]);
        if (clash) {
            await database.runAsync('DELETE FROM violations WHERE id = ?', [safeServerId]);
        }

        await database.runAsync(
            'UPDATE violations SET id = ?, isSynced = 1, url = COALESCE(?, url) WHERE id = ?',
            [safeServerId, safeUrl, safeLocalId]
        );
        return true;
    } catch (error) {
        console.error('Error reassigning violation id:', error);
        return null;
    }
};

export const syncServerViolationsToLocal = async (serverViolations) => {
    if (!Array.isArray(serverViolations) || serverViolations.length === 0) return;
    try {
        const database = await openDatabase();
        if (!database) return;

        for (const item of serverViolations) {
            if (!item || item.id === undefined || item.id === null) continue;
            const itemId = Number(item.id);

            try {
                const existing = await database.getFirstAsync(
                    'SELECT id, image, url, isSynced, description, date, geolocation FROM violations WHERE id = ?',
                    [itemId]
                );

                if (existing && existing.isSynced === 0) {
                    const sameContent =
                        existing.description === item.description &&
                        existing.date === item.date &&
                        existing.geolocation === item.geolocation;

                    if (!sameContent) {
                        const next = await database.getFirstAsync('SELECT IFNULL(MAX(id), 0) + 1 AS nextId FROM violations');
                        const nextId = Math.max(Number(next?.nextId || 1), itemId + 1);
                        await database.runAsync('UPDATE violations SET id = ? WHERE id = ?', [nextId, itemId]);
                    }
                }

                const current = await database.getFirstAsync('SELECT id FROM violations WHERE id = ?', [itemId]);

                if (current) {
                    await database.runAsync(
                        'UPDATE violations SET description = ?, url = COALESCE(?, url), date = ?, userId = COALESCE(?, userId), geolocation = ?, time = COALESCE(?, time), isSynced = 1 WHERE id = ?',
                        [item.description, item.url || null, item.date, item.userId || null, item.geolocation, item.time || null, itemId]
                    );
                } else {
                    await database.runAsync(
                        'INSERT INTO violations (id, description, image, url, date, userId, geolocation, isSynced, time) VALUES (?, ?, NULL, ?, ?, ?, ?, 1, ?)',
                        [itemId, item.description, item.url || null, item.date, item.userId || null, item.geolocation, item.time || null]
                    );
                }
            } catch (itemErr) {
                console.error(`Error syncing item ${itemId}:`, itemErr);
            }
        }
    } catch (error) {
        console.error('Error syncing server violations to local db:', error);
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