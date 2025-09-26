# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Radar is a TypeScript event logger library designed for buffering and sending events to remote APIs. The library provides type-safe event logging with configurable buffering and automatic retry mechanisms.

## Build Commands

```bash
# Build the TypeScript project
npm run build

# Lint code
npm run lint

# Format code
npm run format

# Start compiled application
npm run start
```

## Architecture

The library follows a modular architecture with clear separation of concerns:

### Core Components

- **Logger** (`src/logger/Logger.ts`): Main class that orchestrates event logging, buffering, and sending. Accepts generic event types and handles automatic periodic sending and buffer size limits.

- **Buffer** (`src/logger/Buffer.ts`): Abstract buffer interface with `InMemoryBuffer` implementation. Handles event storage and retrieval with add, get, clear, and size operations.

- **EventSender** (`src/logger/EventSender.ts`): Handles HTTP communication with remote APIs. Currently logs to console but includes commented example for fetch-based implementation.

### Event Type System

Event types are defined using discriminated unions in `src/types/`:
- `home-screen.events.ts` and `profile-screen.events.ts` contain specific event definitions
- All event types are re-exported through `src/types/events.ts`
- Events follow the pattern: `{ name: string; details: object }`

### Key Design Patterns

- **Generic Logger**: `Logger<T>` accepts any event type that matches the expected structure
- **Configurable Buffering**: Buffer size (default 10) and send interval (default 5000ms) are configurable
- **Automatic Retry**: Failed sends re-add events to buffer for retry
- **Interface-based Design**: Buffer uses interface allowing for different storage implementations

## Development Guidelines

### Adding New Event Types

1. Create new event type file in `src/types/[feature].events.ts`
2. Export the type from `src/types/events.ts`
3. Use discriminated union pattern with `name` and `details` properties

### TypeScript Configuration

- Target: ES6 with CommonJS modules
- Strict mode enabled
- Output to `./dist` directory
- Root directory: `./src`

### Code Style

- Prettier configuration: 2-space tabs, single quotes, trailing commas, 80 character line width
- ESLint with TypeScript and Prettier integration
- Semi-colons required