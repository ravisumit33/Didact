import type { DidactElement, DidactNode } from "./Didact/types";

type PropsFor<Tag extends keyof HTMLElementTagNameMap> = Partial<
  HTMLElementTagNameMap[Tag]
> & {
  children?: DidactNode;
};

declare global {
  namespace JSX {
    type Element = DidactElement;
    type IntrinsicElements = {
      [K in keyof HTMLElementTagNameMap]: PropsFor<K>;
    };
  }
}
