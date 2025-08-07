// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComponentConfig = { [key: string]: any };

export type EntityConfig = {
  components: { [componentName: string]: ComponentConfig };
};
