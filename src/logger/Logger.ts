import { Buffer, InMemoryBuffer } from './Buffer';

// Define the structure of an event
export interface LogEvent<T> {
  id: string;
  timestamp: number;
  data: T;
}

// Send function type for handling event transmission
export type SendFunction<T> = (events: LogEvent<T>[]) => Promise<void>;

// The Logger class to handle event logging, buffering, and sending
export class Logger<T> {
  private readonly buffer: Buffer<T>;
  private readonly sendFunction: SendFunction<T>;
  private readonly bufferSize: number;
  private readonly sendInterval: number;

  constructor(sendFunction: SendFunction<T>, bufferSize: number = 10, sendInterval: number = 5000, buffer?: Buffer<T>) {
    this.sendFunction = sendFunction;
    this.buffer = buffer || new InMemoryBuffer<T>();
    this.bufferSize = bufferSize;
    this.sendInterval = sendInterval;

    // Periodically send buffered events
    setInterval(() => this.sendEvents(), this.sendInterval);
  }

  // Log an event and add it to the buffer
  public log(data: T) {
    const event: LogEvent<T> = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      data: data,
    };

    this.buffer.add(event);

    // If the buffer is full, send the events
    if (this.buffer.size() >= this.bufferSize) {
      this.sendEvents();
    }
  }

  // Send the buffered events using the provided send function
  private async sendEvents() {
    if (this.buffer.size() === 0) {
      return;
    }

    const eventsToSend = this.buffer.get();
    this.buffer.clear();

    try {
      await this.sendFunction(eventsToSend);
    } catch (error) {
      // If sending fails, add the events back to the buffer
      eventsToSend.forEach(event => this.buffer.add(event));
    }
  }
}