import { ConnectButton } from "./ConnectButton";

export function Header() {
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <h1 className="text-xl font-bold">Aleph Messages</h1>
      <ConnectButton />
    </header>
  );
}
