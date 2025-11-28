import type { Fiber, AnyProps, propsOf, HostType } from "../types";
import { textElementType } from "../constants";

export function createHostNode(fiber: Fiber): HTMLElement | Text {
  const hostNode =
    fiber.type == textElementType
      ? document.createTextNode("")
      : document.createElement(fiber.type);
  updateHostNode(hostNode, {}, fiber.props);
  return hostNode;
}

const isProperty = (key: string) => key !== "children";
const isNew =
  (prev: AnyProps, next: AnyProps) =>
  (key: string): boolean =>
    prev[key] !== next[key];
const isGone =
  (next: AnyProps) =>
  (key: string): boolean =>
    !(key in next);
const isEvent = (key: string) => key.startsWith("on");

export function updateHostNode(
  hostNode: HTMLElement | Text,
  prevProps: propsOf<HostType>,
  nextProps: propsOf<HostType>,
) {
  if (hostNode instanceof Text) {
    hostNode.nodeValue = String(nextProps.nodeValue ?? "");
    return;
  }

  //Remove old or changed event listeners
  Object.keys(prevProps)
    .filter(isEvent)
    .filter((key) => !(key in nextProps) || isNew(prevProps, nextProps)(key))
    .forEach((name) => {
      const eventType = name.toLowerCase().substring(2);
      hostNode.removeEventListener(
        eventType,
        prevProps[name as keyof propsOf<HostType>] as EventListener,
      );
    });

  // Remove old properties
  Object.keys(prevProps)
    .filter(isProperty)
    .filter(isGone(nextProps))
    .forEach((name) => {
      (hostNode as any)[name] = "";
    });

  // Set new or changed properties
  Object.keys(nextProps)
    .filter(isProperty)
    .filter(isNew(prevProps, nextProps))
    .forEach((name) => {
      (hostNode as any)[name] = nextProps[name as keyof propsOf<HostType>];
    });

  // Add event listeners
  Object.keys(nextProps)
    .filter(isEvent)
    .filter(isNew(prevProps, nextProps))
    .forEach((name) => {
      const eventType = name.toLowerCase().substring(2);
      hostNode.addEventListener(
        eventType,
        nextProps[name as keyof propsOf<HostType>] as EventListener,
      );
    });
}
