import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import React from 'react';
import Drawer from '../src';

// ======================== Types ========================
declare global {
  var canUseDom: boolean;
}

// ======================== Constants ========================
const SSR_WARNING_MESSAGE = 
  "Warning: Drawer with 'open' in SSR is not work since no place to createPortal. Please move to 'useEffect' instead.";

// ======================== Test Setup ========================
global.canUseDom = true;

jest.mock('@rc-component/util/lib/Dom/canUseDom', () => {
  return () => global.canUseDom;
});

// ======================== Test Components ========================
const BasicDrawer: React.FC = () => (
  <Drawer open>
    <div className="bamboo" />
  </Drawer>
);

interface RefTestDrawerProps {
  open?: boolean;
}

const RefTestDrawer: React.FC<RefTestDrawerProps> = ({ open = false }) => {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open && ref.current) {
      expect(ref.current).toBeTruthy();
    }
  }, [open]);

  return (
    <Drawer open={open}>
      <div ref={ref} className="bamboo" />
    </Drawer>
  );
};

// ======================== Test Utilities ========================
const setupSSREnvironment = () => {
  global.canUseDom = false;
};

const setupClientEnvironment = () => {
  global.canUseDom = true;
};

const renderSSRComponent = (Component: React.ComponentType) => {
  setupSSREnvironment();
  const html = renderToString(<Component />);
  setupClientEnvironment();
  return html;
};

const createHydrateContainer = (html: string) => {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  return container;
};

// ======================== Test Suite ========================
describe('SSR (Server-Side Rendering)', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    setupClientEnvironment();
    jest.useFakeTimers();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    consoleErrorSpy.mockRestore();
  });

  describe('Hydration', () => {
    it('should not crash during hydration', () => {
      // Render component on server
      const html = renderSSRComponent(BasicDrawer);
      
      // Server-side should not render anything
      expect(html).toBeFalsy();

      // Create container and hydrate on client
      const container = createHydrateContainer(html);
      
      render(<BasicDrawer />, { container, hydrate: true });

      // Should show SSR warning
      expect(consoleErrorSpy).toHaveBeenCalledWith(SSR_WARNING_MESSAGE);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle empty SSR content gracefully', () => {
      setupSSREnvironment();
      const html = renderToString(<BasicDrawer />);
      setupClientEnvironment();

      expect(html).toBeFalsy();
      expect(() => {
        const container = createHydrateContainer(html);
        render(<BasicDrawer />, { container, hydrate: true });
      }).not.toThrow();
    });
  });

  describe('References', () => {
    it('should not block ref assignment after SSR', (done) => {
      const TestComponent: React.FC<{ open?: boolean }> = ({ open = false }) => {
        const ref = React.useRef<HTMLDivElement>(null);

        React.useEffect(() => {
          if (open) {
            expect(ref.current).toBeTruthy();
            done();
          }
        }, [open]);

        return (
          <Drawer open={open}>
            <div ref={ref} className="bamboo" />
          </Drawer>
        );
      };

      const { rerender } = render(<TestComponent />);
      rerender(<TestComponent open />);
    });

    it('should maintain ref stability across renders', () => {
      const refCallback = jest.fn();
      
      const TestComponent: React.FC<{ open: boolean }> = ({ open }) => (
        <Drawer open={open}>
          <div ref={refCallback} className="bamboo" />
        </Drawer>
      );

      const { rerender } = render(<TestComponent open={false} />);
      
      // Should not call ref when closed
      expect(refCallback).not.toHaveBeenCalled();
      
      rerender(<TestComponent open />);
      
      // Should call ref when opened
      expect(refCallback).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });
  });

  describe('Portal Behavior', () => {
    it('should handle portal creation differences between SSR and client', () => {
      // Test that portal behavior is consistent
      const Component = () => (
        <Drawer open getContainer={document.body}>
          <div className="portal-content" />
        </Drawer>
      );

      // Should not throw during client-side render
      expect(() => {
        render(<Component />);
      }).not.toThrow();
      
      // Content should be in the portal
      expect(document.querySelector('.portal-content')).toBeTruthy();
    });
  });
});
