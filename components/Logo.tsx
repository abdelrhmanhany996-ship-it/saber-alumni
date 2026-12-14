/** Official SABER GROUP logo (same asset as the Training system). */
export function Logo({ className = "" }: { className?: string }) {
  return <img src="/saber-group-logo.png" alt="SABER GROUP" width={180} height={30} className={`h-7 w-auto ${className}`} />;
}
