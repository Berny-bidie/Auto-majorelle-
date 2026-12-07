import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { publicPlatformScript } from "../server/_core/publicConfig";
import { appRouter } from "../server/routers";
import { createContext } from "../server/_core/context";
import { attachAdminAuthRoutes } from "../server/adminAuth";

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.get("/healthz", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/healthz", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/platform/config.js", (_req, res) => {
  res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
});
attachAdminAuthRoutes(app);
app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));

export default async function handler(req: express.Request, res: express.Response) {
  await new Promise<void>((resolve, reject) => {
    const finish = () => {
      res.removeListener("finish", finish);
      res.removeListener("close", finish);
      res.removeListener("error", reject);
      resolve();
    };
    res.once("finish", finish);
    res.once("close", finish);
    res.once("error", reject);
    try {
      app(req, res);
    } catch (error) {
      reject(error);
    }
  });
}
