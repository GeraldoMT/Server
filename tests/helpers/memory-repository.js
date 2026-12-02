function createMemoryRepository() {
  let nextId = 1;
  const records = [];

  return {
    async create(data) {
      const record = { id: nextId++, ...data };
      records.push(record);
      return record;
    },
    async list() {
      return [...records];
    },
    async findById(id) {
      return records.find((record) => String(record.id) === String(id)) || null;
    },
    async update(id, data) {
      const index = records.findIndex((record) => String(record.id) === String(id));
      if (index < 0) return null;
      records[index] = { id: records[index].id, ...data };
      return records[index];
    },
    async delete(id) {
      const index = records.findIndex((record) => String(record.id) === String(id));
      if (index < 0) return false;
      records.splice(index, 1);
      return true;
    },
  };
}

module.exports = { createMemoryRepository };
