import { publicPlatformScript } from "../../server/_core/publicConfig";

export default function config(_req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.status(200).send(publicPlatformScript());
}
