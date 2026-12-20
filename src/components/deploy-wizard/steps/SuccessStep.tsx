import { Copy, Workflow, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SuccessCheck } from "@/components/deploy-wizard/SuccessCheck";
import successCheckStyles from "@/components/deploy-wizard/success-check.module.css";
import { getDeployUrl } from "@/lib/webhook-urls";

const SuccessStep = ({
  webhookName,
  stackName,
  token,
  onIntegrate,
  onCopy,
}: {
  webhookName: string;
  stackName?: string;
  token: string;
  onIntegrate: () => void;
  onCopy: () => void;
}) => {
  const webhookUrl = getDeployUrl(
    typeof window !== "undefined" ? window.location.origin : "",
    token,
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast.success("Webhook URL copied to clipboard");
    onCopy();
  };

  return (
    <div className="flex flex-col items-center gap-5 pt-6 pb-4 text-center">
      <SuccessCheck />

      <div
        className={`${successCheckStyles.content} flex flex-col items-center gap-5`}
      >
        <DialogHeader className="items-center gap-1.5">
          <DialogTitle className="text-xl leading-snug font-semibold">
            Congrats! Your {webhookName} webhook is ready to use!
          </DialogTitle>
          <DialogDescription>
            You can now use it to redeploy{stackName ? ` ${stackName}` : ""}.
          </DialogDescription>
        </DialogHeader>

        <div className="w-full max-w-md space-y-3">
          {/* Primary path — guided CI setup on the hook's page */}
          <button
            type="button"
            onClick={onIntegrate}
            className="btn-tactile group flex w-full items-center gap-4 rounded-xl p-5 text-left text-primary-foreground cursor-pointer transition-all active:scale-[0.99]"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <Workflow className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base font-semibold">
                Set up CI integration
              </div>
              <div className="text-sm text-primary-foreground/70">
                Ready-made snippets for GitHub Actions, CircleCI, or Bash
              </div>
            </div>
            <ArrowRight className="size-5 shrink-0 text-primary-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-foreground/80" />
          </button>

          {/* Secondary path — copy the URL and carry on */}
          <button
            type="button"
            onClick={handleCopy}
            className="group flex w-full items-center gap-3 rounded-xl border border-border p-3.5 text-left transition-all hover:bg-muted/50 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Copy className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Copy the deploy URL</div>
              <div className="text-xs text-muted-foreground">
                For your own CI scripts
              </div>
            </div>
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          You can find the deploy URL later on the hook&apos;s page.
        </p>
      </div>
    </div>
  );
};

export { SuccessStep };
