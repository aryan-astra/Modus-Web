export interface Database {
  prepare(query: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
interface Statement {
  bind(...args: (string | number)[]): Statement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T>(): Promise<{results:T[]}>;
}
export type Context = {
  env: { INSIGHTS?: Database; REPORT_HASH?: string; TRAFFIC_TOKEN?: string };
  request: Request;
  waitUntil(task: Promise<unknown>): void;
};
