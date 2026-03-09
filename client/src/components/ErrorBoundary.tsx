import React, { Component, ErrorInfo, ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw } from "lucide-react";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-background p-4">
                    <Card className="w-full max-w-md glass border-destructive/20 shadow-2xl">
                        <CardHeader className="text-center">
                            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                                <AlertCircle className="h-6 w-6 text-destructive" />
                            </div>
                            <CardTitle className="text-2xl font-display">Something went wrong</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 text-center">
                            <p className="text-muted-foreground">
                                An unexpected error occurred in the application. We've been notified and are working on it.
                            </p>
                            <Button
                                onClick={() => window.location.reload()}
                                className="btn-glow w-full"
                            >
                                <RefreshCcw className="mr-2 h-4 w-4" />
                                Reload Application
                            </Button>
                            <div className="pt-2">
                                <button
                                    onClick={() => {
                                        localStorage.removeItem('demo_db');
                                        window.location.reload();
                                    }}
                                    className="text-xs text-muted-foreground hover:text-destructive underline transition-colors"
                                >
                                    Clear Demo Data & Reset
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            );
        }

        return this.props.children;
    }
}
