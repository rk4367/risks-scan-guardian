import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Chrome, Download, Scan, FileCheck, ExternalLink } from "lucide-react";

interface ExtensionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const steps = [
  {
    icon: Download,
    title: "Download Extension",
    description: "Download the extension files from the link below",
  },
  {
    icon: Scan,
    title: "Load in Chrome",
    description: "Go to chrome://extensions, enable Developer mode, and click 'Load unpacked'",
  },
  {
    icon: FileCheck,
    title: "Start Scanning",
    description: "Click the extension icon on any website to scan for fraud & compliance",
  },
];

export function ExtensionModal({ open, onOpenChange }: ExtensionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-primary/10">
              <Chrome className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-xl font-display">
              Get Chrome Extension
            </DialogTitle>
          </div>
          <DialogDescription>
            Analyze any website's privacy policy instantly with our browser extension.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Installation Steps */}
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-medium text-foreground">{step.title}</h4>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-risk-safe/10 border border-risk-safe/20">
              <div className="text-lg mb-1">🔍</div>
              <div className="text-xs font-medium">Fraud Detection</div>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="text-lg mb-1">🛡️</div>
              <div className="text-xs font-medium">Privacy Analysis</div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
              <div className="text-lg mb-1">⚡</div>
              <div className="text-xs font-medium">Instant Results</div>
            </div>
            <div className="p-3 rounded-lg bg-risk-moderate/10 border border-risk-moderate/20">
              <div className="text-lg mb-1">📊</div>
              <div className="text-xs font-medium">Trust Score</div>
            </div>
          </div>

          {/* CTA Button */}
          <a
            href="https://github.com/user/riskscan-guardian-extension/releases"
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button variant="hero" size="lg" className="w-full group">
              <Download className="h-5 w-5" />
              Download Extension Files
              <ExternalLink className="h-4 w-4 ml-1 opacity-50 group-hover:opacity-100 transition-opacity" />
            </Button>
          </a>

          <p className="text-xs text-center text-muted-foreground">
            Works on Chrome, Edge, Brave, and other Chromium browsers. <br />
            Coming soon to Chrome Web Store.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
