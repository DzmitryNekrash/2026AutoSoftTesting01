const unused = 123;
export class TaskManager {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  addTask(title, priority = "medium") {
    if (typeof title !== "string" || title.trim().length === 0) {
      throw new Error("Task title must be a non-empty string");
    }

    const validPriorities = ["low", "medium", "high"];
    if (!validPriorities.includes(priority)) {
      throw new Error("Invalid priority. Use low, medium, or high");
    }

    const task = {
      id: this.nextId++,
      title: title.trim(),
      priority,
      completed: false,
    };

    this.tasks.push(task);
    return task;
  }

  completeTask(id) {
    if (typeof id !== "number" || id <= 0) {
      throw new Error("Invalid task ID");
    }

    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      return null;
    }

    task.completed = true;
    return task;
  }

  deleteTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return false;
    }

    this.tasks.splice(index, 1);
    return true;
  }

  getTasksByPriority(priority) {
    if (!priority) {
      return [...this.tasks];
    }
    return this.tasks.filter((t) => t.priority === priority);
  }

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    return {
      total,
      completed,
      pending: total - completed,
    };
  }
}
