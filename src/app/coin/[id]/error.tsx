"use client";

// ============================================================
// CoinScope — Coin Detail Error Boundary
// ============================================================

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CoinErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CoinDetailError({ error, reset }: CoinErrorProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold">Failed to load coin page</h1>
          <p className="text-sm text-muted-foreground">
            {error.message || "We could not load data for this cryptocurrency."}
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Button type="button" onClick={reset} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Markets</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
