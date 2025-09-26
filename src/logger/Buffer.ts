
import { LogEvent } from './Logger';

export interface Buffer<T> {
  add(event: LogEvent<T>): void;
  get(): LogEvent<T>[];
  clear(): void;
  size(): number;
}

export class InMemoryBuffer<T> implements Buffer<T> {
  private events: LogEvent<T>[] = [];

  public add(event: LogEvent<T>): void {
    this.events.push(event);
  }

  public get(): LogEvent<T>[] {
    return this.events;
  }

  public clear(): void {
    this.events = [];
  }

  public size(): number {
    return this.events.length;
  }
}
