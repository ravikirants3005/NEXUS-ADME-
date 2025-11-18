
"use client";

import { useState, useTransition, useRef } from "react";
import { getAdmePrediction, ActionState, PredictionResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PredictionResults } from "@/components/prediction-results";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const SciFiLogo = () => (
    <svg
      viewBox="0 0 100 100"
      className="h-12 w-12 text-primary"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'hsl(var(--chart-2))', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <path
        d="M50 10 a 40 40 0 0 1 0 80 a 40 40 0 0 1 0 -80"
        stroke="url(#logoGradient)"
        strokeWidth="8"
        fill="none"
      />
      <circle cx="50" cy="50" r="15" fill="url(#logoGradient)" />
      <path
        d="M15 35 a 50 50 0 0 1 70 30"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
       <path
        d="M25 75 a 45 45 0 0 0 50 -50"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (formData: FormData) => {
    if (!formData.get("smiles")) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "SMILES string cannot be empty.",
        });
        return;
    }
    
    startTransition(async () => {
      setError(null);
      setResult(null);

      const prevState: ActionState = {};
      const newState = await getAdmePrediction(prevState, formData);
      
      if (newState.error) {
        setError(newState.error);
        toast({
          variant: "destructive",
          title: "Error",
          description: newState.error,
        });
      } else if (newState.data) {
        setResult(newState.data);
      }
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        formRef.current?.requestSubmit();
    }
  };

  return (
    <>
      <div className="min-h-screen bg-background font-body text-foreground">
        <main className="container mx-auto px-4 py-12 md:py-20">
          <header className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center justify-center rounded-full bg-secondary text-primary-foreground h-20 w-20 mb-6 shadow-lg">
                  <SciFiLogo />
              </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl font-headline">
              NexusADME
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Leverage deep learning to predict ADME properties of small molecules. Instantly get insights on solubility, absorption, metabolism, and more from a SMILES string.
            </p>
          </header>
          
          <Card className="mx-auto mt-12 max-w-2xl shadow-xl rounded-xl border bg-secondary">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Enter Molecular Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <form ref={formRef} action={handleSubmit}>
                <div className="space-y-4">
                    <div className="grid w-full gap-2">
                        <Label htmlFor="smiles" className="font-semibold">SMILES String</Label>
                        <Textarea
                            id="smiles"
                            name="smiles"
                            placeholder="e.g., CC(=O)OC1=CC=CC=C1C(=O)O for Aspirin"
                            rows={3}
                            disabled={isPending}
                            className="text-base"
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <Button type="submit" disabled={isPending} className="w-full text-lg py-6 rounded-lg">
                        {isPending ? "Predicting..." : "Predict ADME Properties"}
                    </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="mx-auto mt-12 max-w-5xl">
            {isPending && (
              <div className="space-y-6">
                  <div className="flex justify-center">
                    <Skeleton className="h-10 w-[400px] rounded-lg bg-muted" />
                  </div>
                  <Card className="shadow-xl rounded-xl border">
                    <CardHeader>
                        <Skeleton className="h-8 w-1/3 bg-muted" />
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <Skeleton className="h-28 rounded-lg bg-muted" />
                          <Skeleton className="h-28 rounded-lg bg-muted" />
                          <Skeleton className="h-28 rounded-lg bg-muted" />
                          <Skeleton className="h-28 rounded-lg bg-muted" />
                          <Skeleton className="h-28 rounded-lg bg-muted" />
                      </div>
                    </CardContent>
                  </Card>
              </div>
            )}

            {result && !isPending && (
              <PredictionResults result={result} />
            )}
            
            {error && !isPending && (
              <Alert variant="destructive" className="mx-auto mt-10 max-w-2xl">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Prediction Failed</AlertTitle>
                <AlertDescription>
                  {error}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </main>
      </div>
      <Toaster />
    </>
  );
}
