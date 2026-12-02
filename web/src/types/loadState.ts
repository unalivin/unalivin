export type LoadState<T> =
   | { status: "loading" }
   | { status: "ready"; data: T }
   | { status: "error" };

export const LOADING = {
   status: "loading",
} as const satisfies LoadState<never>;
