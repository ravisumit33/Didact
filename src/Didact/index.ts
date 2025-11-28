import { render, useState } from "./render";
import { textElementType } from "./constants";
import type {
  PrimitiveNode,
  DidactElementType,
  DidactElement,
  propsOf,
  DidactNode,
  DidactRoot,
} from "./types";

function createTextElement(text: PrimitiveNode) {
  return {
    type: textElementType,
    props: {
      nodeValue: text,
      children: [],
    },
  };
}

function createElement<T extends DidactElementType>(
  type: T,
  props: Omit<propsOf<T>, "children"> | null,
  ...children: DidactNode[]
): DidactElement<T> {
  return {
    type,
    props: {
      ...props,
      children: children.map((child) =>
        typeof child === "object" ? child : createTextElement(child),
      ),
    } as propsOf<T>,
  };
}

function createRoot(rootNode: HTMLElement): DidactRoot {
  return {
    render: (n: DidactNode) => {
      let nodeElement: DidactElement;
      if (n === null || typeof n !== "object") {
        nodeElement = createTextElement(n);
      } else {
        nodeElement = n;
      }
      return render(nodeElement, rootNode);
    },
  };
}

const Didact = {
  createElement,
  createRoot,
  useState,
  // TODO: Support fragments
};

export default Didact;
export { useState };
