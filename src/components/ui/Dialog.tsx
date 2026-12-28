"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { IconX } from "@tabler/icons-react";
import { clsx } from "clsx";
import type { ComponentPropsWithoutRef, HTMLAttributes } from "react";
import styles from "./primitives.module.css";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={styles.dialogOverlay} />
      <DialogPrimitive.Content
        className={clsx(styles.dialogContent, className)}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetContent({
  side = "right",
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  side?: "left" | "right";
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={styles.dialogOverlay} />
      <DialogPrimitive.Content
        className={clsx(
          styles.sheetContent,
          side === "left" ? styles.sheetLeft : styles.sheetRight,
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  children,
  closeLabel = "Close dialog",
  ...props
}: HTMLAttributes<HTMLDivElement> & { closeLabel?: string }) {
  return (
    <div className={clsx(styles.dialogHeader, className)} {...props}>
      <div>{children}</div>
      <DialogPrimitive.Close asChild>
        <button type="button" className={styles.dialogClose} aria-label={closeLabel}>
          <IconX size={16} stroke={1.8} aria-hidden="true" />
        </button>
      </DialogPrimitive.Close>
    </div>
  );
}

export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={clsx(styles.dialogTitle, className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={clsx(styles.dialogDescription, className)}
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(styles.dialogFooter, className)} {...props} />;
}
