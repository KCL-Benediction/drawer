declare module '@rc-component/util/lib/KeyCode' {
  const Ret: { ESC: any; TAB: any };
  export default Ret;
}

declare module '@rc-component/util/lib/getScrollBarSize' {
  const Ret: (b: boolean) => number;
  export default Ret;
}

declare module '@rc-component/util/lib/*' {
  const Ret: any;
  export default Ret;
}

declare module 'raf';

// Node.js global for environment variables
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: 'development' | 'production' | 'test';
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
};
