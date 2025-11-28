import type { effectTag, textElementType } from "./constants";

// ============================================================================
// Core Types
// ============================================================================

export type PrimitiveNode = string | number | boolean | null | undefined;

export type AnyProps = Record<string, unknown>;

export type ChildrenProp = { children?: DidactNode[] };

// ============================================================================
// Element Types
// ============================================================================

export type HostType = keyof HTMLElementTagNameMap;

export type FC<p extends AnyProps = AnyProps> = (
  props: p & ChildrenProp,
) => DidactNode;

export type DidactElementType<p extends AnyProps = AnyProps> =
  | textElementType
  | HostType
  | FC<p>;

export type propsOf<T> =
  T extends FC<infer P>
    ? P & ChildrenProp
    : T extends HostType
      ? Partial<HTMLElementTagNameMap[T]> & ChildrenProp
      : T extends typeof textElementType
        ? { nodeValue: PrimitiveNode; children: DidactNode[] }
        : never;

export interface DidactElement<
  T extends DidactElementType = DidactElementType,
> {
  type: T;
  props: propsOf<T>;
}

export type DidactNode = DidactElement | PrimitiveNode;

export type DidactHostElement = DidactElement<HostType>;

export type DidactHostNode = DidactHostElement | PrimitiveNode;

export type TextElement = DidactElement<typeof textElementType>;

// ============================================================================
// Fiber Types
// ============================================================================

export interface Fiber<T extends DidactElementType = DidactElementType>
  extends DidactElement<T> {
  dom?: HTMLElement | Text | null;
  parent?: Fiber | null;
  child?: Fiber | null;
  sibling?: Fiber | null;
  alternate?: Fiber | null;
  effectTag?: keyof typeof effectTag;
  hooks?: Hook[];
}

// ============================================================================
// Hook Types
// ============================================================================

export type Hook<S = unknown> = {
  state: S;
  queue: Action<S>[];
};

export type Action<S> = (state: S) => S;

export type SetStateAction<S> = Action<S>;

export type StateSetter<S> = (action: SetStateAction<S>) => void;

export type UseStateResult<S> = [S, StateSetter<S>];

// ============================================================================
// Render Types
// ============================================================================

export type RenderFn = (node: DidactNode) => void;

export type DidactRoot = {
  render: RenderFn;
};

export type IdleDeadline = {
  didTimeout: boolean;
  timeRemaining(): number;
};

// ============================================================================
// Internal Render State Types
// ============================================================================

export type Deletions = Fiber[];

export type FiberRoot = Fiber | null;
