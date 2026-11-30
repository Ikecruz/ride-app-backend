import * as fs from 'fs';
import * as path from 'path';
import { createDemoData, MockDb, MockUser } from './demo-data';

export function mockDbPath(): string {
    return (
        process.env.MOCK_DB_PATH ||
        path.join(process.cwd(), 'data', 'mock-db.json')
    );
}

export function loadDb(): MockDb {
    const file = mockDbPath();
    if (!fs.existsSync(file)) {
        const fresh = createDemoData();
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(fresh, null, 2));
        return fresh;
    }
    return JSON.parse(fs.readFileSync(file, 'utf8')) as MockDb;
}

export function saveDb(db: MockDb): void {
    const file = mockDbPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, file);
}

export function publicUser(user: MockUser) {
    const { password, ...safe } = user;
    return safe;
}
