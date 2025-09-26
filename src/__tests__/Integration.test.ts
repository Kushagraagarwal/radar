import { Logger, SendFunction } from '../logger/Logger';
import { AnyHomeStepEvent, ProfileScreenEvent } from '../types/events';
import { createHomeProductClick, createHomeCarouselImpression, createHomeStepEvent } from './test-helpers';

describe('Logger Integration Tests', () => {
  let mockSendFunction: jest.MockedFunction<SendFunction<AnyHomeStepEvent>>;

  beforeEach(() => {
    mockSendFunction = jest.fn().mockResolvedValue(undefined);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Buffer Size Triggers', () => {
    it('should send events when buffer reaches size limit', () => {
      const bufferSize = 3;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, bufferSize, 10000);

      // Fill buffer to capacity
      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));
      expect(mockSendFunction).not.toHaveBeenCalled();

      // This should trigger send (buffer full)
      logger.log(createHomeStepEvent({ id: 'scroll-1' }));
      expect(mockSendFunction).toHaveBeenCalledTimes(1);
    });

    it('should send correct number of events when buffer is full', () => {
      const bufferSize = 2;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, bufferSize, 10000);

      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));

      expect(mockSendFunction).toHaveBeenCalledWith(expect.any(Array));
      const sentEvents = mockSendFunction.mock.calls[0][0];
      expect(sentEvents).toHaveLength(2);
    });

    it('should handle multiple buffer fills', () => {
      const bufferSize = 2;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, bufferSize, 10000);

      // First batch
      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));
      expect(mockSendFunction).toHaveBeenCalledTimes(1);

      // Second batch
      logger.log(createHomeProductClick({ id: 'product-2' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-2' }));
      expect(mockSendFunction).toHaveBeenCalledTimes(2);
    });
  });

  describe('Time-based Triggers', () => {
    it('should send events periodically based on interval', () => {
      const sendInterval = 5000;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 10, sendInterval);

      // Add some events (but not enough to fill buffer)
      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));

      expect(mockSendFunction).not.toHaveBeenCalled();

      // Fast-forward time to trigger interval
      jest.advanceTimersByTime(sendInterval);

      expect(mockSendFunction).toHaveBeenCalledTimes(1);
    });

    it('should not send empty buffer on interval', () => {
      const sendInterval = 5000;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 10, sendInterval);

      // Don't add any events
      jest.advanceTimersByTime(sendInterval);

      expect(mockSendFunction).not.toHaveBeenCalled();
    });

    it('should continue sending on intervals with new events', () => {
      const sendInterval = 3000;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 10, sendInterval);

      // First interval
      logger.log(createHomeProductClick({ id: 'product-1' }));
      jest.advanceTimersByTime(sendInterval);
      expect(mockSendFunction).toHaveBeenCalledTimes(1);

      // Second interval with new events
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));
      jest.advanceTimersByTime(sendInterval);
      expect(mockSendFunction).toHaveBeenCalledTimes(2);
    });
  });

  describe('Mixed Event Types', () => {
    it('should handle multiple event types in same logger', () => {
      const mixedLogger = new Logger<AnyHomeStepEvent | ProfileScreenEvent>(jest.fn().mockResolvedValue(undefined), 5, 10000);

      mixedLogger.log(createHomeProductClick({ id: 'product-1' }));
      mixedLogger.log({ name: 'view', details: { page: 'profile' } });
      mixedLogger.log({ name: 'click', details: { component: 'edit-profile-button' } });
      mixedLogger.log(createHomeCarouselImpression({ id: 'banner-1' }));

      expect(() => {
        mixedLogger.log(createHomeStepEvent({ id: 'trigger-send' })); // Trigger send
      }).not.toThrow();
    });
  });

  describe('Error Handling', () => {
    it('should handle send function failures gracefully', () => {
      mockSendFunction.mockRejectedValueOnce(new Error('Network error'));

      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 2, 10000);

      // This should trigger a send that fails
      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));

      expect(mockSendFunction).toHaveBeenCalledTimes(1);
    });

    it('should retry failed events on next successful send', () => {
      // First call fails, second succeeds
      mockSendFunction
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(undefined);

      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 2, 10000);

      // First batch - will fail
      logger.log(createHomeProductClick({ id: 'product-1' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-1' }));

      // Second batch - should include failed events + new events
      logger.log(createHomeProductClick({ id: 'product-2' }));
      logger.log(createHomeCarouselImpression({ id: 'banner-2' }));

      expect(mockSendFunction).toHaveBeenCalledTimes(2);
    });
  });

  describe('Logger Configuration', () => {
    it('should respect custom buffer size configuration', () => {
      const customBufferSize = 7;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, customBufferSize, 10000);

      // Add events up to buffer size - 1
      for (let i = 0; i < customBufferSize - 1; i++) {
        logger.log(createHomeProductClick({ id: `product-${i}` }));
      }
      expect(mockSendFunction).not.toHaveBeenCalled();

      // This should trigger send
      logger.log(createHomeStepEvent({ id: 'trigger-send' }));
      expect(mockSendFunction).toHaveBeenCalledTimes(1);
    });

    it('should respect custom send interval configuration', () => {
      const customInterval = 2500;
      const logger = new Logger<AnyHomeStepEvent>(mockSendFunction, 10, customInterval);

      logger.log(createHomeProductClick({ id: 'product-1' }));

      // Should not send before interval
      jest.advanceTimersByTime(customInterval - 100);
      expect(mockSendFunction).not.toHaveBeenCalled();

      // Should send after interval
      jest.advanceTimersByTime(200);
      expect(mockSendFunction).toHaveBeenCalledTimes(1);
    });
  });
});