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
      {
        id: randomUUID(),
        section: "reading",
        questionNumber: 2,
        questionType: "multiple_choice",
        content: {
          passage: "The internet has revolutionized the way we communicate, learn, and conduct business. Social media platforms have connected billions of people worldwide, enabling instant communication across vast distances. However, this connectivity has also raised concerns about privacy, data security, and the spread of misinformation.",
          question: "What concern about the internet is mentioned in the passage?",
          options: [
            "High costs of internet access",
            "Slow connection speeds",
            "Privacy and data security issues",
            "Limited global coverage"
          ]
        },
        correctAnswer: "Privacy and data security issues",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "reading",
        questionNumber: 3,
        questionType: "multiple_choice",
        content: {
          passage: "Artificial intelligence is transforming numerous industries, from healthcare to transportation. Machine learning algorithms can now diagnose diseases, predict market trends, and even create artistic works. While AI offers tremendous potential benefits, experts warn about the need for ethical guidelines and proper regulation to ensure responsible development.",
          question: "What do experts emphasize about AI development?",
          options: [
            "The need for faster processing speeds",
            "The importance of ethical guidelines and regulation",
            "The requirement for more funding",
            "The necessity of international cooperation"
          ]
        },
        correctAnswer: "The importance of ethical guidelines and regulation",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "reading",
        questionNumber: 4,
        questionType: "multiple_choice",
        content: {
          passage: "Renewable energy sources such as solar, wind, and hydroelectric power are becoming increasingly cost-effective alternatives to fossil fuels. Many countries are investing heavily in green technology to reduce their carbon footprint and achieve energy independence. The transition to renewable energy is seen as crucial for sustainable development.",
          question: "Why are countries investing in renewable energy?",
          options: [
            "To reduce costs only",
            "To reduce carbon footprint and achieve energy independence",
            "To create more jobs",
            "To compete with other nations"
          ]
        },
        correctAnswer: "To reduce carbon footprint and achieve energy independence",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "reading",
        questionNumber: 5,
        questionType: "multiple_choice",
        content: {
          passage: "Remote work has become increasingly popular, especially after the global pandemic. Many employees appreciate the flexibility and improved work-life balance it offers. However, organizations face challenges in maintaining team cohesion and ensuring effective communication among remote workers.",
          question: "What challenge do organizations face with remote work?",
          options: [
            "Higher operational costs",
            "Maintaining team cohesion and effective communication",
            "Increased employee turnover",
            "Technical equipment failures"
          ]
        },
        correctAnswer: "Maintaining team cohesion and effective communication",
        points: 1,
      }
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
      {
        id: randomUUID(),
        section: "listening",
        questionNumber: 2,
        questionType: "multiple_choice",
        content: {
          audioUrl: "/audio/sample2.mp3",
          question: "According to the speaker, what is the most important skill for success?",
          options: [
            "Technical expertise",
            "Communication skills",
            "Financial knowledge",
            "Creative thinking"
          ]
        },
        correctAnswer: "Communication skills",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "listening",
        questionNumber: 3,
        questionType: "multiple_choice",
        content: {
          audioUrl: "/audio/sample3.mp3",
          question: "What time does the meeting start?",
          options: [
            "9:00 AM",
            "10:00 AM",
            "11:00 AM",
            "2:00 PM"
          ]
        },
        correctAnswer: "10:00 AM",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "listening",
        questionNumber: 4,
        questionType: "multiple_choice",
        content: {
          audioUrl: "/audio/sample4.mp3",
          question: "What is the speaker's recommendation for healthy living?",
          options: [
            "Exercise daily and eat balanced meals",
            "Take vitamin supplements",
            "Sleep at least 10 hours per day",
            "Avoid all stress"
          ]
        },
        correctAnswer: "Exercise daily and eat balanced meals",
        points: 1,
      },
      {
        id: randomUUID(),
        section: "listening",
        questionNumber: 5,
        questionType: "multiple_choice",
        content: {
          audioUrl: "/audio/sample5.mp3",
          question: "Why was the project delayed?",
          options: [
            "Lack of funding",
            "Technical difficulties",
            "Staff shortage",
            "Weather conditions"
          ]
        },
        correctAnswer: "Technical difficulties",
        points: 1,
      }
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
      {
        id: randomUUID(),
        section: "writing",
        questionNumber: 2,
        questionType: "essay",
        content: {
          prompt: "Some people believe that social media has more negative effects than positive ones on society. Do you agree or disagree? Write a 200-250 word response with examples.",
          timeLimit: 15,
          minWords: 200,
          maxWords: 250
        },
        correctAnswer: null,
        points: 8,
      },
      {
        id: randomUUID(),
        section: "writing",
        questionNumber: 3,
        questionType: "essay",
        content: {
          prompt: "Write a formal email to your manager requesting time off for a family emergency. Your response should be 100-150 words.",
          timeLimit: 10,
          minWords: 100,
          maxWords: 150
        },
        correctAnswer: null,
        points: 7,
      }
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
      {
        id: randomUUID(),
        section: "speaking",
        questionNumber: 2,
        questionType: "audio_response",
        content: {
          prompt: "Some people prefer to work alone, while others prefer to work in teams. Which do you prefer and why? Speak for 90 seconds.",
          timeLimit: 90,
          preparationTime: 30
        },
        correctAnswer: null,
        points: 5,
      },
      {
        id: randomUUID(),
        section: "speaking",
        questionNumber: 3,
        questionType: "audio_response",
        content: {
          prompt: "Describe a challenging situation you faced and how you overcame it. Include specific details and the outcome.",
          timeLimit: 120,
          preparationTime: 45
        },
        correctAnswer: null,
        points: 6,
      },
      {
        id: randomUUID(),
        section: "speaking",
        questionNumber: 4,
        questionType: "audio_response",
        content: {
          prompt: "What do you think will be the most important technological advancement in the next 10 years? Explain your reasoning.",
          timeLimit: 90,
          preparationTime: 30
        },
        correctAnswer: null,
        points: 4,
      }
    ];

    // Add all questions to storage
    [...readingQuestions, ...listeningQuestions, ...writingQuestions, ...speakingQuestions].forEach(q => {
      this.questions.set(q.id, q);
    });
  }
}

export const storage = new MemStorage();
