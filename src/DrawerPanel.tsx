import classNames from 'classnames';
import * as React from 'react';
import { RefContext } from './context';
import pickAttrs from '@rc-component/util/lib/pickAttrs';
import { useComposeRef } from '@rc-component/util/lib/ref';

// ======================== Type Definitions ========================

export interface DrawerPanelRef {
  focus: VoidFunction;
}

export interface DrawerPanelEvents {
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseOver?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  onKeyUp?: React.KeyboardEventHandler<HTMLDivElement>;
}

export type DrawerPanelAccessibility = Pick<
  React.DialogHTMLAttributes<HTMLDivElement>,
  keyof React.AriaAttributes
>;

export interface DrawerPanelProps
  extends DrawerPanelEvents,
    DrawerPanelAccessibility {
  prefixCls: string;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  containerRef?: React.Ref<HTMLDivElement>;
}

// ======================== Custom Hooks ========================

/**
 * Hook for managing drawer panel references
 */
const usePanelRef = (containerRef?: React.Ref<HTMLDivElement>) => {
  const { panel: panelRef } = React.useContext(RefContext);
  
  return React.useMemo(
    () => useComposeRef(panelRef, containerRef),
    [panelRef, containerRef],
  );
};

/**
 * Hook for creating aria attributes with proper memoization
 */
const useAriaAttributes = (props: DrawerPanelProps) => {
  return React.useMemo(
    () => ({
      ...pickAttrs(props, { aria: true }),
      'aria-modal': 'true' as const,
      role: 'dialog' as const,
    }),
    [props],
  );
};

/**
 * Hook for generating the panel className
 */
const usePanelClassName = (prefixCls: string, className?: string) => {
  return React.useMemo(
    () => classNames(`${prefixCls}-section`, className),
    [prefixCls, className],
  );
};

/**
 * Hook for creating panel props with proper memoization
 */
const usePanelProps = (
  props: DrawerPanelProps,
  mergedRef: React.Ref<HTMLDivElement>,
  panelClassName: string,
  ariaAttributes: Record<string, unknown>,
) => {
  const {
    prefixCls,
    className,
    containerRef,
    children,
    ...restProps
  } = props;

  return React.useMemo(
    () => ({
      className: panelClassName,
      ref: mergedRef,
      ...ariaAttributes,
      ...restProps,
    }),
    [panelClassName, mergedRef, ariaAttributes, restProps],
  );
};

// ======================== Main Component ========================

const DrawerPanel = React.forwardRef<HTMLDivElement, DrawerPanelProps>(
  (props, ref) => {
    const {
      prefixCls,
      className,
      containerRef,
      children,
      ...restProps
    } = props;

    // Custom hooks for logic separation
    const mergedRef = usePanelRef(React.useMemo(
      () => useComposeRef(ref, containerRef),
      [ref, containerRef],
    ));
    
    const ariaAttributes = useAriaAttributes(props);
    const panelClassName = usePanelClassName(prefixCls, className);
    
    const panelProps = usePanelProps(
      props,
      mergedRef,
      panelClassName,
      ariaAttributes,
    );

    // =============================== Render ===============================
    return React.createElement('div', panelProps, children);
  },
);

// ======================== Component Enhancement ========================

const DrawerPanelMemo = React.memo(DrawerPanel, (prevProps, nextProps) => {
  // Custom comparison for better performance
  const keys = Object.keys(nextProps) as Array<keyof DrawerPanelProps>;
  
  return keys.every((key) => {
    if (key === 'children') {
      // For children, do a shallow comparison
      return prevProps[key] === nextProps[key];
    }
    
    if (key === 'style') {
      // For style objects, do a shallow comparison
      const prevStyle = prevProps[key];
      const nextStyle = nextProps[key];
      
      if (prevStyle === nextStyle) return true;
      if (!prevStyle || !nextStyle) return false;
      
      const prevKeys = Object.keys(prevStyle);
      const nextKeys = Object.keys(nextStyle);
      
      if (prevKeys.length !== nextKeys.length) return false;
      
      return prevKeys.every((styleKey) => 
        prevStyle[styleKey as keyof React.CSSProperties] === 
        nextStyle[styleKey as keyof React.CSSProperties]
      );
    }
    
    // For other props, use strict equality
    return prevProps[key] === nextProps[key];
  });
});

if (process.env.NODE_ENV !== 'production') {
  DrawerPanelMemo.displayName = 'DrawerPanel';
}

export default DrawerPanelMemo;
