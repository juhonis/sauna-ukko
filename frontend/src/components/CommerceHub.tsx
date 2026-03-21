import { useState } from "react";
import { PublicSauna } from "./PublicSauna";
import { SaunaShop } from "./SaunaShop";
import { SpecialStructures } from "./SpecialStructures";
import { HenkiUpgrades } from "./HenkiUpgrades";
import { MaineShop } from "./MaineShop";
import { useGameStore } from '../store/useGameStore';

export default function CommerceHub() {
  const [activeTab, setActiveTab] = useState("shop");
  const { saunas, ukkos, buriedUkkos, specialBuildings } = useGameStore();

  const hasDeadUkko = ukkos.some(u => u.status === 'dead');
  const hasSpa = specialBuildings.some(sb => sb.blueprintKey === 'THE_SPA');

  //console.log(buriedUkkos.length)
  const tabs = [
    { id: "shop", label: "Sauna Shop" },
    { id: "public", label: "Public Sauna" },
    ...(hasDeadUkko || buriedUkkos.length !== 0 ? [{ id: "special", label: "Special Buildings" }] : []),
    ...(hasSpa ? [{ id: "maine", label: "Village Office" }] : []),
    ...(Array.isArray(buriedUkkos) && buriedUkkos.length >= 500 ? [{ id: "henki", label: "Henki Upgrades" }] : []),
  ];

	// one line to test 500 buried ukkos
	//gameStore.setState({ buriedUkkos: Array.from({length: 501}, (_, i) => ({id: `test-${i}`, name: `Test ${i}`})) })

	return (
		<section className="w-full h-full flex flex-col bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 min-h-0">
			{/* Tabs */}
			<div className="flex border-b border-stone-800 gap-3 mb-2 px-1 flex-shrink-0">
				{tabs.map((tab) => {
					const isActive = activeTab === tab.id;
					const showTooltip = tab.id === "shop" && saunas.length === 0;
					const showSpecialTooltip = tab.id === "special" && hasDeadUkko;

					return (
						<div key={tab.id} className="relative">
							{showTooltip && (
								<div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
									<div className="flex flex-col items-center">
										<div className="px-3 py-2 bg-amber-600 border-2 border-amber-400 rounded shadow-xl animate-pulse">
											<p className="text-[10px] font-black text-white uppercase whitespace-nowrap">
												Buy your first sauna!
											</p>
										</div>
										<div className="w-2 h-2 bg-amber-500 rotate-45 transform -translate-y-1" />
									</div>
								</div>
							)}
							{showSpecialTooltip && (
								<div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
									<div className="flex flex-col items-center">
										<div className="px-3 py-2 bg-purple-600 border-2 border-purple-400 rounded shadow-xl animate-pulse">
											<p className="text-[10px] font-black text-white uppercase whitespace-nowrap">
												You need something for dead Ukko
											</p>
										</div>
										<div className="w-2 h-2 bg-purple-500 rotate-45 transform -translate-y-1" />
									</div>
								</div>
							)}
							<button
								key={tab.id}
								onClick={() => setActiveTab(tab.id)}
								className={`pb-1 text-[9px] font-black uppercase tracking-widest transition-colors
									${
										isActive
											? "border-b-2 border-amber-500 text-amber-400"
											: "text-stone-600 hover:text-stone-400"
									}
								`}
							>
								{tab.label}
							</button>
						</div>
					);
				})}
			</div>
            
            {/* Content Area */}
            <div className="flex-1 overflow-y-auto min-h-0">
                <div className="flex items-center justify-center min-h-full border-stone-800/50">
                    <div className="origin-top w-full">
        {activeTab === "public" && <PublicSauna />}
        {activeTab === "shop" && <SaunaShop />}
        {activeTab === "special" && <SpecialStructures />}
        {activeTab === "maine" && <MaineShop />}
        {activeTab === "henki" && <HenkiUpgrades />}
        {activeTab === "items" && <div>Item Shop coming soon maybe</div>}
        {activeTab === "sisu" && <div>Sisu Tree coming soon bigger maybe </div>}
                    </div>
                </div>
            </div>
        </section>
    );
}