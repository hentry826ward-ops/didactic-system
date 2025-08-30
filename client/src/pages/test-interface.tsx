import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { Clock, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { TestQuestion, Test } from '@shared/schema';
import type { TestSession } from '@/types/test';

export default function TestInterface() {
  const { testId } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  // Test state
  const [currentSection, setCurrentSection] = useState<'reading' | 'listening' | 'writing' | 'speaking'>('reading');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [testStarted, setTestStarted] = useState(false);

  // Load test questions
  const { data: questions = [], isLoading } = useQuery<TestQuestion[]>({
    queryKey: ['/api/questions'],
  });

  // Load test details
  const { data: test } = useQuery<Test>({
    queryKey: ['/api/tests', testId],
    enabled: !!testId && testId !== 'sample',
  });

  const currentQuestions = questions.filter((q: TestQuestion) => q.section === currentSection);
  const currentQuestion = currentQuestions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const answeredQuestions = Object.keys(answers).length;
  const progressPercentage = (answeredQuestions / totalQuestions) * 100;

  // Timer effect
  useEffect(() => {
    if (!testStarted || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testStarted, timeRemaining]);

  // Start test
  useEffect(() => {
    if (test && !testStarted) {
      setTestStarted(true);
      // Update test status to in_progress
      if (testId && testId !== 'sample') {
        apiRequest('PUT', `/api/tests/${testId}`, {
          status: 'in_progress',
          startedAt: new Date(),
        });
      }
    }
  }, [test, testStarted, testId]);

  const submitTestMutation = useMutation({
    mutationFn: async (testAnswers: Record<string, string>) => {
      if (testId === 'sample') {
        // For sample test, just navigate to results
        setLocation('/results/sample');
        return;
      }
      
      const response = await apiRequest('POST', `/api/tests/${testId}/score`, {
        answers: testAnswers,
      });
      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['/api/tests'] });
      toast({
        title: "Test Submitted!",
        description: "Your test has been scored successfully.",
      });
      setLocation(`/results/${testId}`);
    },
    onError: () => {
      toast({
        title: "Submission Error",
        description: "Failed to submit test. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnswerChange = (value: string) => {
    if (currentQuestion) {
      setAnswers(prev => ({
        ...prev,
        [currentQuestion.id]: value,
      }));
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Move to next section
      const sections: ('reading' | 'listening' | 'writing' | 'speaking')[] = ['reading', 'listening', 'writing', 'speaking'];
      const currentIndex = sections.indexOf(currentSection);
      if (currentIndex < sections.length - 1) {
        setCurrentSection(sections[currentIndex + 1]);
        setCurrentQuestionIndex(0);
      }
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else {
      // Move to previous section
      const sections: ('reading' | 'listening' | 'writing' | 'speaking')[] = ['reading', 'listening', 'writing', 'speaking'];
      const currentIndex = sections.indexOf(currentSection);
      if (currentIndex > 0) {
        setCurrentSection(sections[currentIndex - 1]);
        const prevSectionQuestions = questions.filter((q: TestQuestion) => q.section === sections[currentIndex - 1]);
        setCurrentQuestionIndex(prevSectionQuestions.length - 1);
      }
    }
  };

  const handleSubmitTest = () => {
    submitTestMutation.mutate(answers);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!user && testId !== 'sample') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Please sign in to take the test.</p>
            <Button onClick={() => setLocation('/')}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading test...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="test-interface">
      {/* Test Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-semibold text-foreground" data-testid="text-test-title">
                English Proficiency Test
              </h2>
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium" data-testid="text-current-section">
                {currentSection.charAt(0).toUpperCase() + currentSection.slice(1)} Section
              </span>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Time Remaining</div>
                <div className="text-xl font-bold text-destructive" data-testid="text-time-remaining">
                  <Clock className="inline mr-1" size={20} />
                  {formatTime(timeRemaining)}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Progress</div>
                <div className="text-lg font-semibold" data-testid="text-progress">
                  Question {currentQuestionIndex + 1} of {currentQuestions.length}
                </div>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <Progress value={progressPercentage} className="h-2" data-testid="progress-bar" />
          </div>
        </div>
      </div>
      
      {/* Test Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card data-testid="question-card">
              <CardContent className="p-8">
                {currentQuestion ? (
                  <>
                    {/* Reading Passage */}
                    {(currentQuestion.content as any).passage && (
                      <div className="mb-8">
                        <h3 className="text-lg font-semibold text-foreground mb-4">Reading Passage</h3>
                        <div className="prose max-w-none text-muted-foreground leading-relaxed" data-testid="text-passage">
                          <p>{(currentQuestion.content as any).passage}</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Question */}
                    <div className={(currentQuestion.content as any).passage ? "border-t border-border pt-8" : ""}>
                      <h4 className="text-lg font-semibold text-foreground mb-4" data-testid="text-question-number">
                        Question {currentQuestionIndex + 1}
                      </h4>
                      <p className="text-foreground mb-6" data-testid="text-question">
                        {(currentQuestion.content as any).question || (currentQuestion.content as any).prompt}
                      </p>
                      
                      {/* Multiple Choice Options */}
                      {currentQuestion.questionType === 'multiple_choice' && (currentQuestion.content as any).options && (
                        <RadioGroup 
                          value={answers[currentQuestion.id] || ''}
                          onValueChange={handleAnswerChange}
                          data-testid="radio-group-options"
                        >
                          <div className="space-y-3">
                            {(currentQuestion.content as any).options.map((option: string, index: number) => (
                              <div key={index} className="flex items-start space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                                <RadioGroupItem value={option} id={`option-${index}`} className="mt-1" />
                                <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1" data-testid={`option-${index}`}>
                                  {option}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </RadioGroup>
                      )}

                      {/* Essay Questions */}
                      {currentQuestion.questionType === 'essay' && (
                        <div className="space-y-4">
                          <div className="bg-muted/30 p-4 rounded-lg">
                            <div className="flex justify-between text-sm text-muted-foreground mb-2">
                              <span>Word limit: {(currentQuestion.content as any).minWords}-{(currentQuestion.content as any).maxWords} words</span>
                              <span>Time limit: {(currentQuestion.content as any).timeLimit} minutes</span>
                            </div>
                          </div>
                          <Textarea
                            placeholder="Type your essay here..."
                            value={answers[currentQuestion.id] || ''}
                            onChange={(e) => handleAnswerChange(e.target.value)}
                            className="min-h-[300px] resize-none"
                            data-testid="essay-textarea"
                          />
                          <div className="text-sm text-muted-foreground">
                            Words: {(answers[currentQuestion.id] || '').split(/\s+/).filter(word => word.length > 0).length}
                          </div>
                        </div>
                      )}

                      {/* Audio Response Questions */}
                      {currentQuestion.questionType === 'audio_response' && (
                        <div className="space-y-4">
                          <div className="bg-muted/30 p-4 rounded-lg">
                            <div className="flex justify-between text-sm text-muted-foreground mb-2">
                              <span>Preparation time: {(currentQuestion.content as any).preparationTime} seconds</span>
                              <span>Response time: {(currentQuestion.content as any).timeLimit} seconds</span>
                            </div>
                          </div>
                          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg">
                            <p className="text-sm text-yellow-800 dark:text-yellow-200">
                              🎤 Audio recording feature will be available in the full version. For now, you can type your response below.
                            </p>
                          </div>
                          <Textarea
                            placeholder="Type your spoken response here (this would normally be recorded)..."
                            value={answers[currentQuestion.id] || ''}
                            onChange={(e) => handleAnswerChange(e.target.value)}
                            className="min-h-[200px] resize-none"
                            data-testid="audio-response-textarea"
                          />
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No questions available for this section.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24" data-testid="sidebar">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Section Navigation</h4>
                
                {/* Section Progress */}
                <div className="space-y-3 mb-6">
                  {['reading', 'listening', 'writing', 'speaking'].map((section) => {
                    const sectionQuestions = questions.filter((q: TestQuestion) => q.section === section);
                    const sectionAnswered = sectionQuestions.filter((q: TestQuestion) => answers[q.id]).length;
                    const isCurrentSection = section === currentSection;
                    
                    return (
                      <div 
                        key={section}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          isCurrentSection ? 'bg-primary/10' : 'bg-muted'
                        }`}
                        data-testid={`section-progress-${section}`}
                      >
                        <span className={isCurrentSection ? 'text-primary font-medium' : 'text-muted-foreground'}>
                          {section.charAt(0).toUpperCase() + section.slice(1)}
                        </span>
                        <span className={`text-sm ${isCurrentSection ? 'text-primary' : 'text-muted-foreground'}`}>
                          {sectionAnswered}/{sectionQuestions.length}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                {/* Navigation Buttons */}
                <div className="space-y-3">
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={handlePreviousQuestion}
                    disabled={currentSection === 'reading' && currentQuestionIndex === 0}
                    data-testid="button-previous"
                  >
                    <ArrowLeft className="mr-2" size={16} />
                    Previous
                  </Button>
                  <Button 
                    className="w-full"
                    onClick={handleNextQuestion}
                    disabled={currentSection === 'speaking' && currentQuestionIndex === currentQuestions.length - 1}
                    data-testid="button-next"
                  >
                    Next
                    <ArrowRight className="ml-2" size={16} />
                  </Button>
                </div>
                
                <div className="mt-6 pt-6 border-t border-border">
                  <Button 
                    onClick={handleSubmitTest}
                    className="w-full bg-accent text-accent-foreground font-semibold hover:bg-accent/90"
                    disabled={submitTestMutation.isPending}
                    data-testid="button-submit-test"
                  >
                    <CheckCircle className="mr-2" size={20} />
                    {submitTestMutation.isPending ? 'Submitting...' : 'Submit Test'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Make sure to review all answers
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
