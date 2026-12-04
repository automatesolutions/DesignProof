import Link from "next/link";
import { buttonVariants, type ButtonVariants } from "@designproof/ui/components/button";
import { Icon, type IconName } from "@designproof/ui/components/icon";
import { cn } from "@designproof/ui/lib/cn";

type LinkButtonProps = React.ComponentProps<typeof Link> &
  ButtonVariants & { icon?: IconName; iconRight?: IconName };

export function LinkButton({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {icon ? <Icon name={icon} /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} /> : null}
    </Link>
  );
}
