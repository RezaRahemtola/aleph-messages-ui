import { useAccount } from "wagmi";
import { Header } from "./components/Header";

function App() {
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto p-6">
        {!isConnected && (
          <p className="text-muted-foreground">Connect your wallet to get started.</p>
        )}
      </main>
    </div>
  );
}

export default App;
