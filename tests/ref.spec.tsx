import { act, cleanup, render } from '@testing-library/react';
import React from 'react';
import Drawer from '../src';
import type { DrawerProps } from '../src';

// Types for ref testing
interface RefTestProps {
  open?: boolean;
  getContainer?: DrawerProps['getContainer'];
  panelRef?: React.RefObject<HTMLDivElement>;
}

// Test component with configurable ref props
const RefTestDrawer: React.FC<RefTestProps> = ({
  open = true,
  getContainer = false,
  panelRef,
}) => (
  <Drawer
    open={open}
    getContainer={getContainer}
    panelRef={panelRef}
  />
);

// Utility functions for ref testing
const createPanelRef = () => React.createRef<HTMLDivElement>();

const waitForTimers = () => {
  act(() => {
    jest.runAllTimers();
  });
};

const expectRefToHaveClass = (ref: React.RefObject<HTMLDivElement>, className: string) => {
  expect(ref.current).toHaveClass(className);
};

const expectRefToBeTruthy = (ref: React.RefObject<HTMLDivElement>) => {
  expect(ref.current).toBeTruthy();
};

describe('Drawer.ref', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    cleanup();
  });

  describe('Panel Reference', () => {
    it('support panelRef', () => {
      const panelRef = createPanelRef();
      render(<RefTestDrawer panelRef={panelRef} />);

      waitForTimers();

      expectRefToHaveClass(panelRef, 'rc-drawer-section');
    });

    it('should maintain panelRef across re-renders', () => {
      const panelRef = createPanelRef();
      const { rerender } = render(<RefTestDrawer panelRef={panelRef} />);

      waitForTimers();
      expectRefToBeTruthy(panelRef);

      // Re-render with different props
      rerender(<RefTestDrawer panelRef={panelRef} open={false} />);
      
      waitForTimers();
      expectRefToBeTruthy(panelRef);

      // Re-render back to open
      rerender(<RefTestDrawer panelRef={panelRef} open={true} />);
      
      waitForTimers();
      expectRefToHaveClass(panelRef, 'rc-drawer-section');
    });

    it('should handle panelRef when drawer is closed', () => {
      const panelRef = createPanelRef();
      render(<RefTestDrawer open={false} panelRef={panelRef} />);

      waitForTimers();

      // Panel should still exist but might be hidden
      expectRefToBeTruthy(panelRef);
    });
  });

  describe('Reference Edge Cases', () => {
    it('should work without panelRef', () => {
      const { container } = render(<RefTestDrawer />);

      waitForTimers();

      const panel = container.querySelector('.rc-drawer-section');
      expect(panel).toBeTruthy();
    });

    it('should handle multiple ref assignments', () => {
      const panelRef1 = createPanelRef();
      const panelRef2 = createPanelRef();
      
      const { rerender } = render(<RefTestDrawer panelRef={panelRef1} />);

      waitForTimers();
      expectRefToBeTruthy(panelRef1);

      // Switch to different ref
      rerender(<RefTestDrawer panelRef={panelRef2} />);

      waitForTimers();
      expectRefToBeTruthy(panelRef2);
    });

    it('should handle ref with getContainer', () => {
      const panelRef = createPanelRef();
      render(
        <div>
          <div id="container" />
          <RefTestDrawer 
            panelRef={panelRef}
            getContainer={() => document.getElementById('container')}
          />
        </div>
      );

      waitForTimers();

      expectRefToHaveClass(panelRef, 'rc-drawer-section');
    });
  });

  describe('Reference Performance', () => {
    it('should not cause memory leaks with refs', () => {
      const panelRef = createPanelRef();
      const { unmount } = render(<RefTestDrawer panelRef={panelRef} />);

      waitForTimers();
      expectRefToBeTruthy(panelRef);

      // Should not throw during cleanup
      expect(() => unmount()).not.toThrow();
    });

    it('should handle rapid ref changes', () => {
      const refs = Array.from({ length: 5 }, () => createPanelRef());
      const { rerender } = render(<RefTestDrawer panelRef={refs[0]} />);

      refs.forEach((ref, index) => {
        rerender(<RefTestDrawer panelRef={ref} />);
        waitForTimers();
        expectRefToBeTruthy(ref);
      });
    });
  });
});
