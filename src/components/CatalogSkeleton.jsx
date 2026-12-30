import React from 'react';

export function CatalogSkeleton() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col">
      <div className="border-b border-[#E5E5E5] px-4 py-3 space-y-3 animate-pulse">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EBEBEB]" />
            <div className="space-y-1.5">
              <div className="w-40 h-4 rounded bg-[#EBEBEB]" />
              <div className="w-28 h-3 rounded bg-[#F2F2F2]" />
            </div>
          </div>
          <div className="flex gap-1.5">
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F2]" />
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F2]" />
          </div>
        </div>
        <div className="max-w-3xl mx-auto flex gap-2 overflow-hidden">
          <div className="w-16 h-8 rounded-full bg-[#EBEBEB]" />
          <div className="w-24 h-8 rounded-full bg-[#F2F2F2]" />
          <div className="w-28 h-8 rounded-full bg-[#F2F2F2]" />
          <div className="w-20 h-8 rounded-full bg-[#F2F2F2]" />
        </div>
      </div>

      <div className="max-w-3xl w-full mx-auto px-4 pt-4 space-y-3 animate-pulse">
        <div className="w-32 h-4 rounded bg-[#EBEBEB]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="p-3.5 rounded-2xl border border-[#E5E5E5] flex justify-between gap-3"
            >
              <div className="flex-1 space-y-2">
                <div className="w-3/4 h-4 rounded bg-[#EBEBEB]" />
                <div className="w-full h-3 rounded bg-[#F2F2F2]" />
                <div className="w-2/3 h-3 rounded bg-[#F2F2F2]" />
                <div className="pt-2 w-24 h-4 rounded bg-[#EBEBEB]" />
              </div>
              <div className="w-20 h-20 rounded-xl bg-[#F2F2F2] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
