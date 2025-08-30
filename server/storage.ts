import { type User, type InsertUser, type Test, type InsertTest, type Payment, type InsertPayment, type TestQuestion } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Test operations
  getTest(id: string): Promise<Test | undefined>;
  getUserTests(userId: string): Promise<Test[]>;
  createTest(test: InsertTest): Promise<Test>;
  updateTest(id: string, updates: Partial<Test>): Promise<Test | undefined>;
  
  // Payment operations
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByReference(reference: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined>;
  
  // Test questions
  getTestQuestions(): Promise<TestQuestion[]>;
  getQuestionsBySection(section: string): Promise<TestQuestion[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tests: Map<string, Test>;
  private payments: Map<string, Payment>;
  private questions: Map<string, TestQuestion>;

  constructor() {
    this.users = new Map();
    this.tests = new Map();
    this.payments = new Map();
    this.questions = new Map();
    this.seedQuestions();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async getTest(id: string): Promise<Test | undefined> {
    return this.tests.get(id);
  }

  async getUserTests(userId: string): Promise<Test[]> {
    return Array.from(this.tests.values()).filter(test => test.userId === userId);
  }

  async createTest(insertTest: InsertTest): Promise<Test> {
    const id = randomUUID();
    const test: Test = {
      ...insertTest,
      id,
      status: "pending",
      startedAt: null,
      completedAt: null,
      answers: null,
      scores: null,
      overallScore: null,
      proficiencyLevel: null,
      certificateId: `ECP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      createdAt: new Date(),
    };
    this.tests.set(id, test);
    return test;
  }

  async updateTest(id: string, updates: Partial<Test>): Promise<Test | undefined> {
    const test = this.tests.get(id);
    if (!test) return undefined;
    
    const updatedTest = { ...test, ...updates };
    this.tests.set(id, updatedTest);
    return updatedTest;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async getPaymentByReference(reference: string): Promise<Payment | undefined> {
    return Array.from(this.payments.values()).find(payment => payment.paystackReference === reference);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      testId: insertPayment.testId || null,
      status: insertPayment.status || "pending",
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;
    
    const updatedPayment = { ...payment, ...updates };
    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  async getTestQuestions(): Promise<TestQuestion[]> {
    return Array.from(this.questions.values());
  }

  async getQuestionsBySection(section: string): Promise<TestQuestion[]> {
    return Array.from(this.questions.values()).filter(q => q.section === section);
  }

  private seedQuestions() {
    // Reading questions
    const readingQuestions: TestQuestion[] = [
      {
        id: randomUUID(),
        section: "reading",
        questionNumber: 1,
        questionType: "multiple_choice",
        content: {
          passage: "Climate change represents one of the most significant challenges facing humanity in the 21st century. Rising global temperatures, caused primarily by increased greenhouse gas emissions from human activities, have led to widespread environmental changes including melting ice caps, rising sea levels, and more frequent extreme weather events.",
          question: "According to the passage, what is the primary cause of climate change?",
          options: [
            "Natural climate variations over time",
            "Increased greenhouse gas emissions from human activities",
            "Solar radiation changes",
            "Ocean current modifications"
          ]
        },
        correctAnswer: "Increased greenhouse gas emissions from human activities",
        points: 1,
      },
    ];

    // Listening questions
    const listeningQuestions: TestQuestion[] = [
      {
        id: randomUUID(),
        section: "listening",
        questionNumber: 1,
        questionType: "multiple_choice",
        content: {
          audioUrl: "/audio/sample1.mp3",
          question: "What is the main topic of the conversation?",
          options: [
            "Planning a vacation",
            "Discussing work schedules",
            "Ordering food at a restaurant",
            "Talking about the weather"
          ]
        },
        correctAnswer: "Planning a vacation",
        points: 1,
      },
    ];

    // Writing questions
    const writingQuestions: TestQuestion[] = [
      {
        id: randomUUID(),
        section: "writing",
        questionNumber: 1,
        questionType: "essay",
        content: {
          prompt: "Write an essay of 250-300 words discussing the advantages and disadvantages of remote work. Include specific examples to support your arguments.",
          timeLimit: 20,
          minWords: 250,
          maxWords: 300
        },
        correctAnswer: null,
        points: 10,
      },
    ];

    // Speaking questions
    const speakingQuestions: TestQuestion[] = [
      {
        id: randomUUID(),
        section: "speaking",
        questionNumber: 1,
        questionType: "audio_response",
        content: {
          prompt: "Describe your favorite hobby and explain why you enjoy it. You have 2 minutes to respond.",
          timeLimit: 120,
          preparationTime: 30
        },
        correctAnswer: null,
        points: 5,
      },
    ];

    // Add all questions to storage
    [...readingQuestions, ...listeningQuestions, ...writingQuestions, ...speakingQuestions].forEach(q => {
      this.questions.set(q.id, q);
    });
  }
}

export const storage = new MemStorage();
