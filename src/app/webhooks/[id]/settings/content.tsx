"use client";

import { useEffect, useState, use } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoBackButton } from "@/components/ui/logo-back-button";
import { InstanceIcon } from "@/components/ui/instance-icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { WebhookDetail } from "@/types";

const WebhookSettingsContent = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);
  const [webhook, setWebhook] = useState<WebhookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeoutValue, setTimeoutValue] = useState("");
  const [savingTimeout, setSavingTimeout] = useState(false);

  // Sync the timeout input when the webhook (re)loads — adjust during
  // render on the prop change (React's sanctioned pattern), not in an effect.
  const [prevWebhook, setPrevWebhook] = useState<WebhookDetail | null>(null);
  if (webhook !== prevWebhook) {
    setPrevWebhook(webhook);
    if (webhook) {
      setTimeoutValue(String(webhook.deployTimeoutSeconds));
    }
  }

  useEffect(() => {
    fetch(`/api/webhooks/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((wh) => setWebhook(wh && !wh.error ? wh : null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveTimeout = async () => {
    const seconds = Number(timeoutValue);
    if (!Number.isInteger(seconds) || seconds < 10 || seconds > 86400) {
      toast.error("Timeout must be an integer between 10 and 86400 seconds");
      return;
    }
    setSavingTimeout(true);
    try {
      await fetch(`/api/webhooks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deployTimeoutSeconds: seconds }),
      });
      toast.success("Deploy timeout updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSavingTimeout(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );
  }
  if (!webhook) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground">
        Not found
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="mb-6">
        <LogoBackButton
          href={`/webhooks/${id}`}
          title="Back to webhook"
          logo={
            <InstanceIcon
              id={webhook.portainerInstanceId}
              className="size-full object-cover"
            />
          }
        >
          <h1 className="text-2xl font-semibold tracking-tight">
            {webhook.name} settings
          </h1>
        </LogoBackButton>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Deploy timeout</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            <Label htmlFor="deploy-timeout">Deploy timeout (seconds)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="deploy-timeout"
                type="number"
                min={10}
                max={86400}
                value={timeoutValue}
                onChange={(e) => setTimeoutValue(e.target.value)}
                className="max-w-40"
              />
              <Button
                variant="outline"
                onClick={handleSaveTimeout}
                disabled={savingTimeout}
              >
                {savingTimeout ? "Saving…" : "Save"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              If the stack has not reported a successful deploy this long after
              the webhook call, the deploy is marked failed.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WebhookSettingsContent;
