import type { Fiber } from "../types";
import { updateHostNode } from "./host";
import { effectTag } from "../constants";

export function commitWork(fiber: Fiber | null) {
  if (!fiber) {
    return;
  }

  let domParentFiber: Fiber | null = fiber.parent ?? null;
  while (domParentFiber && !domParentFiber.dom) {
    domParentFiber = domParentFiber.parent ?? null;
  }
  const domParent = domParentFiber?.dom;

  if (!domParent) {
    return;
  }

  if (fiber.effectTag === effectTag.PLACEMENT && fiber.dom != null) {
    domParent.appendChild(fiber.dom);
  } else if (fiber.effectTag === effectTag.UPDATE && fiber.dom != null) {
    updateHostNode(fiber.dom, fiber.alternate?.props ?? {}, fiber.props);
  } else if (fiber.effectTag === effectTag.DELETION) {
    commitDeletion(fiber, domParent);
  }
  commitWork(fiber.child ?? null);
  commitWork(fiber.sibling ?? null);
}

function commitDeletion(
  fiber: Fiber,
  domParent: HTMLElement | Text,
) {
  if (fiber.dom) {
    domParent.removeChild(fiber.dom);
  } else {
    commitDeletion(fiber.child!, domParent);
  }
}
