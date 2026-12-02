function createMemoryTaskRepository() {
  let nextId = 1;
  const tasks = [];

  return {
    async create(data) {
      const task = { id: nextId++, ...data };
      tasks.push(task);
      return task;
    },
    async list(filters) {
      return tasks.filter((task) =>
        Object.entries(filters).every(([field, value]) => task[field] === value),
      );
    },
    async findById(id) {
      return tasks.find((task) => String(task.id) === String(id)) || null;
    },
    async update(id, data) {
      const index = tasks.findIndex((task) => String(task.id) === String(id));
      if (index < 0) return null;
      tasks[index] = { id: tasks[index].id, ...data };
      return tasks[index];
    },
    async delete(id) {
      const index = tasks.findIndex((task) => String(task.id) === String(id));
      if (index < 0) return false;
      tasks.splice(index, 1);
      return true;
    },
  };
}

module.exports = { createMemoryTaskRepository };
