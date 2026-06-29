const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function createJsonStore(storePath, collectionKey, defaultStore = () => ({ [collectionKey]: [] })) {
  const dir = path.dirname(storePath);

  function ensureStore() {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(storePath)) {
      fs.writeFileSync(storePath, JSON.stringify(defaultStore(), null, 2), 'utf8');
    }
  }

  function readStore() {
    ensureStore();
    try {
      const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'));
      return parsed[collectionKey] ? parsed : defaultStore();
    } catch {
      return defaultStore();
    }
  }

  function writeStore(store) {
    ensureStore();
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
  }

  function list() {
    return readStore()[collectionKey];
  }

  function findById(id) {
    return list().find((item) => item._id === id) || null;
  }

  function save(item) {
    const store = readStore();
    const items = store[collectionKey];
    const index = items.findIndex((entry) => entry._id === item._id);
    item.updated_at = new Date().toISOString();
    if (index >= 0) {
      items[index] = item;
    } else {
      item.created_at = item.created_at || item.updated_at;
      items.push(item);
    }
    writeStore(store);
    return item;
  }

  function remove(id) {
    const store = readStore();
    const next = store[collectionKey].filter((item) => item._id !== id);
    if (next.length === store[collectionKey].length) {
      return false;
    }
    store[collectionKey] = next;
    writeStore(store);
    return true;
  }

  function createId() {
    return crypto.randomUUID();
  }

  return {
    ensureStore,
    readStore,
    writeStore,
    list,
    findById,
    save,
    remove,
    createId,
  };
}

module.exports = { createJsonStore };
