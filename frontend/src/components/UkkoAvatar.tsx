// src/components/UkkoAvatar.tsx
import { useMemo } from "react";
import { type UkkoAppearance, type UkkoStatus } from "../types/game";
import {
	SKIN_PALETTES,
	HAIR_COLORS,
	TOWEL_COLORS,
	HAIR_STYLES,
	FACE_BASE,
	BODY_NORMAL,
	BODY_STOCKY,
	EXPR,
	ACC,
} from "../engine/appearanceData";

function buildGrid(app: UkkoAppearance, expression: string) {
	const skin = SKIN_PALETTES[app.skinKey] || SKIN_PALETTES.medium;
	const hair = HAIR_COLORS[app.hairKey] || HAIR_COLORS.brown;
	const towel = TOWEL_COLORS[app.towelKey] || TOWEL_COLORS.white;
	const body = app.bodyType === "stocky" ? BODY_STOCKY : BODY_NORMAL;
	const expr = EXPR[expression] || EXPR.neutral;
	const overlays = ACC[app.accessory] || [];

	const T: any = {
		s: skin.S,
		sl: skin.Sl,
		sd: skin.Sd,
		ss: skin.Ss,
		sb: skin.Sb,
		d: skin.Sd,
		n: skin.Sd,
		th: towel.Th,
		tw: towel.Tw,
		tg: towel.Tg,
		ts: towel.Ts,
		ew: "#f5f0e8",
		e: "#0d0500",
		wh: "#ffffff",
		rk: "#e05540",
		rh: "#ff7055",
		lp: "#c06040",
		lpo: "#e07050",
	};

	const R = (t: any) => {
		if (!t || t === 0) return null;
		if (t === 1) return hair.H;
		if (t === "l") return hair.Hl;
		return T[t] || null;
	};

	const grid = Array.from({ length: 24 }, () => Array(16).fill(null));

	// 1. Hair
	if (app.hairStyle !== "bald") {
		(HAIR_STYLES[app.hairStyle] || HAIR_STYLES.short).forEach(
			(row: any[], ri: number) =>
				row.forEach((tok, ci) => {
					const c = R(tok);
					if (c) grid[ri][ci] = c;
				}),
		);
	}
	// 2. Face
	FACE_BASE.forEach((row, fi) => {
		if (!row) return;
		row.forEach((tok, ci) => {
			const c = R(tok);
			if (c) grid[fi + 4][ci] = c;
		});
	});
	// 3. Expressions
	[
		[expr.r6, 6],
		[expr.r7, 7],
		[expr.r9, 9],
	].forEach(([row, ri]: any) =>
		row.forEach((tok: any, ci: number) => {
			const c = R(tok);
			if (c) grid[ri][ci] = c;
		}),
	);
	// 4. Body
	body.forEach((row: any[], bi: number) =>
		row.forEach((tok, ci) => {
			const c = R(tok);
			if (c) grid[bi + 11][ci] = c;
		}),
	);
	// 5. Accessories
	overlays.forEach(({ r: ri, px }: any) =>
		px.forEach((col: any, ci: number) => {
			if (col) grid[ri][ci] = col;
		}),
	);

	return grid;
}

interface UkkoAvatarProps {
	appearance: UkkoAppearance;
	status: UkkoStatus;
	currentHeat?: number;
	size?: number;
	className?: string;
}

export function UkkoAvatar({
	appearance,
	status,
	currentHeat = 30,
	size = 4,
	className = "",
}: UkkoAvatarProps) {
	const expression = useMemo(() => {
		if (status === "dead") return "dead";
		if (status === "fainted") return "fainted";
		if (status === "cooling_off") return "blissful";
		if (status === "in_sauna") {
			if (currentHeat > 100) return "suffering";
			if (currentHeat > 70) return "blissful";
			return "happy";
		}
		return "neutral";
	}, [status, currentHeat]);

	const grid = useMemo(
		() => buildGrid(appearance, expression),
		[appearance, expression],
	);
	const showSteam = ["blissful", "suffering"].includes(expression);
	const showSweat = expression === "suffering";

	const isFainted = status === "fainted";
	const isDead = status === "dead";

	return (
		<div
			className={`relative inline-block select-none pointer-events-none ${className}`}
			style={{ imageRendering: "pixelated", lineHeight: 0 }}
		>
			{showSteam && (
				<>
					<div
						className="absolute -top-4 left-2 w-2 h-2 rounded-full bg-white/20 animate-steam"
						style={{ animationDelay: "0s" }}
					/>
					<div
						className="absolute -top-6 left-6 w-3 h-3 rounded-full bg-white/20 animate-steam"
						style={{ animationDelay: "0.5s" }}
					/>
					<div
						className="absolute -top-3 left-10 w-2 h-2 rounded-full bg-white/20 animate-steam"
						style={{ animationDelay: "1s" }}
					/>
				</>
			)}
			<div
				className={`flex flex-col transition-all duration-700 origin-center ${isFainted || isDead ? "rotate-90 translate-y-1" : ""} ${isDead ? "grayscale opacity-60" : ""}`}
			>
				{grid.map((row, ri) => (
					<div key={ri} className="flex">
						{row.map((color, ci) => (
							<div
								key={ci}
								style={{
									width: size,
									height: size,
									backgroundColor: color || "transparent",
									flexShrink: 0,
								}}
							/>
						))}
					</div>
				))}
			</div>
			{showSweat && !isFainted && !isDead && (
				<div className="absolute top-4 left-0 right-0 h-full overflow-hidden pointer-events-none">
					<div className="absolute top-0 left-2 w-0.5 h-2 bg-blue-300/60 rounded-full animate-sweat" />
					<div
						className="absolute top-2 right-4 w-0.5 h-2 bg-blue-300/60 rounded-full animate-sweat"
						style={{ animationDelay: "0.8s" }}
					/>
				</div>
			)}
			<style>{`
			@keyframes animate-steam {
			0% { transform: translateY(0) scale(1); opacity: 0.4; }
			100% { transform: translateY(-20px) scale(2); opacity: 0; }
			}
			@keyframes animate-sweat {
			0% { transform: translateY(0); opacity: 0.8; }
			100% { transform: translateY(40px); opacity: 0; }
			}
			.animate-steam { animation: animate-steam 2s ease-out infinite; }
			.animate-sweat { animation: animate-sweat 1.5s ease-in infinite; }
		`}</style>
		</div>
	);
}
