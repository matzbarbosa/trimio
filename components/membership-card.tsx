"use client";

import { Crown03Icon, QrCodeIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format } from "date-fns";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface MembershipCardProps {
  memberName: string;
  memberId: string;
  memberSince: Date;
  planName: string;
  isActive: boolean;
}

function QRCodeSVG({ value, size = 120 }: { value: string; size?: number }) {
  const modules = generateQRMatrix(value);
  const moduleSize = size / modules.length;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="white" rx={8} />
      {modules.map((row, y) =>
        row.map((cell, x) =>
          cell ? (
            <rect
              key={`${x}-${y}`}
              x={x * moduleSize + moduleSize * 0.1}
              y={y * moduleSize + moduleSize * 0.1}
              width={moduleSize * 0.8}
              height={moduleSize * 0.8}
              fill="black"
              rx={moduleSize * 0.2}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

function generateQRMatrix(data: string): boolean[][] {
  const size = 21;
  const matrix: boolean[][] = Array(size)
    .fill(null)
    .map(() => Array(size).fill(false));

  const addFinderPattern = (startX: number, startY: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const isOuter = y === 0 || y === 6 || x === 0 || x === 6;
        const isInner = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        matrix[startY + y][startX + x] = isOuter || isInner;
      }
    }
  };

  addFinderPattern(0, 0);
  addFinderPattern(size - 7, 0);
  addFinderPattern(0, size - 7);

  for (let i = 0; i < size; i++) {
    if (i < 6 || i > size - 7) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }
  }

  let dataIndex = 0;
  const dataBytes = data.split("").map((c) => c.charCodeAt(0));
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      if (x !== 6 && y !== 6) {
        const byteIndex = dataIndex % dataBytes.length;
        const bitIndex = Math.floor(dataIndex / dataBytes.length) % 8;
        matrix[y][x] = ((dataBytes[byteIndex] >> bitIndex) & 1) === 1;
        dataIndex++;
      }
    }
  }

  return matrix;
}

export function MembershipCard({
  memberName,
  memberId,
  memberSince,
  planName,
  isActive,
}: MembershipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="perspective-1000 mx-auto w-full max-w-sm">
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className={cn(
          "relative h-56 w-full cursor-pointer transition-transform duration-700",
          "transform-style-preserve-3d",
          isFlipped && "rotate-y-180",
        )}
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front of card */}
        <div
          className="absolute inset-0 rounded-2xl p-6 shadow-2xl"
          style={{
            backfaceVisibility: "hidden",
            background:
              "linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #dc2626 100%)",
          }}
        >
          <div className="flex h-full flex-col justify-between text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                  <HugeiconsIcon icon={Crown03Icon} className="size-6" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wider uppercase opacity-80">
                    Trimio
                  </p>
                  <p className="text-sm font-bold">{planName}</p>
                </div>
              </div>
              {isActive && (
                <div className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  Active
                </div>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-lg font-bold tracking-wide">{memberName}</p>
              <p className="font-mono text-sm opacity-80">
                {memberId.slice(0, 4)} •••• •••• {memberId.slice(-4)}
              </p>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs tracking-wider uppercase opacity-60">
                  Member since
                </p>
                <p className="text-sm font-semibold">
                  {format(memberSince, "MMM yyyy")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs opacity-60">Tap to flip</p>
                <HugeiconsIcon
                  icon={QrCodeIcon}
                  className="ml-auto size-5 opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 size-60 rounded-full bg-white/5" />
        </div>

        {/* Back of card */}
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 shadow-2xl"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="flex h-full flex-col items-center justify-center">
            <div className="rounded-xl bg-white p-3 shadow-lg">
              <QRCodeSVG value={memberId} size={120} />
            </div>
            <p className="mt-4 font-mono text-sm text-white/60">{memberId}</p>
            <p className="mt-1 text-xs text-white/40">
              Show this code at participating barbershops
            </p>
          </div>
        </div>
      </div>

      <p className="text-muted-foreground mt-3 text-center text-xs">
        Tap the card to see your QR code
      </p>
    </div>
  );
}
