import { expect } from 'chai';
import { TaskManager } from '../src/taskManager.js';

describe('TaskManager (ESM + Babel + c8)', () => {
  let manager;

  beforeEach(() => {
    manager = new TaskManager();
  });

  describe('addTask()', () => {
    it('should add a task with default priority', () => {
      const task = manager.addTask('Write unit tests');
      expect(task).to.deep.equal({
        id: 1,
        title: 'Write unit tests',
        priority: 'medium',
        completed: false,
      });
    });

    it('should trim whitespace and accept custom valid priority', () => {
      const task = manager.addTask('  Deploy app  ', 'high');
      expect(task.title).to.equal('Deploy app');
      expect(task.priority).to.equal('high');
    });

    it('should throw an error if title is empty or not a string', () => {
      expect(() => manager.addTask('')).to.throw(
        'Task title must be a non-empty string',
      );
      expect(() => manager.addTask('   ')).to.throw(
        'Task title must be a non-empty string',
      );
      expect(() => manager.addTask(123)).to.throw(
        'Task title must be a non-empty string',
      );
    });

    it('should throw an error if priority is invalid', () => {
      expect(() => manager.addTask('Valid title', 'urgent')).to.throw(
        'Invalid priority',
      );
    });
  });

  describe('completeTask()', () => {
    it('should mark an existing task as completed', () => {
      const created = manager.addTask('Learn c8');
      const completed = manager.completeTask(created.id);
      expect(completed.completed).to.be.true;
    });

    it('should return null if task ID does not exist', () => {
      expect(manager.completeTask(999)).to.be.null;
    });

    it('should throw an error for invalid ID types or non-positive numbers', () => {
      expect(() => manager.completeTask(0)).to.throw('Invalid task ID');
      expect(() => manager.completeTask(-5)).to.throw('Invalid task ID');
      expect(() => manager.completeTask('1')).to.throw('Invalid task ID');
    });
  });

  describe('deleteTask()', () => {
    it('should delete an existing task and return true', () => {
      const task = manager.addTask('Remove me');
      expect(manager.deleteTask(task.id)).to.be.true;
      expect(manager.getStats().total).to.equal(0);
    });

    it('should return false when trying to delete a non-existent task', () => {
      expect(manager.deleteTask(42)).to.be.false;
    });
  });

  describe('getTasksByPriority()', () => {
    it('should filter tasks by priority or return all if no priority passed', () => {
      manager.addTask('Task 1', 'low');
      manager.addTask('Task 2', 'high');
      manager.addTask('Task 3', 'high');

      expect(manager.getTasksByPriority('high')).to.have.lengthOf(2);
      expect(manager.getTasksByPriority()).to.have.lengthOf(3);
    });
  });

  describe('getStats()', () => {
    it('should accurately calculate total, completed, and pending tasks', () => {
      const t1 = manager.addTask('Task 1');
      manager.addTask('Task 2');
      manager.completeTask(t1.id);

      expect(manager.getStats()).to.deep.equal({
        total: 2,
        completed: 1,
        pending: 1,
      });
    });
  });
});
