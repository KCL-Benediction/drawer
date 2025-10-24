import React, { useState, useCallback } from 'react';
import Drawer from '@rc-component/drawer';
import motionProps from './motion';

// ======================== Types ========================
interface DemoProps {}

// ======================== Component ========================
const Demo: React.FC<DemoProps> = () => {
  // ======================== State ========================
  const [open, setOpen] = useState(false);

  // ======================== Handlers ========================
  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setOpen((prevOpen) => !prevOpen);
  }, []);

  const handleAfterOpenChange = useCallback((isOpen: boolean) => {
    console.log('Transition completed:', isOpen);
  }, []);

  const handleMouseEnter = useCallback(() => {
    console.log('Mouse entered drawer');
  }, []);

  const handleMouseLeave = useCallback(() => {
    console.log('Mouse left drawer');
  }, []);

  // ======================== Render ========================
  return (
    <div>
      <Drawer
        open={open}
        onClose={handleClose}
        afterOpenChange={handleAfterOpenChange}
        placement="right"
        width="60%"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        {...motionProps}
      >
        <div style={{ padding: 16 }}>
          <h3>Drawer Content</h3>
          <p>This is the drawer body content with proper padding.</p>
        </div>
      </Drawer>
      
      <div style={{ padding: 20 }}>
        <button 
          type="button"
          onClick={handleToggle}
          style={{
            padding: '8px 16px',
            backgroundColor: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          {open ? '关闭' : '打开'} Drawer
        </button>
      </div>
    </div>
  );
};

export default Demo;
