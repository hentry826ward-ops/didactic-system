import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertTestSchema, insertPaymentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Test routes
  app.post("/api/tests", async (req, res) => {
    try {
      const testData = insertTestSchema.parse(req.body);
      const test = await storage.createTest(testData);
      res.json(test);
    } catch (error) {
      res.status(400).json({ error: "Invalid test data" });
    }
  });

  app.get("/api/tests/:id", async (req, res) => {
    try {
      const test = await storage.getTest(req.params.id);
      if (!test) {
        return res.status(404).json({ error: "Test not found" });
      }
      res.json(test);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.put("/api/tests/:id", async (req, res) => {
    try {
      const updates = req.body;
      const test = await storage.updateTest(req.params.id, updates);
      if (!test) {
        return res.status(404).json({ error: "Test not found" });
      }
      res.json(test);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/users/:userId/tests", async (req, res) => {
    try {
      const tests = await storage.getUserTests(req.params.userId);
      res.json(tests);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Payment routes
  app.post("/api/payments", async (req, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      res.status(400).json({ error: "Invalid payment data" });
    }
  });

  app.post("/api/payments/verify", async (req, res) => {
    try {
      const { reference } = req.body;
      if (!reference) {
        return res.status(400).json({ error: "Payment reference required" });
      }

      // Verify payment with Paystack
      const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;
      if (!paystackSecretKey) {
        return res.status(500).json({ error: "Paystack configuration missing" });
      }

      const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      });

      const verificationResult = await response.json();
      
      if (verificationResult.status && verificationResult.data.status === "success") {
        // Update payment status
        const payment = await storage.getPaymentByReference(reference);
        if (payment) {
          await storage.updatePayment(payment.id, { status: "success" });
        }
        res.json({ success: true, data: verificationResult.data });
      } else {
        res.status(400).json({ error: "Payment verification failed" });
      }
    } catch (error) {
      res.status(500).json({ error: "Payment verification error" });
    }
  });

  // Test questions routes
  app.get("/api/questions", async (req, res) => {
    try {
      const questions = await storage.getTestQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/questions/:section", async (req, res) => {
    try {
      const questions = await storage.getQuestionsBySection(req.params.section);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Score calculation route
  app.post("/api/tests/:id/score", async (req, res) => {
    try {
      const { answers } = req.body;
      const test = await storage.getTest(req.params.id);
      
      if (!test) {
        return res.status(404).json({ error: "Test not found" });
      }

      const questions = await storage.getTestQuestions();
      let totalScore = 0;
      let maxScore = 0;
      const sectionScores: Record<string, number> = {};

      // Calculate scores by section
      questions.forEach(question => {
        maxScore += question.points;
        const userAnswer = answers[question.id];
        
        if (!sectionScores[question.section]) {
          sectionScores[question.section] = 0;
        }
        
        // Score multiple choice questions (reading/listening)
        if (question.correctAnswer && userAnswer === question.correctAnswer) {
          totalScore += question.points;
          sectionScores[question.section] += question.points;
        }
        // Score essay and audio response questions (writing/speaking)
        else if (!question.correctAnswer && userAnswer && userAnswer.length > 10) {
          // Give partial points for essays and audio responses if they provided an answer
          const partialPoints = Math.floor(question.points * 0.7); // 70% for providing a reasonable response
          totalScore += partialPoints;
          sectionScores[question.section] += partialPoints;
        }
      });

      // Convert to 9-point scale (like IELTS)
      const overallScore = Math.round((totalScore / maxScore) * 9 * 10) / 10;
      
      // Determine proficiency level
      let proficiencyLevel = "A1";
      if (overallScore >= 8.5) proficiencyLevel = "C2";
      else if (overallScore >= 7.5) proficiencyLevel = "C1";
      else if (overallScore >= 6.5) proficiencyLevel = "B2";
      else if (overallScore >= 5.5) proficiencyLevel = "B1";
      else if (overallScore >= 4.5) proficiencyLevel = "A2";

      // Update test with results
      const updatedTest = await storage.updateTest(req.params.id, {
        answers,
        scores: sectionScores,
        overallScore: overallScore.toString(),
        proficiencyLevel,
        status: "completed",
        completedAt: new Date(),
      });

      res.json(updatedTest);
    } catch (error) {
      res.status(500).json({ error: "Score calculation error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
