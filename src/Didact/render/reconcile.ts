import type { Fiber, Deletions, DidactElement } from "../types";
import { effectTag } from "../constants";

export function reconcileChildren(
  wipFiber: Fiber,
  elements: DidactElement[],
  deletions: Deletions,
) {
  let index = 0;
  let oldFiber: Fiber | null | undefined =
    wipFiber.alternate && wipFiber.alternate.child;
  let prevSibling: Fiber | null = null;
  while (index < elements.length || oldFiber != null) {
    const element = elements[index];
    let newFiber: Fiber | null = null;

    const sameType = oldFiber && element && element.type == oldFiber.type;

    if (sameType && oldFiber) {
      newFiber = {
        type: oldFiber.type,
        props: element.props,
        dom: oldFiber.dom,
        parent: wipFiber,
        alternate: oldFiber,
        effectTag: effectTag.UPDATE,
      };
    } else {
      if (element && typeof element === "object") {
        newFiber = {
          type: element.type,
          props: element.props,
          dom: null,
          parent: wipFiber,
          alternate: null,
          effectTag: effectTag.PLACEMENT,
        };
      }
      if (oldFiber) {
        oldFiber.effectTag = effectTag.DELETION;
        deletions.push(oldFiber);
      }
    }

    if (oldFiber) {
      oldFiber = oldFiber.sibling;
    }

    if (index === 0) {
      wipFiber.child = newFiber;
    } else if (element && prevSibling) {
      prevSibling.sibling = newFiber;
    }
    prevSibling = newFiber;
    index++;
  }
}
