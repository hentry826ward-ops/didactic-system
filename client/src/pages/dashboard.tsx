import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Plus, ClipboardCheck, TrendingUp, Trophy, Tag, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';
import type { Test } from '@shared/schema';

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: tests = [], isLoading } = useQuery<Test[]>({
    queryKey: ['/api/users', user?.id, 'tests'],
    enabled: !!user?.id,
  });

  const completedTests = tests.filter((test: Test) => test.status === 'completed');
  const averageScore = completedTests.length > 0 
    ? completedTests.reduce((sum: number, test: Test) => sum + (parseFloat(test.overallScore || '0')), 0) / completedTests.length
    : 0;
  const bestScore = completedTests.length > 0
    ? Math.max(...completedTests.map((test: Test) => parseFloat(test.overallScore || '0')))
    : 0;

  const handleTakeNewTest = () => {
    setLocation('/payment');
  };

  const handleViewCertificate = (testId: string) => {
    setLocation(`/results/${testId}`);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(date));
  };

  const getProficiencyLabel = (level: string | null) => {
    if (!level) return 'N/A';
    const labels: Record<string, string> = {
      'A1': 'Beginner',
      'A2': 'Elementary',
      'B1': 'Intermediate',
      'B2': 'Upper-Intermediate',
      'C1': 'Advanced',
      'C2': 'Proficient',
    };
    return `${labels[level] || level} (${level})`;
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Please sign in to view your dashboard.</p>
            <Button onClick={() => setLocation('/')}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="dashboard">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2" data-testid="text-dashboard-title">
            Dashboard
          </h2>
          <p className="text-muted-foreground">Track your English proficiency progress</p>
        </div>
        <Button 
          onClick={handleTakeNewTest}
          className="font-semibold"
          data-testid="button-take-new-test"
        >
          <Plus className="mr-2" size={20} />
          Take New Test
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card data-testid="stat-card-completed">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Tests Completed</h3>
              <ClipboardCheck className="text-primary" size={24} />
            </div>
            <div className="text-3xl font-bold text-primary" data-testid="text-tests-completed">
              {completedTests.length}
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-card-average">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Average Score</h3>
              <TrendingUp className="text-accent" size={24} />
            </div>
            <div className="text-3xl font-bold text-accent" data-testid="text-average-score">
              {averageScore.toFixed(1)}
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-card-best">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Best Score</h3>
              <Trophy className="text-accent" size={24} />
            </div>
            <div className="text-3xl font-bold text-accent" data-testid="text-best-score">
              {bestScore.toFixed(1)}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Test History */}
      <Card data-testid="test-history">
        <CardHeader>
          <CardTitle>Test History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading test history...</p>
            </div>
          ) : completedTests.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No completed tests yet.</p>
              <Button onClick={handleTakeNewTest} data-testid="button-first-test">
                Take Your First Test
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {completedTests.map((test: Test) => (
                <div key={test.id} className="py-6 hover:bg-muted/30 transition-colors" data-testid={`test-history-item-${test.id}`}>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">English Proficiency Test</h4>
                      <p className="text-sm text-muted-foreground mb-2" data-testid="text-test-date">
                        Completed on {formatDate(test.completedAt)}
                      </p>
                      <div className="flex items-center space-x-4">
                        <span className="text-lg font-bold text-primary" data-testid="text-test-score">
                          Score: {test.overallScore}
                        </span>
                        <span className="bg-accent/10 text-accent px-2 py-1 rounded text-sm" data-testid="text-proficiency-level">
                          {getProficiencyLabel(test.proficiencyLevel)}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4 md:mt-0">
                      <Button 
                        size="sm"
                        onClick={() => handleViewCertificate(test.id)}
                        data-testid="button-view-certificate"
                      >
                        <Tag className="mr-1" size={16} />
                        View Tag
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => console.log('Download report for', test.id)}
                        data-testid="button-download-report"
                      >
                        <Download className="mr-1" size={16} />
                        Download Report
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
