/**
 * RTK Query Integration Example
 *
 * This example shows how to integrate Radar with RTK Query for
 * analytics event sending in React Native and Next.js applications.
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Logger, SendFunction, LogEvent } from '../src';

// Define your event types
type AppEvents =
  | { name: 'user_login', details: { method: 'email' | 'google' | 'apple' } }
  | { name: 'page_view', details: { page: string; timestamp: number } }
  | { name: 'button_click', details: { buttonId: string; screen: string } }
  | { name: 'purchase_completed', details: { productId: string; amount: number } };

// 1. Create your RTK Query API slice
export const analyticsApi = createApi({
  reducerPath: 'analyticsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/analytics',
    prepareHeaders: (headers, { getState }) => {
      // Add authentication headers
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      headers.set('content-type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    sendEvents: builder.mutation<void, LogEvent<AppEvents>[]>({
      query: (events) => ({
        url: '/events',
        method: 'POST',
        body: { events },
      }),
    }),
  }),
});

// 2. Create the send function for Radar
export const createAnalyticsSendFunction = (
  dispatch: any
): SendFunction<AppEvents> => {
  return async (events: LogEvent<AppEvents>[]) => {
    const result = await dispatch(
      analyticsApi.endpoints.sendEvents.initiate(events)
    );

    if (result.error) {
      throw new Error(`Failed to send analytics: ${result.error}`);
    }
  };
};

// 3. React Context for distributing the logger
import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { useAppDispatch } from './hooks'; // Your Redux hooks

const AnalyticsContext = createContext<Logger<AppEvents> | null>(null);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const dispatch = useAppDispatch();

  const sendFunction = useCallback(
    createAnalyticsSendFunction(dispatch),
    [dispatch]
  );

  const logger = useMemo(
    () => new Logger<AppEvents>(
      sendFunction,
      10,    // Buffer size - send after 10 events
      30000  // Send interval - every 30 seconds
    ),
    [sendFunction]
  );

  return (
    <AnalyticsContext.Provider value={logger}>
      {children}
    </AnalyticsContext.Provider>
  );
};

// 4. Hook for using analytics
export const useAnalytics = () => {
  const logger = useContext(AnalyticsContext);
  if (!logger) {
    throw new Error('useAnalytics must be used within AnalyticsProvider');
  }
  return logger;
};

// 5. Usage examples in components
export const ExampleUsage = () => {
  const analytics = useAnalytics();

  const handleLogin = (method: 'email' | 'google') => {
    // Log the event with type safety
    analytics.log({
      name: 'user_login',
      details: { method }
    });
  };

  const handlePageView = (page: string) => {
    analytics.log({
      name: 'page_view',
      details: { page, timestamp: Date.now() }
    });
  };

  const handleButtonClick = (buttonId: string, screen: string) => {
    analytics.log({
      name: 'button_click',
      details: { buttonId, screen }
    });
  };

  return null; // Component implementation
};

// 6. App setup example
export const AppSetupExample = () => {
  return `
// In your App.tsx
import { Provider } from 'react-redux';
import { store } from './store';
import { AnalyticsProvider } from './analytics';

function App() {
  return (
    <Provider store={store}>
      <AnalyticsProvider>
        {/* Your app components */}
      </AnalyticsProvider>
    </Provider>
  );
}
  `;
};

// 7. Advanced: Environment-specific configuration
export const createEnvironmentSpecificLogger = (
  dispatch: any,
  environment: 'dev' | 'staging' | 'prod'
) => {
  const configs = {
    dev: { bufferSize: 1, interval: 1000 },      // Send immediately in dev
    staging: { bufferSize: 5, interval: 10000 }, // Moderate batching
    prod: { bufferSize: 20, interval: 60000 },   // Heavy batching in prod
  };

  const config = configs[environment];
  const sendFunction = createAnalyticsSendFunction(dispatch);

  return new Logger<AppEvents>(
    sendFunction,
    config.bufferSize,
    config.interval
  );
};

// 8. Testing example
export const createMockLogger = (): Logger<AppEvents> => {
  const mockSendFunction: SendFunction<AppEvents> = jest.fn().mockResolvedValue(undefined);
  return new Logger<AppEvents>(mockSendFunction, 10, 5000);
};