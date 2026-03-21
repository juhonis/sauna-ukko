import { HenkiAltar } from './HenkiAltar';

export function HenkiUpgrades() {
  return (
    <div className="w-full min-h-full flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Henki Altar - Main Upgrade */}
        <HenkiAltar />

        {/* Future Henki upgrades can be added here */}
        <div className="text-center py-8 border-2 border-dashed border-purple-800/30 rounded-lg">
          <p className="text-[10px] text-purple-400/50 uppercase tracking-widest">
            More Henki upgrades coming soon...
          </p>
        </div>
      </div>
    </div>
  );
}
