import {
  AnyHomeStepEvent,
  ProductSectionEvent,
  SectionImpressionEvent,
  CarouselEvent,
  ClickEvent,
  PincodeEvent,
  BottomStripEvent,
  HOME_ID_PATTERNS,
  HOME_FEED_TYPES
} from '../types/events';

/**
 * Test helpers based on actual production patterns
 */

// Product section events (most common)
export const createProductSectionEvent = (overrides?: Partial<ProductSectionEvent>): ProductSectionEvent => ({
  action_type: 'scroll',
  feed_type: 'product-section-1',
  id: 'product-123',
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {},
  ...overrides
});

// Section impression (trackSectionImpression pattern)
export const createSectionImpression = (sectionIndex = 0): SectionImpressionEvent => ({
  action_type: 'scroll',
  feed_type: 'home',
  id: HOME_ID_PATTERNS.SECTION(sectionIndex),
  feed_position: sectionIndex,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Carousel events (hero/strip banners)
export const createCarouselEvent = (index = 0, isStrip = false): CarouselEvent => ({
  action_type: 'scroll',
  feed_type: 'home',
  id: isStrip ? HOME_ID_PATTERNS.STRIP_BANNER(index) : HOME_ID_PATTERNS.TOP_BANNER(index),
  feed_position: index,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Click events (clickTrack pattern)
export const createClickEvent = (componentName = 'test', index = 0): ClickEvent => ({
  action_type: 'click',
  feed_type: componentName,
  id: HOME_ID_PATTERNS.PRODUCT_CLICKED(componentName, index),
  feed_position: index,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Product click in section
export const createProductClick = (productId = 'product-123', sectionIndex = 1): ProductSectionEvent => ({
  action_type: 'click',
  feed_type: HOME_FEED_TYPES.PRODUCT_SECTION(sectionIndex),
  id: productId,
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// View all click
export const createViewAllClick = (sectionIndex = 1): ProductSectionEvent => ({
  action_type: 'click',
  feed_type: HOME_FEED_TYPES.PRODUCT_SECTION(sectionIndex),
  id: HOME_ID_PATTERNS.VIEW_ALL_CLICK,
  feed_position: sectionIndex,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Pincode events
export const createPincodeEditClick = (): PincodeEvent => ({
  action_type: 'CLICKED_ON_EDIT_PINCODE_HOME',
  feed_type: 'home',
  id: HOME_ID_PATTERNS.EMPTY_ID,
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

export const createPincodeBottomSheetView = (): PincodeEvent => ({
  action_type: 'VIEWED_PINCODE_BOTTOMSHEET',
  feed_type: 'home',
  id: HOME_ID_PATTERNS.EMPTY_ID,
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Bottom strip event
export const createBottomStripClick = (): BottomStripEvent => ({
  action_type: 'EXPLORE_BOTTOM_STRIP',
  feed_type: 'home',
  id: HOME_ID_PATTERNS.BOTTOM_STRIP,
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {}
});

// Generic home event
export const createHomeEvent = (overrides?: Partial<AnyHomeStepEvent>): AnyHomeStepEvent => ({
  action_type: 'scroll',
  feed_type: 'home',
  id: 'test-event',
  feed_position: 0,
  url: 'home',
  absoluteUrl: 'home',
  time: Date.now(),
  meta: {},
  ...overrides
});

// Legacy aliases for existing tests - matching old function signatures
export const createHomeProductClick = (overrides?: { id?: string; [key: string]: any }) =>
  createProductClick(overrides?.id || 'product-123', 1);
export const createHomeCarouselImpression = (overrides?: { id?: string; [key: string]: any }) =>
  createCarouselEvent(0, false);
export const createHomeStepEvent = createHomeEvent;