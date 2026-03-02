import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Layers, 
  CheckCircle2, 
  ArrowRight, 
  RefreshCw,
  Key,
  Grid3X3,
  Sparkles
} from 'lucide-react';
import {
  generateSeedBlock,
  recoverFromSeed,
  splitIntoShards,
  generateParityShard,
  recoverMissingShard,
  reassembleFromShards,
} from '@/lib/mockData';

interface RecoveryDemoProps {
  fileName: string;
  onComplete: () => void;
}

type RecoveryStep = 
  | 'idle'
  | 'seed_check'
  | 'seed_recovery'
  | 'parity_check'
  | 'parity_recovery'
  | 'reassemble'
  | 'complete';

const RecoveryDemo: React.FC<RecoveryDemoProps> = ({ fileName, onComplete }) => {
  const [step, setStep] = useState<RecoveryStep>('idle');
  const [seedBlockExists, setSeedBlockExists] = useState(true);

  const runRecovery = async () => {
    // Step 1: Check for seed block
    setStep('seed_check');
    await new Promise(r => setTimeout(r, 800));

    if (seedBlockExists) {
      // Step 2: Seed Block Recovery
      setStep('seed_recovery');
      await new Promise(r => setTimeout(r, 1000));
      
      // Demonstrate the algorithm
      const sampleData = new Uint8Array([72, 101, 108, 108, 111]); // "Hello"
      const seed = generateSeedBlock(sampleData);
      const recovered = recoverFromSeed(seed);
      console.log('Seed Block Recovery Demo:', {
        original: Array.from(sampleData),
        seed: Array.from(seed),
        recovered: Array.from(recovered),
        success: JSON.stringify(sampleData) === JSON.stringify(recovered)
      });

      setStep('complete');
    } else {
      // Step 3: Parity Check
      setStep('parity_check');
      await new Promise(r => setTimeout(r, 800));

      // Step 4: Parity Recovery
      setStep('parity_recovery');
      await new Promise(r => setTimeout(r, 1000));

      // Demonstrate Reed-Solomon
      const sampleData = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
      const shards = splitIntoShards(sampleData);
      const parity = generateParityShard(shards);
      
      // Simulate losing shard 2
      const missingIndex = 2;
      const damagedShards: (Uint8Array | null)[] = shards.map((s, i) => i === missingIndex ? null : s);
      const recoveredShard = recoverMissingShard(damagedShards, parity, missingIndex);
      
      console.log('Reed-Solomon Recovery Demo:', {
        originalShard: Array.from(shards[missingIndex]),
        recoveredShard: Array.from(recoveredShard),
        success: JSON.stringify(shards[missingIndex]) === JSON.stringify(recoveredShard)
      });

      // Step 5: Reassemble
      setStep('reassemble');
      await new Promise(r => setTimeout(r, 800));

      setStep('complete');
    }

    // Wait a moment then call onComplete
    await new Promise(r => setTimeout(r, 500));
    onComplete();
  };

  const getStepStatus = (targetStep: RecoveryStep) => {
    const steps: RecoveryStep[] = ['seed_check', 'seed_recovery', 'parity_check', 'parity_recovery', 'reassemble', 'complete'];
    const currentIndex = steps.indexOf(step);
    const targetIndex = steps.indexOf(targetStep);
    
    if (step === 'idle') return 'pending';
    if (currentIndex > targetIndex) return 'complete';
    if (currentIndex === targetIndex) return 'active';
    return 'pending';
  };

  return (
    <Card className="border-primary/20 cloud-shadow">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="h-5 w-5 text-primary" />
          File Recovery Process
        </CardTitle>
        <CardDescription>
          Recovering: <span className="font-medium text-foreground">{fileName}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recovery Method Toggle (for demo) */}
        {step === 'idle' && (
          <div className="flex gap-2 mb-4">
            <Button
              variant={seedBlockExists ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeedBlockExists(true)}
            >
              <Key className="h-4 w-4 mr-1" />
              Seed Block Available
            </Button>
            <Button
              variant={!seedBlockExists ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeedBlockExists(false)}
            >
              <Grid3X3 className="h-4 w-4 mr-1" />
              Use PPCS Recovery
            </Button>
          </div>
        )}

        {/* Step 1: Seed Block Check */}
        <RecoveryStep
          icon={<Key className="h-4 w-4" />}
          title="Seed Block Check"
          description="Checking if seed block (XOR backup) exists..."
          status={getStepStatus('seed_check')}
        />

        {seedBlockExists ? (
          /* Seed Block Recovery Path */
          <RecoveryStep
            icon={<Sparkles className="h-4 w-4" />}
            title="Seed Block Recovery"
            description="Recovering: original = seed XOR secretKey"
            status={getStepStatus('seed_recovery')}
            code="recovered_data = seed_block ^ SECRET_KEY"
          />
        ) : (
          /* Parity Recovery Path */
          <>
            <RecoveryStep
              icon={<Layers className="h-4 w-4" />}
              title="Parity Shard Check"
              description="Checking PPCS data..."
              status={getStepStatus('parity_check')}
            />
            <RecoveryStep
              icon={<RefreshCw className="h-4 w-4" />}
              title="Parity Recovery"
              description="Recovering missing shard using XOR parity"
              status={getStepStatus('parity_recovery')}
              code="missing_shard = parity ^ shard_0 ^ shard_1 ^ shard_3"
            />
            <RecoveryStep
              icon={<Grid3X3 className="h-4 w-4" />}
              title="Reassemble File"
              description="Combining shards to restore original file"
              status={getStepStatus('reassemble')}
            />
          </>
        )}

        {/* Complete */}
        {step === 'complete' && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20 animate-scale-in">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <span className="font-medium text-success">File recovered successfully!</span>
          </div>
        )}

        {/* Start Button */}
        {step === 'idle' && (
          <Button onClick={runRecovery} className="w-full mt-4" variant="upload">
            <Shield className="h-4 w-4 mr-2" />
            Start Recovery Process
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

interface RecoveryStepProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  status: 'pending' | 'active' | 'complete';
  code?: string;
}

const RecoveryStep: React.FC<RecoveryStepProps> = ({ icon, title, description, status, code }) => {
  return (
    <div className={`flex gap-3 p-3 rounded-lg transition-all ${
      status === 'active' ? 'bg-accent border border-primary/20' :
      status === 'complete' ? 'bg-success/5 border border-success/10' :
      'bg-secondary/30'
    }`}>
      <div className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 ${
        status === 'active' ? 'bg-primary text-primary-foreground animate-pulse-gentle' :
        status === 'complete' ? 'bg-success text-success-foreground' :
        'bg-muted text-muted-foreground'
      }`}>
        {status === 'complete' ? <CheckCircle2 className="h-4 w-4" /> : icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm">{title}</p>
          {status === 'active' && (
            <Badge variant="outline" className="text-xs animate-pulse-gentle">
              Processing
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {code && status !== 'pending' && (
          <code className="mt-1 block text-xs bg-foreground/5 px-2 py-1 rounded font-mono">
            {code}
          </code>
        )}
      </div>
    </div>
  );
};

export default RecoveryDemo;
