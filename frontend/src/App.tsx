import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import './App.css';
import { type Ukko } from './types/game';

function UkkoStats({ ukko }: { ukko: Ukko }) {
	return (
		<div className="ukko-stats">
			<div className="stat-bar">
				<div className="bar-fill hp" style={{width: `${Math.max(0, ukko.currentHealth)}%`}}></div>
				<span className="stat-label">HP: {Math.max(0, Math.floor(ukko.currentHealth))}</span>
			</div>
			<div className="stat-bar">
				<div className="bar-fill stamina" style={{width: `${ukko.currentStamina}%`}}></div>
				<span className="stat-label">STAMINA: {Math.floor(ukko.currentStamina)}</span>
			</div>
		</div>
	);
}

function UkkoHoverInfo({ ukko }: { ukko: Ukko }) {
	return (
		<div className="hover-info">
			<div className={`rarity-${ukko.rarity.toLowerCase()}`}>{ukko.rarity} Ukko</div>
			<div>Age: {ukko.ageInTicks}s</div>
			<div>Heat Resist: {(ukko.heatResist * 100).toFixed(0)}%</div>
			<div>Löyly: {Math.floor(ukko.totalLoylyGenerated)}</div>
		</div>
	);
}

function App() {
    const { loyly, sisu, ukkos, saunas, tick, throwWater, recruitUkko, updateUkko, removeUkko } = useGameStore();

    // THE GAME LOOP
    useEffect(() => {
		const interval = setInterval(() => {
			tick();
		}, 1000); // Ticks every 1 second

		return () => clearInterval(interval);
    }, [tick]);

    const activeUkkos = ukkos.filter(u => u.status !== 'dead');
    const yardUkkos = activeUkkos.filter(u => u.status === 'idle' || u.status === 'cooling_off');
    const deadUkkos = ukkos.filter(u => u.status === 'dead');

    return (
		<div className="game-container">
			{/* HUD */}
			<header className="hud">
				<div className="stat">💨 LÖYLY: {Math.floor(loyly)}</div>
				<div className="stat-title">SAUNA-UKKO</div>
				<div className="stat">💎 SISU: {sisu}</div>
			</header>

			<main className="game-layout">
			
				{/* SAUNA SECTION */}
				<section className="sauna-area">
					<h2>Active Saunas</h2>
					{saunas.map(sauna => {
						const ukkosInSauna = ukkos.filter(u => u.locationId === sauna.id);
						
						return (
							<div key={sauna.id} className="sauna-card">
								<div className="sauna-header">
									<h3>{sauna.name}</h3>
								</div>
								
								{/* Temperature Slider */}
								<div className="temp-control">
									<label>🔥 TEMPERATURE: {Math.floor(sauna.currentHeat)}°C</label>
									<input 
										type="range" 
										min="30" 
										max="200" 
										value={sauna.currentHeat} 
										onChange={(e) => useGameStore.getState().setSaunaHeat(sauna.id, parseInt(e.target.value))}
									/>
								</div>

								{/* SLOTS */}
								<div className="sauna-slots">
									{Array.from({ length: sauna.slots }).map((_, i) => {
										const ukko = ukkosInSauna[i];
										return (
											<div key={i} className={`sauna-slot ${ukko ? 'occupied' : ''} ${ukko?.status === 'fainted' ? 'status-fainted' : ''}`}>
												{ukko ? (
													<>
														<div className="sauna-slot-ukko">
															<span className="ukko-icon-large">{ukko.status === 'fainted' ? '😵' : '🧖'}</span>
															<strong>{ukko.name}</strong>
															<UkkoStats ukko={ukko} />
															<button 
																className="leave-btn"
																onClick={() => updateUkko(ukko.id, { status: 'idle', locationId: null })}
															>
																LEAVE
															</button>
														</div>
														<UkkoHoverInfo ukko={ukko} />
													</>
												) : (
													<span className="empty-msg">EMPTY SLOT</span>
												)}
											</div>
										);
									})}
								</div>

								{/* Cooldown Visual */}
								{(() => {
									const now = Date.now();
									const timeSinceLast = now - sauna.lastWaterThrownAt;
									const cooldownLeft = Math.max(0, (5000 - timeSinceLast) / 1000);
									const isReady = cooldownLeft === 0;

									return (
									<button 
										className={`action-btn ${!isReady ? 'disabled' : ''}`}
										disabled={!isReady}
										onClick={() => throwWater(sauna.id)}
									>
										{isReady ? 'THROW WATER 💧' : `REHEATING... (${cooldownLeft.toFixed(1)}s)`}
									</button>
									);
								})()}
								
								{sauna.loylyTicksLeft > 0 && (
									<div className="steam-indicator">💨 STEAMING ACTIVELY!</div>
								)}
							</div>
						);
					})}

					<div className="recruitment-zone">
						<h3>Public Sauna Recruitment</h3>
						<button onClick={() => recruitUkko({ name: "Ukko " + (ukkos.length + 1), rarity: Math.random() > 0.8 ? 'Rare' : 'Common' })}>
							WAIT FOR VOLUNTEER (FREE)
						</button>
					</div>
				</section>

				{/* UKKO LIST (THE YARD) */}
				<section className="ukko-area">
					<h2>The Yard (Idle & Cooling)</h2>
					<div className="ukko-grid">
						{yardUkkos.map(ukko => (
							<div key={ukko.id} className={`ukko-card status-${ukko.status}`}>
								<div className="ukko-header">
									<strong>{ukko.name}</strong> 
									<span className={`rarity-${ukko.rarity.toLowerCase()}`}>{ukko.rarity}</span>
								</div>
							
								<UkkoStats ukko={ukko} />
								<UkkoHoverInfo ukko={ukko} />

								<div className="ukko-actions" style={{marginTop: '10px'}}>
									<button 
										disabled={saunas[0].slots <= ukkos.filter(u => u.locationId === saunas[0].id).length}
										onClick={() => updateUkko(ukko.id, { 
											status: 'in_sauna',
											locationId: saunas[0].id
										})}
									>
										MOVE TO SAUNA
									</button>
								</div>
							</div>
						))}
						{yardUkkos.length === 0 && <p className="empty-msg">No idle Ukkos. Everyone is sweating or dead!</p>}
					</div>

					{deadUkkos.length > 0 && (
						<div className="graveyard">
							<h2>The Graveyard (RIP)</h2>
							<div className="ukko-grid">
								{deadUkkos.map(ukko => (
									<div key={ukko.id} className="ukko-card status-dead">
										<div className="ukko-header">
											<strong>{ukko.name}</strong>
											<span>{Math.floor(ukko.totalLoylyGenerated)} Löyly</span>
										</div>
										<button className="claim-btn" onClick={() => removeUkko(ukko.id)}>BURY & CLAIM HONOR</button>
									</div>
								))}
							</div>
						</div>
					)}
				</section>

			</main>
		</div>	
    );
}

export default App;