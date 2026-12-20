interface AdSlotProps {
  slotLabel?: string;
}

export function AdSlot({ slotLabel = 'Ad Space (Responsive)' }: AdSlotProps) {
  return (
    <aside
      aria-label="Advertisement slot"
      className="no-print my-10 flex h-[100px] w-full items-center justify-center rounded-2xl border border-dashed border-[#DAD7CE] bg-[#F3F1EC]/55 px-4 text-center"
    >
      <span className="text-xs font-medium tracking-wide text-[#9CA3AF]">{slotLabel}</span>
    </aside>
  );
}
