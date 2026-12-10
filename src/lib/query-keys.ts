import type { ListParams } from "@/lib/http";

/** One place for TanStack Query keys so mutations can invalidate precisely. */
export const queryKeys = {
  // Public marketplace keys are added here as pages are wired (Phase 3).
  list: (scope: string, params: ListParams = {}) => [scope, params] as const,
};
