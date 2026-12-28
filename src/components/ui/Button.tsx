"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import type { ButtonHTMLAttributes } from "react";
import styles from "./primitives.module.css";

const buttonVariants = cva(styles.btn, {
  variants: {
    variant: {
      primary: styles.btnPrimary,
      secondary: styles.btnSecondary,
      outline: styles.btnOutline,
      ghost: styles.btnGhost,
      danger: styles.btnDanger,
    },
    size: {
      sm: styles.btnSm,
      md: styles.btnMd,
      icon: styles.btnIcon,
    },
  },
  defaultVariants: {
    variant: "secondary",
    size: "md",
  },
});

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type })}
      className={clsx(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
