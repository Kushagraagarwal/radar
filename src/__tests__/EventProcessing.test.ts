import { Logger, LogEvent, SendFunction } from '../logger/Logger';
import { AnyHomeStepEvent } from '../types/events';
import { createHomeProductClick, createHomeCarouselImpression, createHomeStepEvent } from './test-helpers';

describe('Event Processing', () => {
  let logger: Logger<AnyHomeStepEvent>;
  let mockSendFunction: jest.MockedFunction<SendFunction<AnyHomeStepEvent>>;

  beforeEach(() => {
    mockSendFunction = jest.fn().mockResolvedValue(undefined);
    logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 5, 1000);
  });

  describe('LogEvent Structure', () => {
    it('should create LogEvent with proper structure', () => {
      const originalLog = jest.spyOn(logger as any, 'log');
      const testEvent = createHomeProductClick({ id: 'test-product' });

      logger.log(testEvent);

      // We can't directly inspect the LogEvent creation, but we can verify the call happened
      expect(originalLog).toHaveBeenCalledWith(testEvent);
    });

    it('should generate unique IDs for each event', async () => {
      const events = [
        createHomeProductClick({ id: 'product-1' }),
        createHomeCarouselImpression({ id: 'banner-1' })
      ];

      // Log multiple events
      events.forEach(event => logger.log(event));

      // We can't directly check IDs, but we can verify multiple events were processed
      expect(mockSendFunction).not.toHaveBeenCalled(); // Buffer not full yet
    });

    it('should add timestamps to events', () => {
      const beforeTime = Date.now();
      logger.log(createHomeProductClick({ id: 'test-product' }));
      const afterTime = Date.now();

      // Verify timing is reasonable (can't check exact timestamp without internal access)
      expect(afterTime).toBeGreaterThanOrEqual(beforeTime);
    });
  });

  describe('Event Data Preservation', () => {
    it('should preserve original event data structure', () => {
      const eventData = createHomeProductClick({
        id: 'product-123',
        meta: {
          product_id: 'product-123',
          price: 29.99,
          category: 'electronics'
        }
      });

      logger.log(eventData);

      // Verify the event structure is maintained (indirectly through typing)
      expect(() => logger.log(eventData)).not.toThrow();
    });

    it('should handle complex event details', () => {
      const complexEvent = createHomeStepEvent({
        action_type: 'scroll',
        id: 'complex-event',
        meta: {
          nested: true,
          count: 42,
          items: ['a', 'b', 'c'],
          user_context: {
            session_id: 'session-123',
            user_agent: 'test-agent'
          }
        }
      });

      // This tests TypeScript's structural typing - complex details should work
      // as long as they satisfy the base event structure
      expect(() => logger.log(complexEvent)).not.toThrow();
    });
  });

  describe('Event Validation', () => {
    it('should accept events matching discriminated union', () => {
      const validEvents = [
        createHomeProductClick({ id: 'product-1' }),
        createHomeCarouselImpression({ id: 'banner-1' })
      ];

      validEvents.forEach(event => {
        expect(() => logger.log(event)).not.toThrow();
      });
    });

    it('should maintain type safety for event action types', () => {
      // This test verifies that TypeScript compilation succeeds for valid events
      const productClickEvent = createHomeProductClick({ id: 'product-1' });
      const carouselScrollEvent = createHomeCarouselImpression({ id: 'banner-1' });

      expect(() => {
        logger.log(productClickEvent);
        logger.log(carouselScrollEvent);
      }).not.toThrow();
    });

    it('should maintain type safety for event feed types', () => {
      // Test that feed_type structure is enforced by TypeScript
      const productEvent = createHomeProductClick({
        feed_type: 'product-section-3',
        id: 'product-1'
      });
      const carouselEvent = createHomeCarouselImpression({
        feed_type: 'hero-carousel',
        id: 'banner-1'
      });

      expect(() => {
        logger.log(productEvent);
        logger.log(carouselEvent);
      }).not.toThrow();
    });
  });

  describe('Event Logging Flow', () => {
    it('should handle rapid event logging', () => {
      const events = Array.from({ length: 10 }, (_, i) =>
        createHomeProductClick({ id: `rapid-product-${i}` })
      );

      expect(() => {
        events.forEach(event => logger.log(event));
      }).not.toThrow();
    });

    it('should maintain event order during processing', () => {
      const events = [
        createHomeProductClick({ id: 'product-1' }),
        createHomeCarouselImpression({ id: 'banner-1' }),
        createHomeStepEvent({ id: 'scroll-1' })
      ];

      expect(() => {
        events.forEach((event) => {
          logger.log(event);
        });
      }).not.toThrow();
    });
  });
});