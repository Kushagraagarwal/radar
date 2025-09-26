import { InMemoryBuffer } from '../logger/Buffer';
import { LogEvent } from '../logger/Logger';

describe('InMemoryBuffer', () => {
  let buffer: InMemoryBuffer<any>;

  beforeEach(() => {
    buffer = new InMemoryBuffer<any>();
  });

  describe('Basic Buffer Operations', () => {
    it('should start with empty buffer', () => {
      expect(buffer.size()).toBe(0);
      expect(buffer.get()).toEqual([]);
    });

    it('should add events to buffer', () => {
      const event: LogEvent<any> = {
        id: 'test-1',
        timestamp: Date.now(),
        data: { name: 'test', details: {} }
      };

      buffer.add(event);
      expect(buffer.size()).toBe(1);
    });

    it('should retrieve added events', () => {
      const event1: LogEvent<any> = {
        id: 'test-1',
        timestamp: Date.now(),
        data: { name: 'test1', details: {} }
      };
      const event2: LogEvent<any> = {
        id: 'test-2',
        timestamp: Date.now() + 1,
        data: { name: 'test2', details: {} }
      };

      buffer.add(event1);
      buffer.add(event2);

      const events = buffer.get();
      expect(events).toHaveLength(2);
      expect(events[0]).toEqual(event1);
      expect(events[1]).toEqual(event2);
    });

    it('should clear buffer when requested', () => {
      const event: LogEvent<any> = {
        id: 'test-1',
        timestamp: Date.now(),
        data: { name: 'test', details: {} }
      };

      buffer.add(event);
      expect(buffer.size()).toBe(1);

      buffer.clear();
      expect(buffer.size()).toBe(0);
      expect(buffer.get()).toEqual([]);
    });
  });

  describe('Buffer State Management', () => {
    it('should track buffer size correctly', () => {
      expect(buffer.size()).toBe(0);

      for (let i = 0; i < 5; i++) {
        buffer.add({
          id: `test-${i}`,
          timestamp: Date.now(),
          data: { name: `test${i}`, details: {} }
        });
        expect(buffer.size()).toBe(i + 1);
      }
    });

    it('should handle multiple add/clear cycles', () => {
      // Add some events
      buffer.add({
        id: 'test-1',
        timestamp: Date.now(),
        data: { name: 'test1', details: {} }
      });
      buffer.add({
        id: 'test-2',
        timestamp: Date.now(),
        data: { name: 'test2', details: {} }
      });
      expect(buffer.size()).toBe(2);

      // Clear and verify
      buffer.clear();
      expect(buffer.size()).toBe(0);

      // Add again
      buffer.add({
        id: 'test-3',
        timestamp: Date.now(),
        data: { name: 'test3', details: {} }
      });
      expect(buffer.size()).toBe(1);
    });
  });

  describe('Event Ordering', () => {
    it('should maintain event order', () => {
      const events: LogEvent<any>[] = [];

      for (let i = 0; i < 3; i++) {
        const event = {
          id: `test-${i}`,
          timestamp: Date.now() + i,
          data: { name: `test${i}`, details: { order: i } }
        };
        events.push(event);
        buffer.add(event);
      }

      const retrievedEvents = buffer.get();
      expect(retrievedEvents).toEqual(events);

      // Verify specific order
      expect(retrievedEvents[0].data.details.order).toBe(0);
      expect(retrievedEvents[1].data.details.order).toBe(1);
      expect(retrievedEvents[2].data.details.order).toBe(2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid sequential adds', () => {
      const numEvents = 100;

      for (let i = 0; i < numEvents; i++) {
        buffer.add({
          id: `rapid-${i}`,
          timestamp: Date.now(),
          data: { name: 'rapid', details: { index: i } }
        });
      }

      expect(buffer.size()).toBe(numEvents);
      expect(buffer.get()).toHaveLength(numEvents);
    });

    it('should handle clear on empty buffer', () => {
      expect(buffer.size()).toBe(0);
      buffer.clear();
      expect(buffer.size()).toBe(0);
    });

    it('should handle get on empty buffer', () => {
      const events = buffer.get();
      expect(events).toEqual([]);
      expect(events).toHaveLength(0);
    });
  });
});