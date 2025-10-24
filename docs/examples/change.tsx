import {
  AppstoreOutlined,
  MailOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';
import * as React from 'react';

import Drawer from '@rc-component/drawer';

import 'antd/lib/menu/style';
import 'antd/lib/style';

import '../../assets/index.less';
import './assets/index.less';
import motionProps from './motion';

// ======================== Types ========================
interface MenuItemData {
  key: string;
  title: string;
  children?: MenuItemData[];
}

interface MenuGroupData {
  key: string;
  type: 'group';
  title: string;
  children: MenuItemData[];
}

interface SubMenuData {
  key: string;
  icon: React.ReactNode;
  title: string;
  children: Array<MenuItemData | MenuGroupData | SubMenuData>;
}

// ======================== Constants ========================
const DEMO_CONFIG = {
  autoCloseDelay: 2000,
  drawerWidth: '20vw',
} as const;

const CONTENT_STYLES: React.CSSProperties = {
  width: '100%',
  height: 667,
  background: '#fff000',
  color: '#fff',
  textAlign: 'center',
  lineHeight: '667px',
} as const;

const BUTTON_STYLES: React.CSSProperties = {
  height: 24,
  width: 100,
  marginLeft: 20,
  color: '#000',
  lineHeight: '24px',
  padding: '0 8px',
  border: '1px solid #d9d9d9',
  borderRadius: 4,
  cursor: 'pointer',
  backgroundColor: '#fff',
} as const;

// ======================== Menu Data ========================
const menuData: SubMenuData[] = [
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
const useAutoClose = (delay: number) => {
  const [open, setOpen] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return [open, setOpen] as const;
};

// ======================== Menu Rendering Utilities ========================
const renderMenuItem = (item: MenuItemData): React.ReactElement => (
  <Menu.Item key={item.key}>{item.title}</Menu.Item>
);

const renderMenuGroup = (group: MenuGroupData): React.ReactElement => (
  <Menu.ItemGroup key={group.key} title={group.title}>
    {group.children.map(renderMenuItem)}
  </Menu.ItemGroup>
);

const renderSubMenu = (item: any): React.ReactElement => {
  if ('type' in item && item.type === 'group') {
    return renderMenuGroup(item as MenuGroupData);
  }

  if ('children' in item && item.children) {
    if ('icon' in item) {
      // Top-level submenu with icon
      return (
        <Menu.SubMenu
          key={item.key}
          title={
            <span>
              {item.icon}
              <span>{item.title}</span>
            </span>
          }
        >
          {item.children.map(renderSubMenu)}
        </Menu.SubMenu>
      );
    } else {
      // Nested submenu without icon
      return (
        <Menu.SubMenu key={item.key} title={item.title}>
          {item.children.map(renderMenuItem)}
        </Menu.SubMenu>
      );
    }
  }

  return renderMenuItem(item as MenuItemData);
};

// ======================== Main Component ========================
const Demo: React.FC = () => {
  const [open, setOpen] = useAutoClose(DEMO_CONFIG.autoCloseDelay);

  // ======================== Event Handlers ========================
  const handleClose = React.useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const handleToggle = React.useCallback(() => {
    setOpen((prevOpen) => !prevOpen);
  }, [setOpen]);

  const handleAfterOpenChange = React.useCallback((isOpen: boolean) => {
    console.log('Transition completed:', isOpen);
  }, []);

  // ======================== Memoized Values ========================
  const menuConfig = React.useMemo(
    () => ({
      defaultSelectedKeys: ['1'],
      defaultOpenKeys: ['sub1'],
      mode: 'inline' as const,
    }),
    [],
  );

  // ======================== Render ========================
  return (
    <div>
      <Drawer
        open={open}
        onClose={handleClose}
        afterOpenChange={handleAfterOpenChange}
        width={DEMO_CONFIG.drawerWidth}
        {...motionProps}
      >
        <Menu {...menuConfig}>
          {menuData.map(renderSubMenu)}
        </Menu>
      </Drawer>

      <div style={CONTENT_STYLES}>
        内容区块
        <button
          type="button"
          onClick={handleToggle}
          style={BUTTON_STYLES}
          aria-label={open ? '关闭抽屉' : '打开抽屉'}
        >
          {open ? '关闭' : '打开'}
        </button>
      </div>
    </div>
  );
};

export default Demo;
