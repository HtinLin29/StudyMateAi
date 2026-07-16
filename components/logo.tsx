import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/dashboard",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-baseline gap-1 text-xl tracking-tight",
        className
      )}
    >
      <span className="font-bold text-foreground">StudyMate</span>
      <span className="font-semibold text-primary">AI</span>
    </Link>
  );
}
