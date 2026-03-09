import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    className?: string;
}

export function PaginationControls({
    currentPage,
    totalPages,
    onPageChange,
    className,
}: PaginationControlsProps) {
    if (totalPages <= 1) return null;

    return (
        <div className={cn("flex items-center justify-center gap-2 py-8 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500", className)}>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="gap-2 border-primary/20 hover:bg-primary/5 transition-all duration-300"
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </Button>

            <div className="flex items-center gap-1.5 px-4 h-9 rounded-full bg-muted/30 border border-muted-foreground/10">
                <span className="text-sm font-bold text-primary tabular-nums">{currentPage}</span>
                <span className="text-xs font-medium text-muted-foreground italic">of</span>
                <span className="text-sm font-bold text-foreground tabular-nums">{totalPages}</span>
            </div>

            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="gap-2 border-primary/20 hover:bg-primary/5 transition-all duration-300"
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
