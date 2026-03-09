import { useAccount } from "wagmi";
import { Header } from "./components/Header";
import { MessageForm, type MessageFormData } from "./components/MessageForm";

function App() {
  const { isConnected } = useAccount();

  function handleSubmit(data: MessageFormData) {
    console.log("Form submitted:", data);
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto p-6">
        {!isConnected && (
          <p className="text-muted-foreground">Connect your wallet to get started.</p>
        )}
        {isConnected && <MessageForm onSubmit={handleSubmit} />}
      </main>
    </div>
  );
}

export default App;
