import fs from 'fs';
import path from 'path';

// Mock Database Implementation
// In a real app, this would be PrismaClient or Mongoose connection

const DB_PATH = path.join(process.cwd(), 'data', 'db');
if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
}

class Collection {
    constructor(name) {
        this.name = name;
        this.filePath = path.join(DB_PATH, `${name}.json`);
        this.data = this._load();
    }

    _load() {
        if (!fs.existsSync(this.filePath)) {
            return [];
        }
        return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    }

    _save() {
        fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
    }

    async find(query = {}) {
        return this.data.filter(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
    }

    async findOne(query = {}) {
        return this.data.find(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
    }

    async create(item) {
        const newItem = { ...item, _id: Date.now().toString(), createdAt: new Date().toISOString() };
        this.data.push(newItem);
        this._save();
        return newItem;
    }

    async update(query, updates) {
        const index = this.data.findIndex(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
        if (index === -1) return null;

        this.data[index] = { ...this.data[index], ...updates, updatedAt: new Date().toISOString() };
        this._save();
        return this.data[index];
    }

    async delete(query) {
        const initialLength = this.data.length;
        this.data = this.data.filter(item => {
            return !Object.keys(query).every(key => item[key] === query[key]);
        });
        this._save();
        return initialLength > this.data.length; // Returns true if something was deleted
    }
}

class Database {
    constructor() {
        this.collections = {};
    }

    collection(name) {
        if (!this.collections[name]) {
            this.collections[name] = new Collection(name);
        }
        return this.collections[name];
    }
}

export const db = new Database();
export default db;
