import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // API, Worker, DB, Cache, Queue, External
  status: text("status").notNull().default("online"), // online, degraded, offline
  metadata: jsonb("metadata").$type<{
    rps?: number;
    latency?: number; // ms
    cost?: number; // $/mo
    version?: string;
    region?: string;
    errorRate?: number;
    size?: string;
    hitRate?: number;
    // MVP Deployment Config
    dockerImage?: string;
    ports?: string[];
    envVars?: Record<string, string>;
  }>().default({}),
  x: doublePrecision("x").notNull().default(0),
  y: doublePrecision("y").notNull().default(0),
  environment: text("environment").notNull().default("prod"), // dev, staging, prod
});

export const edges = pgTable("edges", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").notNull(), // References services.id (logical)
  targetId: integer("target_id").notNull(), // References services.id (logical)
  type: text("type").notNull().default("default"), // default, async
  metadata: jsonb("metadata").$type<{
    latency?: number;
    traffic?: number; // requests/sec
    errorRate?: number;
  }>().default({}),
});

export const analysisResults = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(), // Markdown analysis from AI
  timestamp: timestamp("timestamp").defaultNow(),
  environment: text("environment").notNull(),
});

// === BASE SCHEMAS ===
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertEdgeSchema = createInsertSchema(edges).omit({ id: true });
export const insertAnalysisSchema = createInsertSchema(analysisResults).omit({ id: true, timestamp: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Edge = typeof edges.$inferSelect;
export type InsertEdge = z.infer<typeof insertEdgeSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;

export type CreateServiceRequest = InsertService;
export type UpdateServiceRequest = Partial<InsertService>;
export type CreateEdgeRequest = InsertEdge;
export type UpdateEdgeRequest = Partial<InsertEdge>;

export interface GraphData {
  services: Service[];
  edges: Edge[];
}
