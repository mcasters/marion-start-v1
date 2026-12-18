import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { DefaultCatchBoundary } from "./components/DefaultCatchBoundary";
import { NotFound } from "./components/NotFound";
import { hydrateContextCache } from "~/utils/clientCache";
import { KeyMeta, Session, StructTheme, Theme } from "~/utils/type";

export interface RouterContext {
  metas: Record<KeyMeta, string>;
  session: Session | null;
  theme: Theme;
  _ssrStore: { contextData?: ContextData };
}

export type ContextData = {
  metas: Record<KeyMeta, string>;
  session: Session | null;
  structTheme: StructTheme;
};

interface DehydratedRouterState {
  contextData?: ContextData;
}

export function getRouter() {
  const ssrStore: { contextData?: ContextData } = {};
  return createRouter({
    routeTree,
    context: {
      _ssrStore: ssrStore,
    } as RouterContext,

    // Côté serveur
    dehydrate: (): DehydratedRouterState => ({
      contextData: ssrStore.contextData,
    }),

    // côté client
    hydrate: (dehydrated: DehydratedRouterState) => {
      if (dehydrated.contextData) {
        hydrateContextCache(dehydrated.contextData);
      }
    },
    defaultStaleTime: Infinity,
    defaultGcTime: 1000 * 60 * 60 * 24,
    defaultPreloadStaleTime: Infinity,
    defaultPreload: "intent",
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    scrollRestoration: true,
  });
}
