import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class JsonCollection {
  constructor(name) {
    this.filePath = path.join(DATA_DIR, `${name}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  _read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error(`Error reading database file: ${this.filePath}`, e);
      return [];
    }
  }

  _write(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error writing database file: ${this.filePath}`, e);
    }
  }

  _matches(item, query) {
    if (!query) return true;
    for (const key in query) {
      if (query[key] && typeof query[key] === 'object' && '$in' in query[key]) {
        if (!query[key].$in.includes(item[key])) return false;
        continue;
      }
      if (item[key] !== query[key]) return false;
    }
    return true;
  }

  async find(query = {}) {
    const items = this._read();
    return items.filter(item => this._matches(item, query));
  }

  async findOne(query = {}) {
    const items = this._read();
    return items.find(item => this._matches(item, query)) || null;
  }

  async findById(id) {
    const items = this._read();
    return items.find(item => item._id === id || item.id === id) || null;
  }

  async create(data) {
    const items = this._read();
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this._write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const items = this._read();
    const idx = items.findIndex(item => item._id === id || item.id === id);
    if (idx === -1) return null;

    const currentItem = items[idx];
    const updateData = typeof update.$set === 'object' ? update.$set : update;
    const incData = typeof update.$inc === 'object' ? update.$inc : null;

    const updatedItem = {
      ...currentItem,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    if (incData) {
      for (const key in incData) {
        updatedItem[key] = (currentItem[key] || 0) + incData[key];
      }
    }

    items[idx] = updatedItem;
    this._write(items);
    return options.new ? updatedItem : currentItem;
  }

  async updateOne(query, update) {
    const items = this._read();
    const idx = items.findIndex(item => this._matches(item, query));
    if (idx === -1) return { nModified: 0 };

    const currentItem = items[idx];
    const updateData = typeof update.$set === 'object' ? update.$set : update;
    const incData = typeof update.$inc === 'object' ? update.$inc : null;

    const updatedItem = {
      ...currentItem,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    if (incData) {
      for (const key in incData) {
        updatedItem[key] = (currentItem[key] || 0) + incData[key];
      }
    }

    items[idx] = updatedItem;
    this._write(items);
    return { nModified: 1 };
  }

  async deleteOne(query) {
    const items = this._read();
    const idx = items.findIndex(item => this._matches(item, query));
    if (idx === -1) return { deletedCount: 0 };

    items.splice(idx, 1);
    this._write(items);
    return { deletedCount: 1 };
  }

  async countDocuments(query = {}) {
    const items = this._read();
    return items.filter(item => this._matches(item, query)).length;
  }
}

export const jsonDb = {
  collection: (name) => new JsonCollection(name)
};
