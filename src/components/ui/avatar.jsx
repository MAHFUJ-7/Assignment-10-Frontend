"use client";

import { useState } from "react";
import { cn, getInitials } from "@/lib/utils";

export default function Avatar({
  src,
  name = "Hemora user",
  className = "h-10 w-10 text-sm",
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full bg-[#f3e5df] ring-1 ring-[#ead8cf]",
          className,
        )}
      >
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7d2334] to-[#e45b4e] font-bold text-white ring-1 ring-white/30",
        className,
      )}
      aria-label={name}
    >
      {getInitials(name)}
    </span>
  );
}
