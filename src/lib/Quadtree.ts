import { Vector2 } from "../game-objects/Vector2";

// Define a rectangle interface for boundaries and query ranges
interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Define the interface for objects that can be stored in the Quadtree
export interface Boundable {
  position: Vector2;
  radius: number;
}

export class Quadtree<T extends Boundable> {
  private boundary: Rectangle;
  private capacity: number;
  private objects: T[] = [];
  private divided = false;
  private northeast!: Quadtree<T>;
  private northwest!: Quadtree<T>;
  private southeast!: Quadtree<T>;
  private southwest!: Quadtree<T>;

  constructor(boundary: Rectangle, capacity: number) {
    this.boundary = boundary;
    this.capacity = capacity;
  }

  private subdivide(): void {
    const { x, y, width, height } = this.boundary;
    const hw = width / 2;
    const hh = height / 2;

    const ne = { x: x + hw, y: y, width: hw, height: hh };
    const nw = { x: x, y: y, width: hw, height: hh };
    const se = { x: x + hw, y: y + hh, width: hw, height: hh };
    const sw = { x: x, y: y + hh, width: hw, height: hh };

    this.northeast = new Quadtree<T>(ne, this.capacity);
    this.northwest = new Quadtree<T>(nw, this.capacity);
    this.southeast = new Quadtree<T>(se, this.capacity);
    this.southwest = new Quadtree<T>(sw, this.capacity);

    this.divided = true;

    const oldObjects = this.objects;
    this.objects = [];
    for (const obj of oldObjects) {
      this.insert(obj);
    }
  }

  public insert(object: T): boolean {
    if (!this.intersects(object)) {
      return false;
    }

    if (this.objects.length < this.capacity && !this.divided) {
      this.objects.push(object);
      return true;
    }

    if (!this.divided) {
      this.subdivide();
    }

    if (this.northeast.boundaryFullyContains(object)) {
      return this.northeast.insert(object);
    } else if (this.northwest.boundaryFullyContains(object)) {
      return this.northwest.insert(object);
    } else if (this.southeast.boundaryFullyContains(object)) {
      return this.southeast.insert(object);
    } else if (this.southwest.boundaryFullyContains(object)) {
      return this.southwest.insert(object);
    } else {
      this.objects.push(object);
      return true;
    }
  }

  public query(range: Rectangle, found: T[] = []): T[] {
    if (!this.boundaryIntersects(range)) {
      return found;
    }

    for (const obj of this.objects) {
      if (this.rangeContains(range, obj)) {
        found.push(obj);
      }
    }

    if (this.divided) {
      this.northwest.query(range, found);
      this.northeast.query(range, found);
      this.southwest.query(range, found);
      this.southeast.query(range, found);
    }

    return found;
  }

  private boundaryFullyContains(object: T): boolean {
    const { x, y } = object.position;
    const r = object.radius;
    return (
      x - r >= this.boundary.x &&
      x + r <= this.boundary.x + this.boundary.width &&
      y - r >= this.boundary.y &&
      y + r <= this.boundary.y + this.boundary.height
    );
  }

  private intersects(object: T): boolean {
    const { x, y } = object.position;
    const r = object.radius;
    // Check if the circle representing the object intersects with the boundary
    return (
      x + r >= this.boundary.x &&
      x - r <= this.boundary.x + this.boundary.width &&
      y + r >= this.boundary.y &&
      y - r <= this.boundary.y + this.boundary.height
    );
  }

  private rangeContains(range: Rectangle, object: T): boolean {
    const { x, y } = object.position;
    const r = object.radius;
    // Check if the circle representing the object intersects with the range rectangle
    return (
      x + r >= range.x &&
      x - r <= range.x + range.width &&
      y + r >= range.y &&
      y - r <= range.y + range.height
    );
  }

  private boundaryIntersects(range: Rectangle): boolean {
    return !(
      range.x > this.boundary.x + this.boundary.width ||
      range.x + range.width < this.boundary.x ||
      range.y > this.boundary.y + this.boundary.height ||
      range.y + range.height < this.boundary.y
    );
  }

  public clear(): void {
    this.objects = [];
    this.divided = false;
  }

  public getBoundary(): Rectangle {
    return this.boundary;
  }

  public isDivided(): boolean {
    return this.divided;
  }

  public getChildren(): Quadtree<T>[] {
    if (this.divided) {
      return [this.northeast, this.northwest, this.southeast, this.southwest];
    }
    return [];
  }
}
