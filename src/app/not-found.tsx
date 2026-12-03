// ============================================================
// CoinScope — 404 Not Found Page
// ============================================================

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            404 — Page Not Found
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            Asset or page not found
          </h1>
          <p className="text-sm text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or may have moved.
          </p>
        </div>
        <div className="flex justify-center">
          <Button asChild className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Market Overview
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
