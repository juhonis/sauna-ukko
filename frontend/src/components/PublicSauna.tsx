import { useGameStore } from '../store/useGameStore';

export function PublicSauna() {
    const { draftBoard, refreshDraft, claimDraftUkko, sisu } = useGameStore();

    return (
        <div className="public-sauna-panel">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Public Sauna (Draft)</h2>
                <div className="flex gap-2">
                    <button onClick={() => refreshDraft('Volunteer')} className="btn-sm">Free Refresh</button>
                    <button onClick={() => refreshDraft('Hero')} className="btn-sm" disabled={sisu < 5}>Hero Refresh (5 Sisu)</button>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {draftBoard.length > 0 ? (
                    draftBoard.map((ukko, i) => (
                        <div key={ukko.id} className={`draft-card rarity-${ukko.rarity.toLowerCase()}`}>
                            <h4>{ukko.name}</h4>
                            <p className="text-xs uppercase">{ukko.rarity}</p>
                            <div className="mt-2 text-xs">
                                <div>Heat Res: {(ukko.heatResist * 100).toFixed(0)}%</div>
                                <div>Life: {ukko.lifeExpectancy}s</div>
                            </div>
                            <button 
                                onClick={() => claimDraftUkko(i)}
                                className="w-full mt-3 bg-green-800 text-white py-1 hover:bg-green-700"
                            >
                                RECRUIT
                            </button>
                        </div>
                    ))
                ) : (
                <div className="col-span-3 py-10 text-center border-2 border-dashed border-stone-600">
                    No Ukkos currently visiting. Refresh the board!
                </div>
                )}
            </div>
        </div>
    );
}