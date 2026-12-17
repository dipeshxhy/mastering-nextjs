"use client";

import type { TeamInfo } from "@/types/football";

interface TeamCrestProps {
  team: TeamInfo;
  size?: "sm" | "md" | "lg";
}

export function TeamCrest({ team, size = "md" }: TeamCrestProps) {
  const dimensions =
    size === "sm"
      ? "h-7 w-7 text-[9px]"
      : size === "lg"
      ? "h-12 w-12 text-xs"
      : "h-9 w-9 text-[10px]";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl border border-white/15 font-mono font-bold tracking-wider shadow-inner ${dimensions}`}
      style={{
        background: `linear-gradient(145deg, ${team.primaryColor}30, ${team.secondaryColor}90)`,
        boxShadow: `0 0 18px ${team.primaryColor}25`,
      }}
      aria-label={team.name}
    >
      <span
        className="absolute inset-0.5 rounded-[10px] border opacity-40"
        style={{ borderColor: team.primaryColor }}
      />
      <span className="relative z-10 text-white drop-shadow">{team.code}</span>
    </div>
  );
}
