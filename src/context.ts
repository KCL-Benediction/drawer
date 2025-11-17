import * as React from 'react';

/**
 * Context props for drawer push/pull behavior
 */
export interface DrawerContextProps {
  pushDistance?: number | string;
  push: VoidFunction;
  pull: VoidFunction;
}

const DrawerContext = React.createContext<DrawerContextProps>(null);

export interface RefContextProps {
  panel?: React.Ref<HTMLDivElement>;
}

export const RefContext = React.createContext<RefContextProps>({});

export default DrawerContext;
