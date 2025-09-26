import { Logger, SendFunction } from '../logger/Logger';
import { AnyHomeStepEvent, ProductSectionEvent, CarouselEvent, ProfileScreenEvent } from '../types/events';

describe('Logger Type Safety', () => {
  let logger: Logger<AnyHomeStepEvent | ProfileScreenEvent>;
  let mockSendFunction: jest.MockedFunction<SendFunction<AnyHomeStepEvent | ProfileScreenEvent>>;

  beforeEach(() => {
    mockSendFunction = jest.fn().mockResolvedValue(undefined);
    logger = new Logger<AnyHomeStepEvent | ProfileScreenEvent>(mockSendFunction, 5, 1000);
  });

  describe('Type Safety Tests', () => {
    it('should accept valid ProductSectionEvent', () => {
      const homeProductClick: ProductSectionEvent = {
        action_type: 'click',
        feed_type: 'product-section-1',
        id: 'product-123',
        feed_position: 0,
        url: 'home',
        absoluteUrl: 'home',
        time: Date.now(),
        meta: {
          product_id: 'product-123',
          price: 29.99,
          category: 'electronics'
        }
      };

      expect(() => {
        logger.log(homeProductClick);
      }).not.toThrow();
    });

    it('should accept valid CarouselEvent', () => {
      const carouselImpression: CarouselEvent = {
        action_type: 'scroll',
        feed_type: 'home',
        id: 'top-banner-0',
        feed_position: 0,
        url: 'home',
        absoluteUrl: 'home',
        time: Date.now(),
        meta: {
          banner_id: 'banner-456',
          campaign_id: 'summer-sale',
          position: 0
        }
      };

      expect(() => {
        logger.log(carouselImpression);
      }).not.toThrow();
    });

    it('should accept valid ProfileScreenEvent', () => {
      expect(() => {
        logger.log({ name: 'click', details: { component: 'edit-profile-button' } });
      }).not.toThrow();
    });

    it('should accept all valid event variations', () => {
      const validHomeEvents: AnyHomeStepEvent[] = [
        {
          action_type: 'scroll',
          feed_type: 'product-section-2',
          id: 'product-789',
          feed_position: 1,
          url: 'home',
          absoluteUrl: '/home',
          time: Date.now()
        },
        {
          action_type: 'click',
          feed_type: 'strip-banner',
          id: 'banner-890',
          feed_position: 0,
          url: 'home',
          absoluteUrl: '/home',
          time: Date.now()
        }
      ];

      const validProfileEvents: ProfileScreenEvent[] = [
        { name: 'view', details: { page: 'profile' } },
        { name: 'click', details: { component: 'edit-profile-button' } }
      ];

      [...validHomeEvents, ...validProfileEvents].forEach(event => {
        expect(() => {
          logger.log(event);
        }).not.toThrow();
      });
    });
  });

  describe('Logger Configuration', () => {
    it('should create logger with default buffer size and interval', () => {
      const mockSend = jest.fn().mockResolvedValue(undefined);
      const defaultLogger = new Logger<AnyHomeStepEvent>(mockSend);
      expect(defaultLogger).toBeInstanceOf(Logger);
    });

    it('should create logger with custom buffer size and interval', () => {
      const mockSend = jest.fn().mockResolvedValue(undefined);
      const customLogger = new Logger<ProfileScreenEvent>(mockSend, 15, 3000);
      expect(customLogger).toBeInstanceOf(Logger);
    });

    it('should call send function when provided', () => {
      const sendFunction = jest.fn().mockResolvedValue(undefined);
      const testLogger = new Logger<AnyHomeStepEvent>(sendFunction, 2, 10000);

      const homeEvent1: AnyHomeStepEvent = {
        action_type: 'product_click',
        feed_type: 'product-section-1',
        id: 'product-123',
        feed_position: 0,
        url: 'home',
        absoluteUrl: '/home',
        time: Date.now()
      };

      const homeEvent2: AnyHomeStepEvent = {
        action_type: 'scroll',
        feed_type: 'hero-carousel',
        id: 'banner-456',
        feed_position: 1,
        url: 'home',
        absoluteUrl: '/home',
        time: Date.now()
      };

      testLogger.log(homeEvent1);
      testLogger.log(homeEvent2);

      expect(sendFunction).toHaveBeenCalledTimes(1);
      expect(sendFunction).toHaveBeenCalledWith(expect.any(Array));
    });
  });

  describe('Event Structure Validation', () => {
    it('should handle events with correct production structure', () => {
      const productionEvent: AnyHomeStepEvent = {
        action_type: 'view_all',
        feed_type: 'product-section-3',
        id: 'view-all-click',
        feed_position: 0,
        url: 'home',
        absoluteUrl: '/home',
        time: Date.now(),
        meta: {
          section_name: 'trending-products',
          total_products: 24
        }
      };

      expect(() => {
        logger.log(productionEvent);
      }).not.toThrow();
    });
  });
});