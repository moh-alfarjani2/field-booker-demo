import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ShieldAlert, CheckCircle2, Info, RotateCcw, HelpCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

// --- Demo Splash Screen ---
export function DemoSplashScreen({ onComplete }: { onComplete: () => void }) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((oldProgress) => {
                if (oldProgress === 100) {
                    clearInterval(timer);
                    setTimeout(onComplete, 500);
                    return 100;
                }
                const diff = Math.random() * 15;
                return Math.min(oldProgress + diff, 100);
            });
        }, 150);
        return () => clearInterval(timer);
    }, [onComplete]);

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background"
        >
            <div className="relative flex flex-col items-center max-w-xs w-full px-6">
                {/* Circular Icon */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="mb-8"
                >
                    <div className="p-4 rounded-full bg-primary/10 border border-primary/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                        <Loader2 className="w-12 h-12 text-primary" />
                    </div>
                </motion.div>

                {/* Loading Text */}
                <div className="text-center mb-6">
                    <h2 className="text-xl font-bold font-display text-foreground mb-2">FIELDIFY DEMO</h2>
                    <p className="text-sm text-muted-foreground">Initializing local engine & assets...</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full space-y-2">
                    <Progress value={progress} className="h-1.5" />
                    <div className="flex justify-between text-[10px] uppercase tracking-widest text-muted-foreground/60 font-medium">
                        <span>System Load</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                </div>
            </div>

            {/* Background Decor */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-1/2 h-1/2 bg-primary/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-1/2 h-1/2 bg-primary/5 rounded-full blur-[120px]" />
            </div>
        </motion.div>
    );
}

// --- Demo Welcome Modal ---
export function DemoWelcomeModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [dontShowAgain, setDontShowAgain] = useState(false);

    useEffect(() => {
        const hasBeenShown = localStorage.getItem("demo_welcome_shown");
        if (!hasBeenShown) {
            // Delay slightly after splash screen is gone
            const timer = setTimeout(() => setIsOpen(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleClose = () => {
        if (dontShowAgain) {
            localStorage.setItem("demo_welcome_shown", "true");
        }
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[500px] glass p-0 overflow-hidden border-primary/20 gap-0">
                <DialogHeader className="p-6 bg-primary/5 border-b border-primary/10">
                    <DialogTitle className="flex items-center gap-2 text-2xl font-display font-bold">
                        <Info className="w-6 h-6 text-primary" />
                        Fieldify Portfolio Demo
                    </DialogTitle>
                </DialogHeader>

                <ScrollArea className="max-h-[350px] p-6 text-foreground/80 leading-relaxed">
                    <div className="space-y-4">
                        <div className="flex gap-3 items-start">
                            <ShieldAlert className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
                            <p>
                                <strong>No Backend required:</strong> This is a frontend-only demonstration. All data
                                is stored locally in your browser's <code>localStorage</code>.
                            </p>
                        </div>

                        <div className="flex gap-3 items-start">
                            <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                            <p>
                                <strong>Persistent State:</strong> You can create accounts, book fields, and manage wallets.
                                Your data will remain even if you refresh the page.
                            </p>
                        </div>

                        <div className="bg-muted/50 p-4 rounded-lg border border-border/50">
                            <h4 className="font-bold text-sm mb-2 uppercase tracking-wide">Demo Limitations</h4>
                            <ul className="text-sm space-y-2 list-disc pl-4">
                                <li>Image uploads are disabled (uses curated placeholders).</li>
                                <li>Hashed passwords are simulation only.</li>
                                <li>Emails are mock-responses.</li>
                            </ul>
                        </div>

                        <p className="text-sm">
                            Feel free to explore the different roles:
                            <br />
                            <code className="text-primary font-bold">customer</code>,
                            <code className="text-primary font-bold">admin</code>, or
                            <code className="text-primary font-bold">manager</code>.
                        </p>

                        <p className="text-xs text-muted-foreground italic">
                            Built with React, Tailwind CSS, Framer Motion, and shadcn/ui.
                        </p>
                    </div>
                </ScrollArea>

                <DialogFooter className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-primary/10 bg-primary/5">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="dont-show"
                            checked={dontShowAgain}
                            onCheckedChange={(checked) => setDontShowAgain(!!checked)}
                        />
                        <label
                            htmlFor="dont-show"
                            className="text-sm font-medium leading-none cursor-pointer select-none text-muted-foreground"
                        >
                            Don't show this again
                        </label>
                    </div>
                    <Button onClick={handleClose} className="btn-glow w-full sm:w-auto px-8">
                        Enter Demo
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// --- Demo Controls (Floating Button & Reset Modal) ---
export function DemoControls() {
    const [isOpen, setIsOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Only show if splash and welcome are done
        const checkVisibility = () => {
            const hasDb = !!localStorage.getItem("demo_db");
            const welcomeShown = localStorage.getItem("demo_welcome_shown") === "true";
            setIsVisible(hasDb && welcomeShown);
        };

        const interval = setInterval(checkVisibility, 2000);
        checkVisibility();
        return () => clearInterval(interval);
    }, []);

    const handleReset = () => {
        if (confirm("Are you sure? This will delete all your local data, bookings, and accounts, and restart the demo.")) {
            localStorage.removeItem("demo_db");
            localStorage.removeItem("demo_welcome_shown");
            window.location.reload();
        }
    };

    if (!isVisible) return null;

    return (
        <>
            {/* Floating Action Button */}
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-6 left-6 z-[50]"
            >
                <button
                    onClick={() => setIsOpen(true)}
                    className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:bg-emerald-600 transition-colors border-2 border-white/20"
                    title="Demo Info & Reset"
                >
                    <RotateCcw className="w-6 h-6" />
                </button>
            </motion.div>

            {/* Demo Info & Reset Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[450px] glass border-primary/20 p-0 overflow-hidden">
                    <DialogHeader className="p-6 bg-primary/5 border-b border-primary/10">
                        <DialogTitle className="flex items-center gap-2 text-xl font-display font-bold">
                            <HelpCircle className="w-5 h-5 text-primary" />
                            Demo Guide & Safe Reset
                        </DialogTitle>
                    </DialogHeader>

                    <div className="p-6 space-y-4 text-sm leading-relaxed text-foreground/80">
                        <div className="space-y-2">
                            <h4 className="font-bold text-foreground">What is this Demo?</h4>
                            <p>
                                This project is a complete portfolio demonstration. It uses a
                                <strong> Mock Backend Engine</strong> that simulates server responses
                                and saves everything in your browser. No real data is sent to any server.
                            </p>
                        </div>

                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-md text-amber-200/90 text-[13px]">
                            <strong>Notice:</strong> Your data is secure and private to this device.
                            Clearing your browser cache or using "Reset" below will wipe all progress.
                        </div>

                        <div className="pt-4 border-t border-border/50">
                            <h4 className="font-bold text-foreground mb-2">System Controls</h4>
                            <p className="mb-4 text-xs">
                                If you want to start fresh or the demo data becomes corrupted, use the magic reset button below.
                            </p>
                            <Button
                                variant="destructive"
                                className="w-full h-11 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                                onClick={handleReset}
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Hard Reset & Restart Demo
                            </Button>
                        </div>
                    </div>

                    <DialogFooter className="p-4 bg-primary/5 border-t border-primary/10">
                        <Button onClick={() => setIsOpen(false)} variant="ghost" className="w-full">
                            Close Guide
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
