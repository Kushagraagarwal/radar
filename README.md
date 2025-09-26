
# Radar Event Logger

A simple and flexible event logger library for TypeScript projects.

## Architecture

The library is structured in a modular way to allow for easy extension and maintenance.

- `src/logger/Logger.ts`: This contains the main `Logger` class, which is responsible for buffering and sending events.
- `src/types/`: This directory contains the event type definitions. You can create your own event type files here and export them from `src/types/events.ts`.
- `src/index.ts`: This is the main entry point of the library, exporting the `Logger` and event types.

## Example Usage

First, you need to define your event types. For example, you can create a file `src/types/my-app.events.ts` with the following content:

```typescript
export type MyAppEvent =
  | { name: 'login'; details: { userId: string } }
  | { name: 'logout'; details: { userId: string } };
```

Then, you need to export these types from `src/types/events.ts`:

```typescript
export * from './my-app.events';
```

Now, you can use the `Logger` in your application:

```typescript
import { Logger, MyAppEvent } from 'radar-event-logger';

// Create a logger for your application events
const appLogger = new Logger<MyAppEvent>('https://api.example.com/events');

// Log an event
appLogger.log({ name: 'login', details: { userId: '123' } });

// This would cause a TypeScript error, because the event type is not correct:
// appLogger.log({ name: 'some-other-event' });
```

## Building the Library

To build the library, run the following command:

```
npm run build
```

This will compile the TypeScript code and generate the output in the `dist` directory.
# radar
