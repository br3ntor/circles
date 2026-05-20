export * from "./AnimatedGradientSystem";
export * from "./BehaviorSystem";
export * from "./CleanupSystem";
export * from "./ClickableSystem";
export * from "./CollisionSystem";
export * from "./EmitterSystem";
export * from "./FadeSystem";
export * from "./HoverSystem";
export * from "./PlayerThemeSystem";
export * from "./LifetimeSystem";
export * from "./ParticleCollisionSystem";
export * from "./PatternSystem";
export * from "./PlayerCollisionSystem";
export * from "./UIRenderSystem";
export { default as DebugSystem } from "./DebugSystem";
export * from "./GuardianSystem";
export * from "./TransitionSystem";
export * from "./PlayerMovementSystem";
export * from "./ConstrainToBoundsSystem";
export * from "./TimerSystem";

export * from "./core/MovementSystem";
export * from "./core/RenderSystem";

export * from "./wall/WallBounceSystem";
export * from "./wall/WallSeamlessWrapSystem";
export * from "./wall/WallWrapSystem";
export * from "./wall/WallRenderSystem";

import { AnimatedGradientSystem } from "./AnimatedGradientSystem";
import { BehaviorSystem } from "./BehaviorSystem";
import { CleanupSystem } from "./CleanupSystem";
import { ClickableSystem } from "./ClickableSystem";
import { CollisionSystem } from "./CollisionSystem";
import { EmitterSystem } from "./EmitterSystem";
import { FadeSystem } from "./FadeSystem";
import { HoverSystem } from "./HoverSystem";
import { LifetimeSystem } from "./LifetimeSystem";
import { ParticleCollisionSystem } from "./ParticleCollisionSystem";
import { PatternSystem } from "./PatternSystem";
import { PlayerCollisionSystem } from "./PlayerCollisionSystem";
import { UIRenderSystem } from "./UIRenderSystem";
import { MovementSystem } from "./core/MovementSystem";
import { RenderSystem } from "./core/RenderSystem";
import { WallBounceSystem } from "./wall/WallBounceSystem";
import { WallSeamlessWrapSystem } from "./wall/WallSeamlessWrapSystem";
import { WallWrapSystem } from "./wall/WallWrapSystem";
import { WallRenderSystem } from "./wall/WallRenderSystem";
import { PlayerMovementSystem } from "./PlayerMovementSystem";
import { ConstrainToBoundsSystem } from "./ConstrainToBoundsSystem";
import { PlayerThemeSystem } from "./PlayerThemeSystem";
import { System } from "./System";
import DebugSystem from "./DebugSystem";
import { GuardianSystem } from "./GuardianSystem";
import { TransitionSystem } from "./TransitionSystem";
import { TimerSystem } from "./TimerSystem";
import { GoalSystem } from "./GoalSystem";

export const ALL_SYSTEMS: (new (...args: any[]) => System)[] = [
  GoalSystem,
  TransitionSystem,
  TimerSystem,
  GuardianSystem,
  PlayerThemeSystem,
  AnimatedGradientSystem,
  BehaviorSystem,
  CleanupSystem,
  ClickableSystem,
  CollisionSystem,
  EmitterSystem,
  FadeSystem,
  HoverSystem,
  LifetimeSystem,
  ParticleCollisionSystem,
  PlayerCollisionSystem,
  PlayerMovementSystem,
  MovementSystem,
  ConstrainToBoundsSystem,
  PatternSystem,
  RenderSystem,
  UIRenderSystem,
  WallBounceSystem,
  WallSeamlessWrapSystem,
  WallWrapSystem,
  WallRenderSystem,
  DebugSystem,
];

export * from "./GoalSystem";
