"use strict";
/**
 * RTK Query Integration Example
 *
 * This example shows how to integrate Radar with RTK Query for
 * analytics event sending in React Native and Next.js applications.
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMockLogger = exports.createEnvironmentSpecificLogger = exports.AppSetupExample = exports.ExampleUsage = exports.useAnalytics = exports.AnalyticsProvider = exports.createAnalyticsSendFunction = exports.analyticsApi = void 0;
const react_1 = require("@reduxjs/toolkit/query/react");
const src_1 = require("../src");
// 1. Create your RTK Query API slice
exports.analyticsApi = (0, react_1.createApi)({
    reducerPath: 'analyticsApi',
    baseQuery: (0, react_1.fetchBaseQuery)({
        baseUrl: '/api/analytics',
        prepareHeaders: (headers, { getState }) => {
            // Add authentication headers
            const token = getState().auth.token;
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            headers.set('content-type', 'application/json');
            return headers;
        },
    }),
    endpoints: (builder) => ({
        sendEvents: builder.mutation({
            query: (events) => ({
                url: '/events',
                method: 'POST',
                body: { events },
            }),
        }),
    }),
});
// 2. Create the send function for Radar
const createAnalyticsSendFunction = (dispatch) => {
    return (events) => __awaiter(void 0, void 0, void 0, function* () {
        const result = yield dispatch(exports.analyticsApi.endpoints.sendEvents.initiate(events));
        if (result.error) {
            throw new Error(`Failed to send analytics: ${result.error}`);
        }
    });
};
exports.createAnalyticsSendFunction = createAnalyticsSendFunction;
// 3. React Context for distributing the logger
const react_2 = require("react");
const hooks_1 = require("./hooks"); // Your Redux hooks
const AnalyticsContext = (0, react_2.createContext)(null);
const AnalyticsProvider = ({ children }) => {
    const dispatch = (0, hooks_1.useAppDispatch)();
    const sendFunction = (0, react_2.useCallback)((0, exports.createAnalyticsSendFunction)(dispatch), [dispatch]);
    const logger = (0, react_2.useMemo)(() => new src_1.Logger(sendFunction, 10, // Buffer size - send after 10 events
    30000 // Send interval - every 30 seconds
    ), [sendFunction]);
    return value = { logger } >
        { children }
        < /AnalyticsContext.Provider>;
};
exports.AnalyticsProvider = AnalyticsProvider;
;
;
// 4. Hook for using analytics
const useAnalytics = () => {
    const logger = (0, react_2.useContext)(AnalyticsContext);
    if (!logger) {
        throw new Error('useAnalytics must be used within AnalyticsProvider');
    }
    return logger;
};
exports.useAnalytics = useAnalytics;
// 5. Usage examples in components
const ExampleUsage = () => {
    const analytics = (0, exports.useAnalytics)();
    const handleLogin = (method) => {
        // Log the event with type safety
        analytics.log({
            name: 'user_login',
            details: { method }
        });
    };
    const handlePageView = (page) => {
        analytics.log({
            name: 'page_view',
            details: { page, timestamp: Date.now() }
        });
    };
    const handleButtonClick = (buttonId, screen) => {
        analytics.log({
            name: 'button_click',
            details: { buttonId, screen }
        });
    };
    return null; // Component implementation
};
exports.ExampleUsage = ExampleUsage;
// 6. App setup example
const AppSetupExample = () => {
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
exports.AppSetupExample = AppSetupExample;
// 7. Advanced: Environment-specific configuration
const createEnvironmentSpecificLogger = (dispatch, environment) => {
    const configs = {
        dev: { bufferSize: 1, interval: 1000 }, // Send immediately in dev
        staging: { bufferSize: 5, interval: 10000 }, // Moderate batching
        prod: { bufferSize: 20, interval: 60000 }, // Heavy batching in prod
    };
    const config = configs[environment];
    const sendFunction = (0, exports.createAnalyticsSendFunction)(dispatch);
    return new src_1.Logger(sendFunction, config.bufferSize, config.interval);
};
exports.createEnvironmentSpecificLogger = createEnvironmentSpecificLogger;
// 8. Testing example
const createMockLogger = () => {
    const mockSendFunction = jest.fn().mockResolvedValue(undefined);
    return new src_1.Logger(mockSendFunction, 10, 5000);
};
exports.createMockLogger = createMockLogger;
