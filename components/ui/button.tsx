import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "font-ui inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-accent text-on-accent hover:brightness-110",
        destructive: "bg-band text-on-band hover:brightness-110",
        outline: "border border-accent bg-transparent text-heading hover:bg-surface-hover",
        secondary: "bg-soft text-heading hover:bg-surface-hover",
        ghost: "text-heading hover:bg-surface-hover",
        link: "text-accent underline-offset-4 hover:underline",
        gradient:
          "rounded-xl text-base font-semibold text-on-accent shadow-lg transition-all bg-gradient-to-r from-(--accent) to-(--band) motion-safe:hover:scale-105 hover:shadow-2xl",
        gradientOutline:
          "rounded-xl text-base font-semibold border-2 border-accent text-accent shadow-lg transition-all hover:bg-accent hover:text-on-accent motion-safe:hover:scale-105",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
        // Padding-based CTA sizes (no fixed height) for the gradient variants.
        cta: "px-8 py-3",
        ctaLg: "px-10 py-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;
type CtaVariant = Extract<ButtonVariant, "gradient" | "gradientOutline">;
type CtaSize = Extract<ButtonSize, "cta" | "ctaLg">;

type ButtonStyleProps =
  | { variant: CtaVariant; size: CtaSize }
  | {
      variant?: Exclude<ButtonVariant, CtaVariant>;
      size?: Exclude<ButtonSize, CtaSize>;
    };

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonStyleProps & {
    ref?: React.Ref<HTMLButtonElement>;
  };

export type CtaLinkProps = Omit<React.ComponentProps<typeof Link>, "className"> & {
  tone?: "primary" | "secondary";
  size?: "md" | "lg";
  className?: string;
};

function Button({ className, variant, size, ref, ...props }: ButtonProps) {
  return (
    <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  );
}

function CtaLink({ className, tone = "primary", size = "md", ...props }: CtaLinkProps) {
  return (
    <Link
      className={cn(
        buttonVariants({
          variant: tone === "primary" ? "gradient" : "gradientOutline",
          size: size === "md" ? "cta" : "ctaLg",
          className,
        })
      )}
      {...props}
    />
  );
}

export { Button, CtaLink };
