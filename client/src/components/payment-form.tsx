import { useState } from 'react';
import { useLocation } from 'wouter';
import { Shield, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { generatePaymentReference, initializePaystack } from '@/lib/paystack';
import { apiRequest } from '@/lib/queryClient';

export function PaymentForm() {
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to continue with payment.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      // Check if Paystack is loaded
      if (!window.PaystackPop) {
        toast({
          title: "Payment System Loading",
          description: "Please wait a moment for the payment system to load, then try again.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        toast({
          title: "Configuration Error",
          description: "Payment system is not properly configured. Please contact support.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const reference = generatePaymentReference();
      const amount = 29 * 100; // Convert to kobo (Paystack uses smallest currency unit)

      // Create payment record
      await apiRequest('POST', '/api/payments', {
        userId: user.id,
        paystackReference: reference,
        amount: "29.00",
        status: "pending",
      });

      const paystack = initializePaystack({
        key: publicKey,
        email: user.email,
        amount: amount,
        currency: 'USD',
        ref: reference,
        onSuccess: async (transaction) => {
          try {
            // Verify payment on backend
            const response = await apiRequest('POST', '/api/payments/verify', {
              reference: transaction.reference,
            });

            if (response.ok) {
              // Create test session
              const testResponse = await apiRequest('POST', '/api/tests', {
                userId: user.id,
              });

              if (testResponse.ok) {
                const test = await testResponse.json();
                toast({
                  title: "Payment Successful!",
                  description: "You can now start your English proficiency test.",
                });
                setLocation(`/test/${test.id}`);
              }
            }
          } catch (error) {
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support if money was deducted.",
              variant: "destructive",
            });
          }
        },
        onCancel: () => {
          toast({
            title: "Payment Cancelled",
            description: "You can try again when ready.",
          });
          setLoading(false);
        },
      });

      paystack.openIframe();
    } catch (error) {
      console.error('Payment initialization error:', error);
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Please sign in to continue with payment.</p>
            <Button onClick={() => setLocation('/')}>
              Go Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="payment-form">
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl" data-testid="text-payment-title">
            Complete Your Purchase
          </CardTitle>
          <p className="text-muted-foreground">Secure payment processed by Paystack</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="border border-border rounded-lg p-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-foreground" data-testid="text-product-name">
                  English Proficiency Test
                </h3>
                <p className="text-sm text-muted-foreground">Complete assessment with certificate</p>
              </div>
              <div className="text-2xl font-bold text-foreground" data-testid="text-price">
                $29.00
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={user.email}
                readOnly
                className="bg-muted"
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                value={user.user_metadata?.full_name || ''}
                readOnly
                className="bg-muted"
                data-testid="input-fullname"
              />
            </div>
          </div>
          
          <Button 
            onClick={handlePayment}
            className="w-full text-lg font-semibold py-4"
            disabled={loading}
            data-testid="button-pay"
          >
            <Shield className="mr-2" size={20} />
            {loading ? 'Processing...' : 'Pay Securely with Paystack'}
            {!loading && <ArrowRight className="ml-2" size={20} />}
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              <Shield className="inline mr-1" size={16} />
              Your payment is secure and encrypted
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
