"use client";

import * as SwitchPrimitive from "@radix-ui/react-switch";
import { clsx } from "clsx";
import type { ComponentPropsWithoutRef } from "react";
import styles from "./primitives.module.css";

export function Switch({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={clsx(styles.switchRoot, className)}
      {...props}
    >
      <SwitchPrimitive.Thumb className={styles.switchThumb} />
    </SwitchPrimitive.Root>
  );
}
