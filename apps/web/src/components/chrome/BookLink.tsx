import Link from "next/link";
import { buttonStyles, cn } from "@herrglow/ui";

/** "Book Now" / "Book Appointment": navigates directly to the dedicated booking page (/book). */
export function BookLink({
  className,
  label = "Book Now",
  href = "/book",
}: {
  className?: string;
  label?: string;
  href?: string;
}) {
  return (
    <Link href={href} className={cn(buttonStyles({ variant: "shimmer", size: "md" }), className)}>
      {label}
    </Link>
  );
}
