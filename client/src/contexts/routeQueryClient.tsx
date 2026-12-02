import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ComponentType } from "react";

// Only routes that perform queries import this module. Keep one shared cache
// across their navigations, without loading React Query on the static homepage.
const queryClient = new QueryClient();

export function withQueryClient(Page: ComponentType) {
  return function QueryRoute() {
    return (
      <QueryClientProvider client={queryClient}>
        <Page />
      </QueryClientProvider>
    );
  };
}
