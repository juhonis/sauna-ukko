import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import './App.css';

function App() {
    const { loyly, sisu, ukkos, saunas, tick, throwWater, recruitUkko, updateUkko } = useGameStore();

    // THE GAME LOOP
    useEffect(() => {
		const interval = setInterval(() => {
			tick();
		}, 1000); // Ticks every 1 second

		return () => clearInterval(interval);
    }, [tick]);

    return (
		<div className="game-container">
			{/* HUD */}
			<header className="hud">
				<div className="stat">💨 Löyly: {Math.floor(loyly)}</div>
				<div className="stat">💎 Sisu: {sisu}</div>
			</header>

			<main className="game-layout">
			
				{/* SAUNA SECTION */}
				<section className="sauna-area">
					<h2>Your Saunas</h2>
					{saunas.map(sauna => (
						<div key={sauna.id} className="sauna-card">
							<h3>{sauna.name}</h3>
							
							{/* Temperature Slider */}
							<div className="temp-control">
								<label>Temperature: {Math.floor(sauna.currentHeat)}°C</label>
								<input 
									type="range" 
									min="30" 
									max="200" 
									value={sauna.currentHeat} 
									onChange={(e) => useGameStore.getState().setSaunaHeat(sauna.id, parseInt(e.target.value))}
								/>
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
									{isReady ? 'Throw Water 💧' : `Waiting... (${cooldownLeft.toFixed(1)}s)`}
								</button>
								);
							})()}
							
							{sauna.loylyTicksLeft > 0 && (
								<div className="steam-indicator">💨 Steam Active! ({sauna.loylyTicksLeft})</div>
							)}
						</div>
					))}

					<div className="recruitment-zone">
						<button onClick={() => recruitUkko({ name: "Pekka", rarity: 'Common' })}>
							Hire Random Ukko (Free for now)
						</button>
					</div>
				</section>

				{/* UKKO LIST */}
				<section className="ukko-area">
					<h2>The Ukkos</h2>
					<div className="ukko-grid">
						{ukkos.map(ukko => (
							<div key={ukko.id} className={`ukko-card status-${ukko.status}`}>
								<div className="ukko-header">
									<strong>{ukko.name}</strong> 
									<span className={`rarity-${ukko.rarity.toLowerCase()}`}>{ukko.rarity}</span>
								</div>
							
								<div className="ukko-stats">
									<div className="stat-bar">
										HP: {Math.max(0, Math.floor(ukko.currentHealth))}
										<div className="bar-fill hp" style={{width: `${ukko.currentHealth}%`}}></div>
									</div>
									<div className="stat-bar">
										Stamina: {Math.floor(ukko.currentStamina)}
										<div className="bar-fill stamina" style={{width: `${ukko.currentStamina}%`}}></div>
									</div>
								</div>

								<div className="ukko-info">
									Age: {ukko.ageInTicks}s | Status: {ukko.status}
								</div>

								<div className="ukko-info">
									Löyly Generated: {Math.floor(ukko.totalLoylyGenerated)}
								</div>

								{ukko.status == 'dead' ? (
									<button 
										className="claim-btn"
										onClick={() => useGameStore.getState().removeUkko(ukko.id)}
									>
										Bury Ukko (Clear Slot)
									</button>
								) : (
									<button onClick={() => useGameStore.getState().updateUkko(ukko.id, { 
										status: ukko.status === 'in_sauna' ? 'idle' : 'in_sauna',
										locationId: ukko.status === 'in_sauna' ? null : saunas[0].id
									})}>
										{ukko.status === 'in_sauna' ? 'Leave Sauna' : 'Enter Sauna'}
									</button>
								)}
							</div>
						))}
						{ukkos.length === 0 && <p>No Ukkos hired yet. Check the Public Sauna!</p>}
					</div>
				</section>

			</main>
		</div>	
    );
}

export default App;