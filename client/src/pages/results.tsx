import { useParams, useLocation } from 'wouter';
import { Trophy, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Certificate } from '@/components/certificate';
import type { Test } from '@shared/schema';

export default function Results() {
  const { testId } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: test, isLoading } = useQuery<Test>({
    queryKey: ['/api/tests', testId],
    enabled: !!testId && testId !== 'sample',
  });

  // Mock data for sample test
  const sampleTest: Test = {
    id: 'sample',
    userId: 'sample-user',
    status: 'completed',
    startedAt: new Date(),
    completedAt: new Date(),
    answers: {},
    scores: {
      reading: 8.0,
      listening: 9.0,
      writing: 8.5,
      speaking: 8.5,
    },
    overallScore: '8.5',
    proficiencyLevel: 'C1',
    certificateId: 'ECP-SAMPLE-123456',
    createdAt: new Date(),
  };

  const testData = testId === 'sample' ? sampleTest : test;

  const getScoreColor = (score: number) => {
    if (score >= 8.5) return 'text-green-600';
    if (score >= 7.0) return 'text-blue-600';
    if (score >= 5.5) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getProficiencyDescription = (level: string) => {
    const descriptions: Record<string, string> = {
      'A1': 'Beginner - Basic understanding of English',
      'A2': 'Elementary - Simple communication in familiar situations',
      'B1': 'Intermediate - Can handle main points in clear situations',
      'B2': 'Upper-Intermediate - Can interact with fluency and spontaneity',
      'C1': 'Advanced - Can use language flexibly and effectively',
      'C2': 'Proficient - Can understand virtually everything with ease',
    };
    return descriptions[level] || level;
  };

  if (testId !== 'sample' && !user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Please sign in to view your results.</p>
            <Button onClick={() => setLocation('/')}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading && testId !== 'sample') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (!testData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Test results not found.</p>
            <Button onClick={() => setLocation('/dashboard')}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const overallScore = parseFloat(testData.overallScore || '0');
  const scorePercentage = (overallScore / 9) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="results-page">
      {/* Results Header */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="text-3xl text-accent" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-2" data-testid="text-congratulations">
          Congratulations!
        </h2>
        <p className="text-xl text-muted-foreground">
          {testId === 'sample' 
            ? 'You have completed the sample English proficiency test' 
            : 'You have successfully completed the English Proficiency Test'
          }
        </p>
      </div>
      
      {/* Overall Score */}
      <Card className="mb-8 text-center" data-testid="overall-score-card">
        <CardContent className="p-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">Overall Score</h3>
          <div className={`text-6xl font-bold mb-2 ${getScoreColor(overallScore)}`} data-testid="text-overall-score">
            {testData.overallScore}
          </div>
          <div className="text-lg text-muted-foreground mb-4" data-testid="text-proficiency-level">
            {getProficiencyDescription(testData.proficiencyLevel || '')}
          </div>
          <div className="w-full bg-muted rounded-full h-3 mb-4">
            <div 
              className="bg-primary h-3 rounded-full transition-all duration-500" 
              style={{ width: `${scorePercentage}%` }}
              data-testid="score-progress-bar"
            />
          </div>
          <p className="text-muted-foreground">
            {overallScore >= 8.5 
              ? 'Excellent performance! You demonstrate advanced English proficiency.' 
              : overallScore >= 7.0
              ? 'Great job! You show strong English language skills.'
              : overallScore >= 5.5
              ? 'Good work! You have solid intermediate English abilities.'
              : 'Keep practicing! Your English skills are developing well.'
            }
          </p>
        </CardContent>
      </Card>
      
      {/* Section Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {Object.entries(testData.scores || {}).map(([section, score]) => {
          const sectionScore = typeof score === 'number' ? score : parseFloat(score.toString());
          const sectionPercentage = (sectionScore / 9) * 100;
          
          const sectionIcons: Record<string, JSX.Element> = {
            reading: <span className="text-xl">📖</span>,
            listening: <span className="text-xl">🎧</span>,
            writing: <span className="text-xl">✍️</span>,
            speaking: <span className="text-xl">🎤</span>,
          };
          
          return (
            <Card key={section} data-testid={`section-score-${section}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    {sectionIcons[section]}
                    <span className="font-semibold ml-3 capitalize">{section}</span>
                  </div>
                  <span className={`text-xl font-bold ${getScoreColor(sectionScore)}`} data-testid={`text-${section}-score`}>
                    {sectionScore.toFixed(1)}
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${sectionPercentage}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Certificate */}
      {testId !== 'sample' && (
        <Card className="mb-8">
          <CardContent className="p-8">
            <Certificate 
              test={testData} 
              userName={user?.user_metadata?.full_name || user?.email || 'Test Taker'} 
            />
          </CardContent>
        </Card>
      )}
      
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {testId === 'sample' ? (
          <>
            <Button 
              onClick={() => setLocation('/payment')}
              size="lg"
              className="font-semibold"
              data-testid="button-take-real-test"
            >
              Take Real Test - $29
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/')}
              size="lg"
              className="font-semibold"
              data-testid="button-back-home"
            >
              Back to Home
            </Button>
          </>
        ) : (
          <>
            <Button 
              onClick={() => setLocation('/dashboard')}
              size="lg"
              className="font-semibold"
              data-testid="button-view-dashboard"
            >
              <TrendingUp className="mr-2" size={20} />
              View Dashboard
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/payment')}
              size="lg"
              className="font-semibold"
              data-testid="button-take-another-test"
            >
              Take Another Test
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
