import { QueryClient, environmentManager } from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 min - avoid instant refetch-on-mount for every query
        retry: 3,             // default 3 is excessive for most UI-facing queries
        refetchOnWindowFocus: false, // enable per-query if you actually want it
      },
      mutations: {
        retry: 0, // mutations shouldn't silently retry by default
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (environmentManager.isServer()) {
    // Server: always make a new query client
    // Prevents cross-request state leakage (a shared client would bleed
    // data between different users' requests)
    return makeQueryClient();
  } else {
    // Browser: make a new query client only if we don't already have one
    // This is very important, so we don't re-make a new client if React
    // suspends during the initial render. This may not be needed if we
    // have a suspense boundary BELOW the creation of the query client
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}
