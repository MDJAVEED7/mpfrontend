import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Shield, 
  Layers, 
  ArrowRight, 
  CheckCircle2,
  Database,
  Lock,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen cloud-gradient-soft">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-12 lg:py-20">
          {/* Nav */}
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg cloud-gradient cloud-shadow">
                <Cloud className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl text-foreground">CloudDrive</span>
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate('/login')}>
                Sign in
              </Button>
              <Button variant="default" onClick={() => navigate('/register')}>
                Get Started
              </Button>
            </div>
          </nav>

          {/* Hero Content */}
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent border border-border mb-8 animate-fade-in">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Fault-Tolerant Cloud Storage
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-slide-up">
              Secure Storage with{' '}
              <span className="text-transparent bg-clip-text cloud-gradient">
                Automatic Recovery
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Experience cloud storage powered by Seed Block encryption and Reed-Solomon 
              parity for bulletproof data recovery. Your files are always safe, always recoverable.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" variant="upload" onClick={() => navigate('/register')}>
                Start Free
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
                Sign in to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Advanced algorithms ensure your data is never lost
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Feature 1 */}
            <div className="group p-6 rounded-2xl bg-background border border-border hover:border-primary/30 hover:shadow-lg transition-all animate-fade-in">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl cloud-gradient cloud-shadow mb-6 group-hover:scale-110 transition-transform">
                <Database className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Smart Upload
              </h3>
              <p className="text-muted-foreground mb-4">
                When you upload a file, we create:
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  Primary file copy
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  XOR-encrypted seed block
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  4 data shards + 1 parity shard
                </li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="group p-6 rounded-2xl bg-background border border-border hover:border-primary/30 hover:shadow-lg transition-all animate-fade-in" style={{ animationDelay: '100ms' }}>
              <div className="flex h-14 w-14 items-center justify-center rounded-xl cloud-gradient cloud-shadow mb-6 group-hover:scale-110 transition-transform">
                <Lock className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Seed Block Algorithm
              </h3>
              <p className="text-muted-foreground mb-4">
                XOR-based backup system:
              </p>
              <div className="space-y-3">
                <code className="block text-xs bg-accent px-3 py-2 rounded-lg font-mono">
                  seed = file ⊕ secretKey
                </code>
                <code className="block text-xs bg-accent px-3 py-2 rounded-lg font-mono">
                  file = seed ⊕ secretKey
                </code>
                <p className="text-sm text-muted-foreground">
                  Instant recovery by reversing the XOR operation
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="group p-6 rounded-2xl bg-background border border-border hover:border-primary/30 hover:shadow-lg transition-all animate-fade-in" style={{ animationDelay: '200ms' }}>
              <div className="flex h-14 w-14 items-center justify-center rounded-xl cloud-gradient cloud-shadow mb-6 group-hover:scale-110 transition-transform">
                <RefreshCw className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                Reed-Solomon Parity
              </h3>
              <p className="text-muted-foreground mb-4">
                If seed block fails, use parity:
              </p>
              <div className="space-y-3">
                <code className="block text-xs bg-accent px-3 py-2 rounded-lg font-mono">
                  parity = s₀ ⊕ s₁ ⊕ s₂ ⊕ s₃
                </code>
                <code className="block text-xs bg-accent px-3 py-2 rounded-lg font-mono">
                  missing = parity ⊕ others
                </code>
                <p className="text-sm text-muted-foreground">
                  Recover any single missing shard
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center p-8 md:p-12 rounded-3xl cloud-gradient cloud-shadow-lg">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to secure your files?
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-8">
              Join CloudDrive and experience fault-tolerant cloud storage today.
            </p>
            <Button
              size="lg"
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              onClick={() => navigate('/register')}
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg cloud-gradient">
                <Cloud className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">CloudDrive</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Academic Demo Project — Seed Block & Reed-Solomon Recovery
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
