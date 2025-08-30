import { useState } from 'react';
import { useLocation } from 'wouter';
import { Clock, Tag, Globe, BookOpen, Headphones, Pen, Mic, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AuthModal } from '@/components/auth-modal';
import { useAuth } from '@/hooks/use-auth';

export default function Landing() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const handleStartTest = () => {
    if (user) {
      setLocation('/payment');
    } else {
      setAuthMode('signup');
      setIsAuthModalOpen(true);
    }
  };

  const handleViewSample = () => {
    setLocation('/test/sample');
  };

  return (
    <>
      <div className="min-h-screen bg-background" data-testid="landing-page">
        {/* Hero Section */}
        <section className="py-20 lg:py-32" data-testid="section-hero">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6" data-testid="text-hero-title">
                Certify Your English
                <span className="text-primary block">Proficiency Today</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto" data-testid="text-hero-description">
                Take our comprehensive 1-hour English proficiency test and receive an internationally recognized certificate. Perfect for academic, professional, and immigration purposes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Button 
                  onClick={handleStartTest}
                  size="lg"
                  className="text-lg font-semibold px-8 py-4 shadow-lg hover:shadow-xl"
                  data-testid="button-start-test"
                >
                  Start Test - $29
                  <ArrowRight className="ml-2" size={20} />
                </Button>
                <Button 
                  variant="outline"
                  size="lg"
                  onClick={handleViewSample}
                  className="text-lg font-medium px-8 py-4"
                  data-testid="button-view-sample"
                >
                  View Sample Test
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                <div className="text-center" data-testid="feature-card-time">
                  <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="text-2xl text-accent" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">1 Hour Test</h3>
                  <p className="text-muted-foreground">Complete assessment in just 60 minutes</p>
                </div>
                <div className="text-center" data-testid="feature-card-certificate">
                  <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Tag className="text-2xl text-accent" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Instant Tag</h3>
                  <p className="text-muted-foreground">Download your certificate immediately</p>
                </div>
                <div className="text-center" data-testid="feature-card-recognition">
                  <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="text-2xl text-accent" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Global Recognition</h3>
                  <p className="text-muted-foreground">Accepted worldwide for official purposes</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Test Preview Section */}
        <section id="features" className="py-20 bg-muted/30" data-testid="section-features">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-features-title">
                Comprehensive English Assessment
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-features-description">
                Our test evaluates all four language skills with modern, interactive questions designed by language experts.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="shadow-sm" data-testid="test-section-reading">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <BookOpen className="text-2xl text-primary mr-3" size={24} />
                    <h3 className="text-lg font-semibold">Reading</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">Comprehension passages with multiple choice and true/false questions.</p>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Duration:</span> 15 minutes
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-sm" data-testid="test-section-listening">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Headphones className="text-2xl text-primary mr-3" size={24} />
                    <h3 className="text-lg font-semibold">Listening</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">Audio clips with comprehension questions and note-taking exercises.</p>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Duration:</span> 15 minutes
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-sm" data-testid="test-section-writing">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Pen className="text-2xl text-primary mr-3" size={24} />
                    <h3 className="text-lg font-semibold">Writing</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">Essay writing and formal letter composition tasks.</p>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Duration:</span> 20 minutes
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-sm" data-testid="test-section-speaking">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <Mic className="text-2xl text-primary mr-3" size={24} />
                    <h3 className="text-lg font-semibold">Speaking</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">Recorded responses to prompts and conversation scenarios.</p>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Duration:</span> 10 minutes
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20" data-testid="section-pricing">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-pricing-title">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-muted-foreground mb-12" data-testid="text-pricing-description">
              One test, one price, lifetime certificate access.
            </p>
            
            <Card className="max-w-md mx-auto shadow-lg" data-testid="pricing-card">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold text-foreground mb-2">English Proficiency Test</h3>
                <div className="text-5xl font-bold text-primary mb-4" data-testid="text-price">$29</div>
                <p className="text-muted-foreground mb-8">Complete assessment with instant results</p>
                
                <ul className="text-left space-y-3 mb-8">
                  <li className="flex items-center">
                    <Check className="text-accent mr-3" size={20} />
                    <span>4 comprehensive test sections</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="text-accent mr-3" size={20} />
                    <span>Instant automated scoring</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="text-accent mr-3" size={20} />
                    <span>Downloadable PDF certificate</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="text-accent mr-3" size={20} />
                    <span>Detailed performance report</span>
                  </li>
                  <li className="flex items-center">
                    <Check className="text-accent mr-3" size={20} />
                    <span>Lifetime certificate access</span>
                  </li>
                </ul>
                
                <Button 
                  onClick={handleStartTest}
                  className="w-full text-lg font-semibold py-4"
                  data-testid="button-take-test"
                >
                  Take Test Now
                </Button>
                
                <p className="text-sm text-muted-foreground mt-4">
                  🛡️ Secure payment via Paystack
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-card border-t border-border py-12" data-testid="footer">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-2">
                <div className="text-2xl font-bold text-primary mb-4">
                  🎓 EnglishCert Pro
                </div>
                <p className="text-muted-foreground mb-4 max-w-md">
                  Professional English proficiency testing with instant certification. Trusted by thousands of test-takers worldwide.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-4">Platform</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li><a href="#" className="hover:text-foreground transition-colors">Take Test</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Sample Questions</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Certificates</a></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-4">Support</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Contact Us</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
              <p>&copy; 2024 EnglishCert Pro. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onToggleMode={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
      />
    </>
  );
}
