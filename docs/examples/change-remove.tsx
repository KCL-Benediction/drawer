import {
  AppstoreOutlined,
  MailOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';
import * as React from 'react';

import Drawer from '@rc-component/drawer';

import '../../assets/index.less';
import './assets/index.less';
import motionProps from './motion';

// ======================== Constants ========================
const DRAWER_CONFIG = {
  width: '20vw',
  autoHideDelay: 2000,
} as const;

const CONTENT_STYLE: React.CSSProperties = {
  width: '100%',
  height: 667,
  background: '#fff000',
  color: '#fff',
  textAlign: 'center',
  lineHeight: '667px',
} as const;

// ======================== Menu Configuration ========================
const menuItems = [
  {
    key: 'sub1',
    icon: <MailOutlined />,
    title: 'Navigation One',
    children: [
      {
        key: 'g1',
        type: 'group',
        title: 'Item 1',
        children: [
          { key: '1', title: 'Option 1' },
          { key: '2', title: 'Option 2' },
        ],
      },
      {
        key: 'g2',
        type: 'group',
        title: 'Item 2',
        children: [
          { key: '3', title: 'Option 3' },
          { key: '4', title: 'Option 4' },
        ],
      },
    ],
  },
  {
    key: 'sub2',
    icon: <AppstoreOutlined />,
    title: 'Navigation Two',
    children: [
      { key: '5', title: 'Option 5' },
      { key: '6', title: 'Option 6' },
      {
        key: 'sub3',
        title: 'Submenu',
        children: [
          { key: '7', title: 'Option 7' },
          { key: '8', title: 'Option 8' },
        ],
      },
    ],
  },
  {
    key: 'sub4',
    icon: <SettingOutlined />,
    title: 'Navigation Three',
    children: [
      { key: '9', title: 'Option 9' },
      { key: '10', title: 'Option 10' },
      { key: '11', title: 'Option 11' },
      { key: '12', title: 'Option 12' },
    ],
  },
];

// ======================== Custom Hooks ========================
const useAutoHide = (delay: number) => {
  const [show, setShow] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return show;
};

// ======================== Menu Components ========================
const MenuItemGroup: React.FC<{ 
  groupKey: string; 
  title: string; 
  children: Array<{ key: string; title: string }> 
}> = ({ groupKey, title, children }) => (
  <Menu.ItemGroup key={groupKey} title={title}>
    {children.map((item) => (
      <Menu.Item key={item.key}>{item.title}</Menu.Item>
    ))}
  </Menu.ItemGroup>
);

const SubMenuItem: React.FC<{
  itemKey: string;
  icon: React.ReactNode;
  title: string;
  children: Array<any>;
}> = ({ itemKey, icon, title, children }) => (
  <Menu.SubMenu
    key={itemKey}
    title={
      <span>
        {icon}
        <span>{title}</span>
      </span>
    }
  >
    {children.map((child) => {
      if (child.type === 'group') {
        return (
          <MenuItemGroup
            key={child.key}
            groupKey={child.key}
            title={child.title}
            children={child.children}
          />
        );
      }
      
      if (child.children) {
        return (
          <Menu.SubMenu key={child.key} title={child.title}>
            {child.children.map((grandChild: any) => (
              <Menu.Item key={grandChild.key}>{grandChild.title}</Menu.Item>
            ))}
          </Menu.SubMenu>
        );
      }
      
      return <Menu.Item key={child.key}>{child.title}</Menu.Item>;
    })}
  </Menu.SubMenu>
);

// ======================== Main Component ========================
const Demo: React.FC = () => {
  const show = useAutoHide(DRAWER_CONFIG.autoHideDelay);

  const menuConfig = React.useMemo(
    () => ({
      defaultSelectedKeys: ['1'],
      defaultOpenKeys: ['sub1'],
      mode: 'inline' as const,
    }),
    [],
  );

  return (
    <div>
      {show && (
        <Drawer
          rootClassName="drawer-wrapper"
          width={DRAWER_CONFIG.width}
          open
          {...motionProps}
        >
          <Menu {...menuConfig}>
            {menuItems.map((item) => (
              <SubMenuItem
                key={item.key}
                itemKey={item.key}
                icon={item.icon}
                title={item.title}
                children={item.children}
              />
            ))}
          </Menu>
        </Drawer>
      )}
      
      <div style={CONTENT_STYLE}>
        内容区块
      </div>
    </div>
  );
};

export default Demo;
