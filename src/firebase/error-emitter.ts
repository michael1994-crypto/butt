'use client';

import { EventEmitter } from 'events';
import { FirestorePermissionError } from './errors';

// Define the types for the events you want to emit
type AppEvents = {
  'permission-error': (error: FirestorePermissionError) => void;
};

// Extend the EventEmitter with our typed events
class TypedEventEmitter<T extends Record<string, (...args: any[]) => void>> {
  private emitter = new EventEmitter();

  emit<K extends keyof T>(event: K, ...args: Parameters<T[K]>) {
    this.emitter.emit(event as string, ...args);
  }

  on<K extends keyof T>(event: K, listener: T[K]) {
    this.emitter.on(event as string, listener);
  }

  off<K extends keyof T>(event: K, listener: T[K]) {
    this.emitter.off(event as string, listener);
  }
}

// Create a singleton instance of the typed event emitter
export const errorEmitter = new TypedEventEmitter<AppEvents>();
