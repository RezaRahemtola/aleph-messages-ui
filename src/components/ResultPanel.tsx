import type { AlephResult } from "../lib/aleph";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultPanelProps {
  result?: AlephResult;
  error?: string;
}

export function ResultPanel({ result, error }: ResultPanelProps) {
  if (!result && !error) return null;

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Result
          {error ? (
            <Badge variant="destructive">Error</Badge>
          ) : (
            <Badge className="bg-green-600 text-white">Success</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
        {result && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Type:</span>
              <Badge variant="secondary">{result.messageType}</Badge>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Item Hash:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded break-all font-mono">
                {result.itemHash}
              </code>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Address:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded break-all font-mono">
                {result.address}
              </code>
            </div>
            <a
              href={result.explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary underline underline-offset-4 hover:text-primary/80"
            >
              View on Aleph Explorer
            </a>
          </>
        )}
      </CardContent>
    </Card>
  );
}
