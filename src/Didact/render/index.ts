import type {
  Fiber,
  FiberRoot,
  Deletions,
  UseStateResult,
  Hook,
  StateSetter,
  HostType,
  Action,
  DidactElement,
} from "../types";
import { createHostNode } from "./host";
import { reconcileChildren } from "./reconcile";
import { commitWork } from "./commit";

let nextUnitOfWork: FiberRoot = null;
let wipRoot: FiberRoot = null;
let currentRoot: FiberRoot = null;
let deletions: Deletions | null = null;

function workLoop(deadline: IdleDeadline) {
  let shouldYield = false;
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }
  if (!nextUnitOfWork && wipRoot) {
    commitRoot();
  }
  requestIdleCallback(workLoop);
}

requestIdleCallback(workLoop);

let wipFiber: Fiber | null = null;
let hookIndex: number | null = null;
function updateFunctionComponent(fiber: Fiber) {
  wipFiber = fiber;
  hookIndex = 0;
  wipFiber.hooks = [];
  const children = [fiber.type(fiber.props)];
  reconcileChildren(fiber, children, deletions!);
}

export function useState<S>(initial: S): UseStateResult<S> {
  const oldHook: Hook<S> | undefined =
    (wipFiber!.alternate &&
      wipFiber!.alternate.hooks &&
      (wipFiber!.alternate.hooks[hookIndex!] as Hook<S> | undefined)) ||
    undefined;

  const hook: Hook<S> = {
    state: oldHook ? oldHook.state : initial,
    queue: [],
  };

  const actions: Action<S>[] = oldHook ? oldHook.queue : [];
  actions.forEach((action) => {
    hook.state = action(hook.state);
  });

  const setState: StateSetter<S> = (action) => {
    hook.queue.push(action);
    wipRoot = {
      type: currentRoot!.type,
      props: currentRoot!.props,
      dom: currentRoot!.dom,
      alternate: currentRoot,
    };
    nextUnitOfWork = wipRoot;
    deletions = [];
  };

  wipFiber!.hooks!.push(hook as Hook<unknown>);
  hookIndex!++;
  return [hook.state, setState];
}

function updateHostComponent(fiber: Fiber) {
  if (!fiber.dom) {
    fiber.dom = createHostNode(fiber);
  }
  reconcileChildren(fiber, fiber.props.children ?? [], deletions!);
}

function performUnitOfWork(fiber: Fiber): Fiber | null {
  const isFunctionComponent = fiber.type instanceof Function;
  if (isFunctionComponent) {
    updateFunctionComponent(fiber);
  } else {
    updateHostComponent(fiber);
  }
  if (fiber.child) {
    return fiber.child;
  }
  let nextFiber: Fiber | null = fiber;
  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent ?? null;
  }
  return null;
}

function commitRoot() {
  deletions!.forEach(commitWork);
  commitWork(wipRoot!.child ?? null);
  currentRoot = wipRoot;
  wipRoot = null;
}

export function render(node: DidactElement, container: HTMLElement) {
  wipRoot = {
    type: "div" as HostType,
    dom: container,
    props: {
      children: [node],
    },
    alternate: currentRoot,
  };
  deletions = [];
  nextUnitOfWork = wipRoot;
}
