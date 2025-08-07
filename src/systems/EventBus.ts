// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventListener = (...args: any[]) => void;

export class EventBus {
  private listeners: { [key: string]: EventListener[] } = {};

  public subscribe(eventType: string, listener: EventListener): void {
    if (!this.listeners[eventType]) {
      this.listeners[eventType] = [];
    }
    this.listeners[eventType].push(listener);
  }

  public unsubscribe(eventType: string, listener: EventListener): void {
    if (!this.listeners[eventType]) {
      return;
    }
    this.listeners[eventType] = this.listeners[eventType].filter(
      (l) => l !== listener
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public publish(eventType: string, ...args: any[]): void {
    if (!this.listeners[eventType]) {
      return;
    }
    this.listeners[eventType].forEach((listener) => listener(...args));
  }
}
