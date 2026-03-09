import { AuthenticatedAlephHttpClient } from "@aleph-sdk/client";
import { getAccountFromProvider } from "@aleph-sdk/ethereum";
import type { MessageFormData } from "../components/MessageForm";

export interface AlephResult {
  itemHash: string;
  address: string;
  messageType: string;
  explorerUrl: string;
}

export async function sendAlephMessage(
  data: MessageFormData
): Promise<AlephResult> {
  if (!window.ethereum) {
    throw new Error("No Ethereum provider found. Install MetaMask or another wallet extension.");
  }
  const account = await getAccountFromProvider(window.ethereum);
  const client = new AuthenticatedAlephHttpClient(account, data.apiServer);

  let result: any;

  if (data.messageType === "POST") {
    const content = JSON.parse(data.content);
    result = await client.createPost({
      postType: data.postType || "custom",
      content,
      channel: data.channel,
      address: account.address,
      sync: true,
    });
  } else {
    const content = JSON.parse(data.content);
    result = await client.createAggregate({
      key: data.key!,
      content,
      channel: data.channel,
      address: account.address,
      sync: true,
    });
  }

  const itemHash = result.item_hash;
  const explorerUrl = `https://explorer.aleph.cloud/address/ETH/${account.address}/message/${data.messageType}/${itemHash}`;

  return {
    itemHash,
    address: account.address,
    messageType: data.messageType,
    explorerUrl,
  };
}
