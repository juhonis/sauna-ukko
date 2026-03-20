import { useState } from "react";
import { PublicSauna } from "./PublicSauna";
import { SaunaShop } from "./SaunaShop";

export default function CommerceHub() {
    const [activeTab, setActiveTab] = useState("public");

    const tabs = [
        { id: "shop", label: "Sauna Shop" },
        { id: "public", label: "Public Sauna" },
        //{ id: "items", label: "Item Shop" },
        //{ id: "sisu", label: "Sisu Tree" },
    ];

    return (
        <section className="w-full h-full flex flex-col bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 min-h-0">
            {/* Tabs */}
            <div className="flex border-b border-stone-800 gap-3 mb-2 px-1 flex-shrink-0">
                {tabs.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                    <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-1 text-[9px] font-black uppercase tracking-widest transition-colors
                        ${
                        isActive
                            ? "border-b-2 border-amber-500 text-amber-400"
                            : "text-stone-600 hover:text-stone-400"
                        }`}
                    >
                    {tab.label}
                    </button>
                );
                })}
            </div>
            
            {/* Content Area */}
            <div className="flex-1 overflow-y-auto min-h-0">
                <div className="flex items-center justify-center min-h-full border-stone-800/50">
                    <div className="origin-top w-full">
                        {activeTab === "shop" && <SaunaShop />}
                        {activeTab === "public" && <PublicSauna />}
                        {activeTab === "items" && <div>Item Shop coming soon maybe</div>}
                        {activeTab === "sisu" && <div>Sisu Tree coming soon bigger maybe </div>}
                    </div>
                </div>
            </div>
        </section>
    );
}