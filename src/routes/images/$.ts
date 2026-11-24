import { createFileRoute } from "@tanstack/react-router";
import fs from "node:fs";
import path from "node:path";

export const Route = createFileRoute("/images/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { _splat } = params;

        const baseDir = path.resolve(process.env.PHOTOS_PATH!);
        const filepath = path.resolve(baseDir, _splat ?? "");

        if (!filepath.startsWith(baseDir + path.sep)) {
          return Response.json({ error: "Access denied" }, { status: 403 });
        }

        try {
          const buffer = await fs.promises.readFile(filepath);
          return new Response(buffer, {
            headers: {
              "content-type": "image/jpeg",
              "cache-control": "public, max-age=31536000, immutable",
            },
          });
        } catch (e) {
          return Response.json({ error: "Image not found" }, { status: 404 });
        }
      },
    },
  },
});
