import { db } from "./db";
import {
  services,
  edges,
  analysisResults,
  type Service,
  type InsertService,
  type Edge,
  type InsertEdge,
  type AnalysisResult,
  type GraphData,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Services
  getServices(environment?: string): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;

  // Edges
  getEdges(): Promise<Edge[]>;
  createEdge(edge: InsertEdge): Promise<Edge>;
  deleteEdge(id: number): Promise<void>;

  // Graph Data (Helper)
  getGraphData(environment?: string): Promise<GraphData>;

  // Analysis
  saveAnalysis(content: string, environment: string): Promise<AnalysisResult>;
  getLatestAnalysis(environment: string): Promise<AnalysisResult | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Services
  async getServices(environment?: string): Promise<Service[]> {
    if (environment) {
      return await db
        .select()
        .from(services)
        .where(eq(services.environment, environment));
    }
    return await db.select().from(services);
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, id));
    return service;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  async updateService(
    id: number,
    updateData: Partial<InsertService>,
  ): Promise<Service> {
    const [service] = await db
      .update(services)
      .set(updateData)
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async deleteService(id: number): Promise<void> {
    // Delete edges connected to this service first (logical cascade)
    // In a real app, define ON DELETE CASCADE in schema
    await db.delete(edges).where(eq(edges.sourceId, id));
    await db.delete(edges).where(eq(edges.targetId, id));
    await db.delete(services).where(eq(services.id, id));
  }

  // Edges
  async getEdges(): Promise<Edge[]> {
    return await db.select().from(edges);
  }

  async createEdge(insertEdge: InsertEdge): Promise<Edge> {
    const [edge] = await db.insert(edges).values(insertEdge).returning();
    return edge;
  }

  async deleteEdge(id: number): Promise<void> {
    await db.delete(edges).where(eq(edges.id, id));
  }

  // Graph Data
  async getGraphData(environment: string = "prod"): Promise<GraphData> {
    const servicesList = await this.getServices(environment);
    // Filter edges to only those connecting services in this environment
    // For simplicity, we fetch all edges and filter in memory or let frontend handle
    // Ideally we'd filter edges by source/target service environment
    const edgesList = await this.getEdges();
    const serviceIds = new Set(servicesList.map((s) => s.id));
    const filteredEdges = edgesList.filter(
      (e) => serviceIds.has(e.sourceId) && serviceIds.has(e.targetId),
    );

    return { services: servicesList, edges: filteredEdges };
  }

  // Analysis
  async saveAnalysis(
    content: string,
    environment: string,
  ): Promise<AnalysisResult> {
    const [result] = await db
      .insert(analysisResults)
      .values({ content, environment })
      .returning();
    return result;
  }

  async getLatestAnalysis(
    environment: string,
  ): Promise<AnalysisResult | undefined> {
    const [result] = await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.environment, environment))
      .orderBy(desc(analysisResults.timestamp))
      .limit(1);
    return result;
  }
}

export const storage = new DatabaseStorage();
