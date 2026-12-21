// 21.12.2026: „/business/login)“ → „/business/login“. Warum: shared/fiaon-link-satzzeichen.ts.
import type { NextFunction, Request, Response } from "express";
import { pfadOhneSatzzeichen } from "@shared/fiaon-link-satzzeichen";

export function linkSatzzeichenUmleiten(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const ziel = pfadOhneSatzzeichen(req.path);
  if (!ziel) return next();
  const i = req.originalUrl.indexOf("?");
  // 302, nicht 301: Der Browser soll sich nichts merken, falls es die Seite mit Satzzeichen je geben sollte.
  res.redirect(302, ziel + (i >= 0 ? req.originalUrl.slice(i) : ""));
}
