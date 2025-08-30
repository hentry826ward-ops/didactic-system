import { Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Test } from '@shared/schema';

interface CertificateProps {
  test: Test;
  userName: string;
}

export function Certificate({ test, userName }: CertificateProps) {
  const handleDownloadCertificate = () => {
    // TODO: Implement PDF generation and download
    console.log('Download certificate for test:', test.id);
  };

  const handleShareCertificate = () => {
    // TODO: Implement certificate sharing
    console.log('Share certificate for test:', test.id);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(date));
  };

  return (
    <div className="space-y-6" data-testid="certificate">
      <h3 className="text-xl font-semibold text-foreground text-center" data-testid="text-certificate-title">
        Your Certificate
      </h3>
      
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 bg-gradient-to-br from-primary/5 to-accent/5">
          <div className="text-center space-y-6">
            <h4 className="text-2xl font-bold text-primary" data-testid="text-certificate-heading">
              Certificate of English Proficiency
            </h4>
            <p className="text-muted-foreground">This certifies that</p>
            
            <div className="text-3xl font-bold text-foreground" data-testid="text-certificate-name">
              {userName}
            </div>
            <p className="text-muted-foreground">has successfully completed the English Proficiency Assessment</p>
            
            <div className="flex justify-center items-center space-x-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-overall-score">
                  {test.overallScore || 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Overall Score</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-accent" data-testid="text-proficiency-level">
                  {test.proficiencyLevel || 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Proficiency Level</div>
              </div>
            </div>
            
            <div className="flex justify-between items-center pt-6 border-t border-border text-sm text-muted-foreground">
              <div data-testid="text-test-date">
                Date: {formatDate(test.completedAt)}
              </div>
              <div data-testid="text-certificate-id">
                Certificate ID: {test.certificateId}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button 
          onClick={handleDownloadCertificate}
          className="font-semibold"
          data-testid="button-download-certificate"
        >
          <Download className="mr-2" size={20} />
          Download Certificate
        </Button>
        <Button 
          variant="outline" 
          onClick={handleShareCertificate}
          className="font-semibold"
          data-testid="button-share-certificate"
        >
          <Share2 className="mr-2" size={20} />
          Share Certificate
        </Button>
      </div>
    </div>
  );
}
