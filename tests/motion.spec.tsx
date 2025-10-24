import { render, fireEvent } from '@testing-library/react';
import React from 'react';
import Drawer from '../src';
import type { DrawerProps } from '../src';

// Mock setup for motion components
jest.mock('@rc-component/motion', () => {
  const { genCSSMotion } = jest.requireActual(
    '@rc-component/motion/lib/CSSMotion',
  );
  const CSSMotion = genCSSMotion(true);
  return CSSMotion;
});

// Test component interfaces
interface MotionTestProps {
  width?: string | number;
  open?: boolean;
  getContainer?: DrawerProps['getContainer'];
  motion?: DrawerProps['motion'];
  styles?: DrawerProps['styles'];
}

// Reusable test drawer component
const MotionDrawer: React.FC<MotionTestProps> = ({
  width = '93%',
  open = true,
  getContainer = false,
  motion = { motionName: 'bamboo', motionAppear: true },
  styles = { wrapper: { background: 'red' } },
}) => (
  <Drawer
    width={width}
    open={open}
    getContainer={getContainer}
    motion={motion}
    styles={styles}
  />
);

// Test component for mask close testing
const MaskCloseTestDrawer: React.FC = () => {
  const [open, setOpen] = React.useState(true);
  const [closeCount, setCloseCount] = React.useState(0);

  const handleClose = React.useCallback(() => {
    setCloseCount(prev => prev + 1);
    setOpen(false);
  }, []);

  const sharedMotion = React.useMemo(
    () => ({
      motionName: 'bamboo',
      motionAppear: false,
      motionEnter: false,
      motionLeave: true,
    }),
    [],
  );

  return (
    <>
      <div data-testid="close-count">{closeCount}</div>
      <Drawer
        motion={sharedMotion}
        maskMotion={sharedMotion}
        open={open}
        onClose={handleClose}
        getContainer={false}
      />
    </>
  );
};

describe('motion', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('motion patch on the correct element', () => {
    const { container } = render(<MotionDrawer />);

    const contentWrapper = container.querySelector(
      '.rc-drawer-content-wrapper',
    );
    expect(contentWrapper).toHaveClass('bamboo-appear');
    expect(contentWrapper).toHaveStyle({ background: 'red' });
  });

  it('should maintain custom styles alongside motion classes', () => {
    const customStyles = {
      wrapper: { background: 'blue', border: '1px solid red' },
    };

    const { container } = render(
      <MotionDrawer
        styles={customStyles}
        motion={{ motionName: 'slide', motionAppear: true }}
      />,
    );

    const contentWrapper = container.querySelector(
      '.rc-drawer-content-wrapper',
    );
    expect(contentWrapper).toHaveClass('slide-appear');
    expect(contentWrapper).toHaveStyle(customStyles.wrapper);
  });

  it('should handle different motion configurations', () => {
    const motionConfigs = [
      { motionName: 'fade', motionAppear: true },
      { motionName: 'zoom', motionEnter: true },
    ];

    motionConfigs.forEach(motion => {
      const { container, unmount } = render(<MotionDrawer motion={motion} />);

      const contentWrapper = container.querySelector(
        '.rc-drawer-content-wrapper',
      );
      const expectedClass = motion.motionAppear
        ? `${motion.motionName}-appear`
        : `${motion.motionName}-enter`;

      if (motion.motionAppear || motion.motionEnter) {
        expect(contentWrapper).toHaveClass(expectedClass);
      }

      unmount();
    });
  });

  it('mask close should only trigger once', () => {
    const { container, getByTestId } = render(<MaskCloseTestDrawer />);

    const mask = container.querySelector('.rc-drawer-mask');
    const closeCountElement = getByTestId('close-count');

    // Initial state
    expect(closeCountElement.textContent).toBe('0');

    // Click mask multiple times rapidly
    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(mask);
    }

    // Should only close once
    expect(closeCountElement.textContent).toBe('1');
  });

  it('should prevent multiple close events during animation', () => {
    const onClose = jest.fn();

    const { container } = render(
      <Drawer
        open
        onClose={onClose}
        motion={{
          motionName: 'bamboo',
          motionAppear: true,
          motionEnter: false,
          motionLeave: true,
        }}
        maskMotion={{
          motionName: 'bamboo',
          motionAppear: true,
          motionEnter: false,
          motionLeave: true,
        }}
        getContainer={false}
      />,
    );

    const mask = container.querySelector('.rc-drawer-mask');

    // Rapid clicks
    fireEvent.click(mask);
    fireEvent.click(mask);
    fireEvent.click(mask);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should handle motion without memory leaks', () => {
    const { rerender, unmount } = render(<MotionDrawer open={false} />);

    // Toggle open state multiple times
    for (let i = 0; i < 5; i++) {
      rerender(<MotionDrawer open={i % 2 === 0} />);
    }

    // Should not throw when unmounting
    expect(() => unmount()).not.toThrow();
  });

  it('should handle undefined motion configuration', () => {
    const { container } = render(
      <Drawer open getContainer={false} motion={undefined} />,
    );

    const contentWrapper = container.querySelector(
      '.rc-drawer-content-wrapper',
    );
    expect(contentWrapper).toBeTruthy();
  });

  it('should handle empty motion configuration', () => {
    const { container } = render(
      <Drawer open getContainer={false} motion={{}} />,
    );

    const contentWrapper = container.querySelector(
      '.rc-drawer-content-wrapper',
    );
    expect(contentWrapper).toBeTruthy();
  });
});
