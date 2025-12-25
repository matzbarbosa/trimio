"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react";

import { Button } from "@/components/ui/button";

interface SectionHeaderProps {
  title: string;
  icon?: IconSvgElement;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({
  title,
  icon,
  actionLabel = "See all",
  onAction,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-base font-semibold md:text-lg">
        {icon && <HugeiconsIcon icon={icon} className="mr-2 inline size-5" />}
        {title}
      </h2>
      {onAction && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onAction}
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          {actionLabel}
          <HugeiconsIcon icon={ArrowRight01Icon} className="ml-1 size-4" />
        </Button>
      )}
    </div>
  );
}
