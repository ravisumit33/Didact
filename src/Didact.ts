type PrimitiveNode = string | number | boolean | null | undefined;

type AnyProps = Record<string, unknown>;

type DidactNode = DidactElement | PrimitiveNode;

type ChildrenProp = { children?: DidactNode[] };

type FC<p extends AnyProps = AnyProps> = (
  props: p & ChildrenProp,
) => DidactNode;

type HostType = keyof HTMLElementTagNameMap;

type DidactElementType<p extends AnyProps = AnyProps> = HostType | FC<p>;

type propsOf<T> =
  T extends FC<infer P>
    ? P & ChildrenProp
    : T extends HostType
      ? Partial<HTMLElementTagNameMap[T]> & ChildrenProp
      : never;

type DidactElement<T extends DidactElementType = DidactElementType> = {
  type: T;
  props: propsOf<T>;
};

type RenderFn = (node: DidactNode) => void;
type Root = {
  render: RenderFn;
};

function createElement<T extends DidactElementType>(
  type: T,
  props: Omit<propsOf<T>, "children"> | null,
  ...children: DidactNode[]
): DidactElement<T> {
  return {
    type,
    props: {
      ...props,
      children,
    } as propsOf<T>,
  };
}

function render(node: DidactNode, container: HTMLElement) {
  if (node === null || node === undefined || typeof node === "boolean") {
    return;
  }

  if (typeof node === "string" || typeof node === "number") {
    const text = document.createTextNode(String(node));
    container.appendChild(text);
    return;
  }

  if (typeof node.type === "function") {
    const child = node.type(node.props);
    render(child, container);
    return;
  }

  const dom = document.createElement(node.type);
  const { children = [], ...props } = node.props;
  Object.entries(props).forEach(([name, value]) => {
    if (value != null) {
      dom.setAttribute(name, String(value));
    }
  });
  children.forEach((child) => render(child, dom));
  container.appendChild(dom);
}

function createRoot(rootNode: HTMLElement): Root {
  return {
    render: (n: DidactNode) => render(n, rootNode),
  };
}

const Didact = {
  createElement,
  createRoot,
  // TODO: Support fragments
};

export default Didact;
