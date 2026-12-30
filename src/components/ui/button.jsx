import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  default: "btn-primary",
  primary: "btn-primary",
  coral: "btn-coral",
  outline: "btn-outline",
  ghost: "btn-ghost",
  soft: "btn-soft",
  danger: "btn-danger",
};

const SIZE_CLASSES = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
  icon: "btn-icon",
};

const Button = React.forwardRef(function Button(
  { className, variant = "default", size = "md", asChild = false, type, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : type || "button"}
      className={cn(
        "btn",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        SIZE_CLASSES[size] || "",
        className,
      )}
      {...props}
    />
  );
});

export { Button };
