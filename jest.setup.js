"use strict";
// Global test setup
beforeEach(() => {
    // Clear all timers before each test to avoid interference
    jest.clearAllTimers();
});
afterEach(() => {
    // Restore all mocks after each test
    jest.restoreAllMocks();
});
