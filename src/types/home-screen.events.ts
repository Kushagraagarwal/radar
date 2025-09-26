/**
 * Home Screen Events - Based on actual production hook
 */

import { BaseStepEvent } from './tracking';

// Action types from your actual hook usage
export type HomeActionTypes =
    | 'scroll'
    | 'click'
    | 'CLICKED_ON_EDIT_PINCODE_HOME'  // From constants
    | 'EXPLORE_BOTTOM_STRIP'         // From constants
    | 'VIEWED_PINCODE_BOTTOMSHEET'   // From constants
    | string; // Allow other constants

// Feed types from your actual patterns
export type HomeFeedTypes =
    | 'home'
    | `product-section-${number}`
    | string; // Component names from clickTrack

// URLs from your constants
export type HomeUrls = 'home' | 'Home';

// Base home tracking event (matches your TrackingEvent interface)
export interface HomeTrackingEvent extends BaseStepEvent {
    action_type: HomeActionTypes;
    feed_type: HomeFeedTypes;
    url: HomeUrls;
}

// Product section events (most common pattern)
export interface ProductSectionEvent extends HomeTrackingEvent {
    feed_type: string; // Feed types like 'product-section-1', 'product-section-2'
    // Common patterns from your hook:
    // - Product impressions: id = product_id
    // - Product clicks: id = product_id
    // - View all: id = 'view-all-click'
}

// Section impression events
export interface SectionImpressionEvent extends HomeTrackingEvent {
    action_type: 'scroll';
    id: string; // Section IDs like 'section-0', 'section-1'
    feed_type: 'home';
}

// Carousel events (hero/strip banners)
export interface CarouselEvent extends HomeTrackingEvent {
    action_type: 'scroll';
    feed_type: 'home';
    // id patterns: 'top-banner-{index}' or 'strip-banner-{index}'
}

// Click events with component tracking
export interface ClickEvent extends HomeTrackingEvent {
    action_type: 'click';
    // id pattern: '{componentName}-clicked-{index}'
}

// Specific pincode events
export interface PincodeEvent extends HomeTrackingEvent {
    action_type: 'CLICKED_ON_EDIT_PINCODE_HOME' | 'VIEWED_PINCODE_BOTTOMSHEET';
    feed_type: 'home';
    id: ''; // Empty ID from your patterns
}

// Bottom strip event
export interface BottomStripEvent extends HomeTrackingEvent {
    action_type: 'EXPLORE_BOTTOM_STRIP';
    feed_type: 'home';
    id: 'bottom_strip';
}

// Union type for all home events
export type AnyHomeStepEvent =
    | HomeTrackingEvent
    | ProductSectionEvent
    | SectionImpressionEvent
    | CarouselEvent
    | ClickEvent
    | PincodeEvent
    | BottomStripEvent;

// Constants matching your actual patterns
export const HOME_ID_PATTERNS = {
    SECTION: (index: number) => `section-${index}`,
    FEATURED_SECTION: (index: number, idx: number) => `featured-section-${index}-${idx}`,
    TOP_BANNER: (index: number) => `top-banner-${index}`,
    STRIP_BANNER: (index: number) => `strip-banner-${index}`,
    PRODUCT_CLICKED: (componentName: string, index: number) => `${componentName}-clicked-${index}`,
    VIEW_ALL_CLICK: 'view-all-click',
    BOTTOM_STRIP: 'bottom_strip',
    EMPTY_ID: '',
} as const;

export const HOME_FEED_TYPES = {
    HOME: 'home',
    PRODUCT_SECTION: (idx: number) => `product-section-${idx}`,
} as const;

export const HOME_URL_CONSTANTS = {
    HOME_LOWER: 'home',
    HOME_TITLE: 'Home',
} as const;

// For backward compatibility
export type HomeScreenEvent = AnyHomeStepEvent;
