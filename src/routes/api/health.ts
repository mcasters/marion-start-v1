import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () => {
        return new Response(
          JSON.stringify({ status: "ok", timestamp: Date.now() }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              // Empêche tout système de cache (CDN, navigateur, proxy, Apache) d'intercepter la requête
              "Cache-Control": "no-store, no-cache, must-revalidate",
            },
          },
        );
      },
    },
  },
});
