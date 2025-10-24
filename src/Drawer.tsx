import type { PortalProps } from '@rc-component/portal';
import Portal from '@rc-component/portal';
import useLayoutEffect from '@rc-component/util/lib/hooks/useLayoutEffect';
import * as React from 'react';
import { RefContext } from './context';
import type {
  DrawerPanelAccessibility,
  DrawerPanelEvents,
} from './DrawerPanel';
import type { DrawerPopupProps } from './DrawerPopup';
import DrawerPopup from './DrawerPopup';
import { warnCheck } from './util';
import type { DrawerClassNames, DrawerStyles } from './inter';

export type Placement = 'left' | 'top' | 'right' | 'bottom';

export interface ResizableConfig {
  onResize?: (size: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

export interface DrawerProps
  extends Omit<DrawerPopupProps, 'prefixCls' | 'inline' | 'scrollLocker'>,
    DrawerPanelEvents,
    DrawerPanelAccessibility {
  prefixCls?: string;
  open?: boolean;
  onClose?: (e: React.MouseEvent | React.KeyboardEvent) => void;
  destroyOnHidden?: boolean;
  getContainer?: PortalProps['getContainer'];
  panelRef?: React.Ref<HTMLDivElement>;
  classNames?: DrawerClassNames;
  styles?: DrawerStyles;
  /**
   * @deprecated Use `size` instead. Will be removed in next major version.
   */
  width?: number | string;
  /**
   * @deprecated Use `size` instead. Will be removed in next major version.
   */
  height?: number | string;
  /** Size of the drawer (width for left/right placement, height for top/bottom placement) */
  size?: number | string;
  /** Maximum size of the drawer */
  maxSize?: number;
  /** Default size for uncontrolled resizable drawer */
  defaultSize?: number | string;
  /** Resizable configuration - object with optional callbacks */
  resizable?: ResizableConfig;
}

// ======================== Custom Hooks ========================

/**
 * Hook for managing drawer visibility state
 */
const useDrawerVisibility = (open: boolean) => {
  const [mounted, setMounted] = React.useState(false);
  const [animatedVisible, setAnimatedVisible] = React.useState(false);

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  const mergedOpen = mounted ? open : false;

  return {
    mergedOpen,
    animatedVisible,
    setAnimatedVisible,
  };
};

/**
 * Hook for managing focus behavior
 */
const useFocusManagement = (mergedOpen: boolean) => {
  const popupRef = React.useRef<HTMLDivElement>(null);
  const lastActiveRef = React.useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (mergedOpen) {
      lastActiveRef.current = document.activeElement as HTMLElement;
    }
  }, [mergedOpen]);

  const restoreFocus = React.useCallback(() => {
    if (
      lastActiveRef.current &&
      !popupRef.current?.contains(lastActiveRef.current)
    ) {
      lastActiveRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return {
    popupRef,
    restoreFocus,
  };
};

/**
 * Hook for creating the after open change handler
 */
const useAfterOpenChange = (
  afterOpenChange: DrawerProps['afterOpenChange'],
  setAnimatedVisible: React.Dispatch<React.SetStateAction<boolean>>,
  restoreFocus: () => void,
) => {
  return React.useCallback(
    (nextVisible: boolean) => {
      setAnimatedVisible(nextVisible);
      afterOpenChange?.(nextVisible);

      if (!nextVisible) {
        restoreFocus();
      }
    },
    [afterOpenChange, setAnimatedVisible, restoreFocus],
  );
};

// ======================== Main Component ========================

const Drawer: React.FC<DrawerProps> = (props) => {
  const {
    open = false,
    prefixCls = 'rc-drawer',
    placement = 'right' as Placement,
    autoFocus = true,
    keyboard = true,
    width,
    height,
    size,
    maxSize,
    mask = true,
    maskClosable = true,
    getContainer,
    forceRender,
    afterOpenChange,
    destroyOnHidden,
    onMouseEnter,
    onMouseOver,
    onMouseLeave,
    onClick,
    onKeyDown,
    onKeyUp,
    resizable,
    defaultSize,
    panelRef,
    ...restProps
  } = props;

  // Development warnings
  if (process.env.NODE_ENV !== 'production') {
    warnCheck(props);
  }

  // Custom hooks
  const { mergedOpen, animatedVisible, setAnimatedVisible } = useDrawerVisibility(open);
  const { popupRef, restoreFocus } = useFocusManagement(mergedOpen);
  const internalAfterOpenChange = useAfterOpenChange(
    afterOpenChange,
    setAnimatedVisible,
    restoreFocus,
  );

  // Context for refs
  const refContext = React.useMemo(
    () => ({ panel: panelRef }),
    [panelRef],
  );

  // Early return for destroyed drawer
  if (!forceRender && !animatedVisible && !mergedOpen && destroyOnHidden) {
    return null;
  }

  // Event handlers object
  const eventHandlers = React.useMemo(
    () => ({
      onMouseEnter,
      onMouseOver,
      onMouseLeave,
      onClick,
      onKeyDown,
      onKeyUp,
    }),
    [onMouseEnter, onMouseOver, onMouseLeave, onClick, onKeyDown, onKeyUp],
  );

  // Drawer popup props
  const drawerPopupProps: DrawerPopupProps = React.useMemo(
    () => ({
      ...restProps,
      open: mergedOpen,
      prefixCls,
      placement,
      autoFocus,
      keyboard,
      width,
      height,
      size,
      maxSize,
      defaultSize,
      mask,
      maskClosable,
      inline: getContainer === false,
      afterOpenChange: internalAfterOpenChange,
      resizable,
      ...eventHandlers,
    }),
    [
      restProps,
      mergedOpen,
      prefixCls,
      placement,
      autoFocus,
      keyboard,
      width,
      height,
      size,
      maxSize,
      defaultSize,
      mask,
      maskClosable,
      getContainer,
      internalAfterOpenChange,
      resizable,
      eventHandlers,
    ],
  );

  // Portal props
  const portalProps = React.useMemo(
    () => ({
      open: mergedOpen || forceRender || animatedVisible,
      autoDestroy: false,
      getContainer,
      autoLock: mask && (mergedOpen || animatedVisible),
    }),
    [mergedOpen, forceRender, animatedVisible, getContainer, mask],
  );

  return (
    <RefContext.Provider value={refContext}>
      <Portal {...portalProps}>
        <DrawerPopup ref={popupRef} {...drawerPopupProps} />
      </Portal>
    </RefContext.Provider>
  );
};

if (process.env.NODE_ENV !== 'production') {
  Drawer.displayName = 'Drawer';
}

export default Drawer;
