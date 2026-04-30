import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

let openai: OpenAI | null = null;
try {
  openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY || "dummy",
  });
  // If we used a dummy key, set to null because it's not actually configured
  if (openai.apiKey === "dummy") {
    openai = null;
  } else if (process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
      openai.baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  }
} catch (e) {
  console.log("OpenAI integration disabled: Missing API key");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // Services
  app.get(api.services.list.path, async (req, res) => {
    const environment = req.query.environment as string | undefined;
    const services = await storage.getServices(environment);
    res.json(services);
  });

  app.post(api.services.create.path, async (req, res) => {
    try {
      const input = api.services.create.input.parse(req.body);
      const service = await storage.createService(input);
      res.status(201).json(service);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.patch(api.services.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      // Ensure x and y are treated as numbers if they exist
      const body = { ...req.body };
      if (typeof body.x === 'string') body.x = parseFloat(body.x);
      if (typeof body.y === 'string') body.y = parseFloat(body.y);
      
      const input = api.services.update.input.parse(body);
      const service = await storage.updateService(id, input);
      res.json(service);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.services.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteService(id);
    res.status(204).send();
  });

  // Edges
  app.get(api.edges.list.path, async (req, res) => {
    const edges = await storage.getEdges();
    res.json(edges);
  });

  app.post(api.edges.create.path, async (req, res) => {
    try {
      const input = api.edges.create.input.parse(req.body);
      const edge = await storage.createEdge(input);
      res.status(201).json(edge);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.edges.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteEdge(id);
    res.status(204).send();
  });

  // Analysis
  app.post(api.analysis.run.path, async (req, res) => {
    try {
      const { environment } = req.body;
      const graphData = await storage.getGraphData(environment);

      // Construct prompt for AI
      const systemPrompt = `You are an expert software architect analyzing a system architecture graph.
      You will be provided with a list of services and their connections (edges).
      Your goal is to identify bottlenecks, single points of failure, tight coupling, and provide optimization suggestions.
      Format your response in Markdown. Use headers, bullet points, and bold text for readability.
      Focus on:
      1. Reliability risks
      2. Performance bottlenecks (latency, RPS)
      3. Cost optimization
      4. Security implications`;

      const userPrompt = `Analyze the following architecture for environment '${environment}':
      Services: ${JSON.stringify(graphData.services, null, 2)}
      Edges: ${JSON.stringify(graphData.edges, null, 2)}`;

      if (!openai) {
        return res.status(503).json({ message: "OpenAI API key is not configured. AI analysis is disabled." });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });

      const analysisContent =
        response.choices[0].message.content || "No analysis generated.";
      const savedAnalysis = await storage.saveAnalysis(
        analysisContent,
        environment,
      );

      res.json(savedAnalysis);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ message: "Failed to run analysis" });
    }
  });

  app.get(api.analysis.latest.path, async (req, res) => {
    const environment = (req.query.environment as string) || "prod";
    const analysis = await storage.getLatestAnalysis(environment);
    res.json(analysis || null);
  });

  // Deploy / Generate
  app.get(api.deploy.compose.path, async (req, res) => {
    try {
      const environment = (req.query.environment as string) || "prod";
      const graphData = await storage.getGraphData(environment);
      
      const composeDef: any = {
        version: "3.8",
        services: {},
      };

      for (const service of graphData.services) {
        // Sanitize name for docker-compose service key (lowercase, dashes only)
        const serviceKey = service.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
        
        const serviceDef: any = {};
        
        // Image
        if (service.metadata?.dockerImage) {
          serviceDef.image = service.metadata.dockerImage;
        } else {
          // Fallback dummy image if none provided
          serviceDef.image = "alpine:latest";
          serviceDef.command = "tail -f /dev/null"; // keep alive
        }

        // Ports
        if (service.metadata?.ports && service.metadata.ports.length > 0) {
          serviceDef.ports = service.metadata.ports;
        }

        // Environment Variables
        if (service.metadata?.envVars && Object.keys(service.metadata.envVars).length > 0) {
          serviceDef.environment = service.metadata.envVars;
        }

        composeDef.services[serviceKey] = serviceDef;
      }

      // We dynamically import yaml to avoid loading it globally if not needed
      const YAML = await import('yaml');
      const yamlString = YAML.stringify(composeDef);
      
      res.setHeader('Content-Type', 'text/yaml');
      res.setHeader('Content-Disposition', 'attachment; filename=docker-compose.yml');
      res.send(yamlString);
    } catch (error) {
      console.error("Compose Generation Error:", error);
      res.status(500).json({ message: "Failed to generate docker-compose.yml" });
    }
  });

  // Initialize seed data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingServices = await storage.getServices();
  if (existingServices.length === 0) {
    console.log("Seeding database...");

    // Create Services
    const apiGateway = await storage.createService({
      name: "API Gateway",
      type: "API",
      status: "online",
      x: 250,
      y: 50,
      environment: "prod",
      metadata: { rps: 1200, latency: 45, region: "us-east-1" },
    });

    const authService = await storage.createService({
      name: "Auth Service",
      type: "Service",
      status: "online",
      x: 100,
      y: 200,
      environment: "prod",
      metadata: { rps: 300, latency: 20, version: "v2.1" },
    });

    const paymentService = await storage.createService({
      name: "Payment Service",
      type: "Service",
      status: "degraded",
      x: 400,
      y: 200,
      environment: "prod",
      metadata: { rps: 150, latency: 450, errorRate: 2.5 },
    });

    const mainDb = await storage.createService({
      name: "Main DB",
      type: "DB",
      status: "online",
      x: 250,
      y: 400,
      environment: "prod",
      metadata: { cost: 450, size: "500GB" },
    });

    const cache = await storage.createService({
      name: "Redis Cache",
      type: "Cache",
      status: "online",
      x: 50,
      y: 400,
      environment: "prod",
      metadata: { hitRate: 94 },
    });

    const stripe = await storage.createService({
      name: "Stripe API",
      type: "External",
      status: "online",
      x: 550,
      y: 350,
      environment: "prod",
      metadata: {},
    });

    // Create Edges
    await storage.createEdge({
      sourceId: apiGateway.id,
      targetId: authService.id,
      type: "default",
      metadata: { traffic: 300 },
    });

    await storage.createEdge({
      sourceId: apiGateway.id,
      targetId: paymentService.id,
      type: "default",
      metadata: { traffic: 150 },
    });

    await storage.createEdge({
      sourceId: authService.id,
      targetId: mainDb.id,
      type: "default",
      metadata: { latency: 15 },
    });

    await storage.createEdge({
      sourceId: authService.id,
      targetId: cache.id,
      type: "default",
      metadata: { latency: 5 },
    });

    await storage.createEdge({
      sourceId: paymentService.id,
      targetId: stripe.id,
      type: "async",
      metadata: { latency: 300 },
    });

    await storage.createEdge({
      sourceId: paymentService.id,
      targetId: mainDb.id,
      type: "default",
      metadata: { latency: 25 },
    });

    console.log("Database seeded!");
  }
}
