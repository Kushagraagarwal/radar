/**
 * Core tracking types for Radar integration
 */

// Base tracking event structure (matches your backend contract)
export interface BaseStepEvent {
    action_type: string;
    id: string;
    time: number;
    feed_type: string;
    feed_position: number;
    url: string;
    absoluteUrl: string;
    meta?: Record<string, any>;
}

// Generic screen step event with type constraints
export interface ScreenStepEvent<
    T extends string = string,
    F extends string = string,
    U extends string = string
> extends Omit<BaseStepEvent, 'action_type' | 'feed_type' | 'url'> {
    action_type: T;
    feed_type: F;
    url: U;
}

// Screen tracking configuration helper
export interface ScreenTrackingConfig<T extends string, F extends string, U extends string> {
    screen: string;
    actionTypes: T;
    feedTypes: F;
    urls: U;
}