/** Floor with worn pixel texture */
export function Floor() {
    return (
        <div className="absolute bottom-0 left-0 right-0 h-16 overflow-hidden">
            <div className="absolute inset-0" style={{
                backgroundImage: `repeating-linear-gradient(
                    90deg,
                    #1e0e04 0px, #1e0e04 36px,
                    #180b03 36px, #180b03 40px,
                    #1e0e04 40px, #1e0e04 78px,
                    #140903 78px, #140903 80px
                )`,
            }}>
                {/* Floor grain */}
                <div className="absolute inset-0 opacity-15" style={{
                    backgroundImage: `repeating-linear-gradient(180deg,
                        transparent 0, transparent 10px,
                        rgba(0,0,0,0.4) 10px, rgba(0,0,0,0.4) 11px
                    )`,
                }} />
            </div>
            {/* Floor shadow from benches */}
            <div className="absolute top-0 left-0 right-0 h-4" style={{
                background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 100%)',
            }} />
        </div>
    );
}
