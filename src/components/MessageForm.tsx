import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type MessageType = "POST" | "AGGREGATE";

export interface MessageFormData {
  messageType: MessageType;
  channel: string;
  postType?: string;
  key?: string;
  content: string;
  apiServer?: string;
}

interface MessageFormProps {
  onSubmit: (data: MessageFormData) => void;
  loading?: boolean;
}

export function MessageForm({ onSubmit, loading }: MessageFormProps) {
  const [messageType, setMessageType] = useState<MessageType>("POST");
  const [channel, setChannel] = useState("TEST");
  const [postType, setPostType] = useState("");
  const [key, setKey] = useState("");
  const [content, setContent] = useState("");
  const [apiServer, setApiServer] = useState("https://api3.aleph.im");
  const [jsonError, setJsonError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      JSON.parse(content);
      setJsonError(null);
    } catch {
      setJsonError("Invalid JSON");
      return;
    }
    const data: MessageFormData = {
      messageType,
      channel,
      content,
      ...(apiServer && { apiServer }),
    };
    if (messageType === "POST") {
      if (postType) data.postType = postType;
    } else {
      if (!key) return;
      data.key = key;
    }
    onSubmit(data);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send Message</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="messageType">Message Type</Label>
            <Select
              value={messageType}
              onValueChange={(val) => setMessageType(val as MessageType)}
            >
              <SelectTrigger className="w-full" id="messageType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="AGGREGATE">AGGREGATE</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="channel">Channel</Label>
            <Input
              id="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              placeholder="TEST"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="apiServer">API Server</Label>
            <Input
              id="apiServer"
              value={apiServer}
              onChange={(e) => setApiServer(e.target.value)}
              placeholder="https://api3.aleph.im"
            />
          </div>

          {messageType === "POST" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="postType">Post Type</Label>
              <Input
                id="postType"
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                placeholder="amend"
              />
            </div>
          )}

          {messageType === "AGGREGATE" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="key">Key *</Label>
              <Input
                id="key"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="my-key"
                required
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="content">Content (JSON)</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (jsonError) setJsonError(null);
              }}
              placeholder='{"key": "value"}'
              rows={5}
              className={jsonError ? "border-destructive" : ""}
            />
            {jsonError && (
              <p className="text-sm text-destructive">{jsonError}</p>
            )}
          </div>

          <Button type="submit" className="mt-2" disabled={loading}>
            {loading ? "Sending..." : "Submit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
