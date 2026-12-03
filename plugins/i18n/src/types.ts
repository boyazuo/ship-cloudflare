import type { en } from './messages/en';

type Shape<T> = {
  [K in keyof T]: T[K] extends string ? string : Shape<T[K]>;
};

export type Messages = Shape<typeof en>;
