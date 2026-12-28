import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import type { HTMLAttributes } from "react";
import styles from "./primitives.module.css";

const badgeVariants = cva(styles.badge, {
  variants: {
    variant: {
      neutral: "",
      ok: styles.badgeOk,
      warn: styles.badgeWarn,
      err: styles.badgeErr,
      accent: styles.badgeAccent,
    },
  },
  defaultVariants: {
    variant: "neutral",
  },
});

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={clsx(badgeVariants({ variant }), className)} {...props} />;
}
