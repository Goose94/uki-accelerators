import { cn } from "@/lib/utils";

const GenFlowLogo = ({ className }: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("fill-primary", className)}
    aria-label="GenFlow Logo"
  >
    <title>GenFlow Logo</title>
    <path d="M33.33,15 L75,50 L33.33,85 L33.33,65 L54.17,50 L33.33,35 Z" />
    <path
      d="M25,25 L25,75"
      stroke="hsl(var(--accent))"
      strokeWidth="10"
      strokeLinecap="round"
    />
  </svg>
);

export default GenFlowLogo;
