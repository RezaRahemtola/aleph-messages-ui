import { useState } from "react";
import { useAccount } from "wagmi";
import { Header } from "./components/Header";
import { MessageForm, type MessageFormData } from "./components/MessageForm";
import { ResultPanel } from "./components/ResultPanel";
import { sendAlephMessage, type AlephResult } from "./lib/aleph";

function App() {
  const { isConnected } = useAccount();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AlephResult | undefined>();
  const [error, setError] = useState<string | undefined>();

  async function handleSubmit(data: MessageFormData) {
    setLoading(true);
    setResult(undefined);
    setError(undefined);
    try {
      const res = await sendAlephMessage(data);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto p-6">
        {!isConnected && (
          <p className="text-muted-foreground">Connect your wallet to get started.</p>
        )}
        {isConnected && (
          <>
            <MessageForm onSubmit={handleSubmit} loading={loading} />
            <ResultPanel result={result} error={error} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
