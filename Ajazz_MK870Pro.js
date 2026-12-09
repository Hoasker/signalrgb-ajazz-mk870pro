const REPORT_SIZE = 64;
const HEADER_SIZE = 8;
const CHUNK_SIZE = REPORT_SIZE - HEADER_SIZE;
const CMD_STREAM = 0x32;
const DEFAULT_FORCED_COLOR = "#009bde";
const DEFAULT_SHUTDOWN_COLOR = "#000000";

const KEY_TABLE = [
	["Esc", 0, 0, 0, 0, 1], ["F1", 1, 1, 0, 2, 1], ["F2", 2, 2, 0, 3, 1], ["F3", 3, 3, 0, 4, 1], ["F4", 4, 4, 0, 5, 1],
	["F5", 5, 5, 0, 6.5, 1], ["F6", 6, 6, 0, 7.5, 1], ["F7", 7, 7, 0, 8.5, 1], ["F8", 8, 8, 0, 9.5, 1],
	["F9", 9, 9, 0, 11, 1], ["F10", 10, 10, 0, 12, 1], ["F11", 11, 11, 0, 13, 1], ["F12", 12, 12, 0, 14, 1],
	["Print Screen", 99, 14, 0, 15.25, 1], ["Scroll Lock", 100, 15, 0, 16.25, 1], ["Pause Break", 102, 16, 0, 17.25, 1],

	["`", 16, 0, 1, 0, 1], ["1", 17, 1, 1, 1, 1], ["2", 18, 2, 1, 2, 1], ["3", 19, 3, 1, 3, 1], ["4", 20, 4, 1, 4, 1],
	["5", 21, 5, 1, 5, 1], ["6", 22, 6, 1, 6, 1], ["7", 23, 7, 1, 7, 1], ["8", 24, 8, 1, 8, 1], ["9", 25, 9, 1, 9, 1],
	["0", 26, 10, 1, 10, 1], ["-", 27, 11, 1, 11, 1], ["=", 28, 12, 1, 12, 1], ["Backspace", 92, 13, 1, 13, 2],
	["Insert", 103, 14, 1, 15.25, 1], ["Home", 104, 15, 1, 16.25, 1], ["Page Up", 105, 16, 1, 17.25, 1],

	["Tab", 32, 0, 2, 0, 1.5], ["Q", 33, 1, 2, 1.5, 1], ["W", 34, 2, 2, 2.5, 1], ["E", 35, 3, 2, 3.5, 1], ["R", 36, 4, 2, 4.5, 1],
	["T", 37, 5, 2, 5.5, 1], ["Y", 38, 6, 2, 6.5, 1], ["U", 39, 7, 2, 7.5, 1], ["I", 40, 8, 2, 8.5, 1], ["O", 41, 9, 2, 9.5, 1],
	["P", 42, 10, 2, 10.5, 1], ["[", 43, 11, 2, 11.5, 1], ["]", 44, 12, 2, 12.5, 1], ["\\", 60, 13, 2, 13.5, 1.5],
	["Del", 106, 14, 2, 15.25, 1], ["End", 107, 15, 2, 16.25, 1], ["Page Down", 108, 16, 2, 17.25, 1],

	["Caps Lock", 48, 0, 3, 0, 1.75], ["A", 49, 1, 3, 1.75, 1], ["S", 50, 2, 3, 2.75, 1], ["D", 51, 3, 3, 3.75, 1],
	["F", 52, 4, 3, 4.75, 1], ["G", 53, 5, 3, 5.75, 1], ["H", 54, 6, 3, 6.75, 1], ["J", 55, 7, 3, 7.75, 1],
	["K", 56, 8, 3, 8.75, 1], ["L", 57, 9, 3, 9.75, 1], [";", 58, 10, 3, 10.75, 1], ["'", 59, 11, 3, 11.75, 1],
	["Enter", 76, 13, 3, 12.75, 2.25],

	["Left Shift", 64, 0, 4, 0, 2.25], ["Z", 65, 1, 4, 2.25, 1], ["X", 66, 2, 4, 3.25, 1], ["C", 67, 3, 4, 4.25, 1],
	["V", 68, 4, 4, 5.25, 1], ["B", 69, 5, 4, 6.25, 1], ["N", 70, 6, 4, 7.25, 1], ["M", 71, 7, 4, 8.25, 1],
	[",", 72, 8, 4, 9.25, 1], [".", 73, 9, 4, 10.25, 1], ["/", 74, 10, 4, 11.25, 1], ["Right Shift", 75, 12, 4, 12.25, 2.75],
	["Up Arrow", 90, 15, 4, 16.25, 1],

	["Left Ctrl", 80, 0, 5, 0, 1.25], ["Left Win", 81, 1, 5, 1.25, 1.25], ["Left Alt", 82, 2, 5, 2.5, 1.25],
	["Space", 83, 6, 5, 3.75, 6.25], ["Right Alt", 84, 10, 5, 10, 1.25], ["Fn", 85, 11, 5, 11.25, 1.25],
	["Menu", 86, 12, 5, 12.5, 1.25], ["Right Ctrl", 87, 13, 5, 13.75, 1.25],
	["Left Arrow", 88, 14, 5, 15.25, 1], ["Down Arrow", 89, 15, 5, 16.25, 1], ["Right Arrow", 91, 16, 5, 17.25, 1],
];

const CELLS_PER_KEY = 8;
const PHYSICAL_ROW_TOP = [0, 1.5, 2.5, 3.5, 4.5, 5.5];

export const KEYS = KEY_TABLE.map(([name, led, x, row, left, width]) => ({
	name,
	led,
	compact: [CELLS_PER_KEY * x + CELLS_PER_KEY / 2, CELLS_PER_KEY * row + CELLS_PER_KEY / 2],
	physical: [CELLS_PER_KEY * (left + width / 2), CELLS_PER_KEY * (PHYSICAL_ROW_TOP[row] + 0.5)],
}));

export const LAYOUTS = {
	Physical: { size: [18.25 * CELLS_PER_KEY, 6.5 * CELLS_PER_KEY], positions: KEYS.map(k => k.physical) },
	Compact: { size: [17 * CELLS_PER_KEY, 6 * CELLS_PER_KEY], positions: KEYS.map(k => k.compact) },
};

const toByte = v => Math.min(255, Math.max(0, Math.round(v)));

export function buildFramePackets(colors) {
	const data = [];
	KEYS.forEach((key, i) => {
		const [r, g, b] = colors[i];
		data.push(key.led, toByte(r), toByte(g), toByte(b));
	});

	const packets = [];
	for (let addr = 0; addr < data.length; addr += CHUNK_SIZE) {
		const chunk = data.slice(addr, addr + CHUNK_SIZE);
		const last = addr + CHUNK_SIZE >= data.length ? 1 : 0;
		const packet = new Array(REPORT_SIZE + 1).fill(0);
		packet.splice(0, HEADER_SIZE + 1, 0x00, 0xAA, CMD_STREAM, chunk.length, addr & 0xFF, (addr >> 8) & 0xFF, 0x00, last, 0x00);
		packet.splice(HEADER_SIZE + 1, chunk.length, ...chunk);
		packets.push(packet);
	}
	return packets;
}

export function Name() { return "Ajazz MK870 Pro"; }
export function VendorId() { return 0x0C45; }
export function ProductId() { return 0x8802; }
export function Publisher() { return "Hoasker"; }
export function DeviceType() { return "keyboard"; }
export function Size() { return currentLayout().size; }
export function DefaultPosition() { return [10, 100]; }
export function DefaultScale() { return 1.0; }
export function ImageUrl() { return "https://raw.githubusercontent.com/Hoasker/signalrgb-ajazz-mk870pro/main/Ajazz_MK870Pro.png"; }

export function ControllableParameters() {
	return [
		{ property: "shutdownColor", group: "lighting", label: "Shutdown Color", min: "0", max: "360", type: "color", default: DEFAULT_SHUTDOWN_COLOR },
		{ property: "LightingMode", group: "lighting", label: "Lighting Mode", type: "combobox", values: ["Canvas", "Forced"], default: "Canvas" },
		{ property: "forcedColor", group: "lighting", label: "Forced Color", min: "0", max: "360", type: "color", default: DEFAULT_FORCED_COLOR },
		{ property: "keyboardBrightness", group: "lighting", label: "Brightness", step: "1", type: "number", min: "0", max: "100", default: "100" },
		{ property: "keyLayout", group: "layout", label: "Key Layout", type: "combobox", values: ["Physical", "Compact"], default: "Physical" },
		{ property: "whiteBalanceRed", group: "color", label: "White Balance Red", step: "1", type: "number", min: "0", max: "100", default: "100" },
		{ property: "whiteBalanceGreen", group: "color", label: "White Balance Green", step: "1", type: "number", min: "0", max: "100", default: "100" },
		{ property: "whiteBalanceBlue", group: "color", label: "White Balance Blue", step: "1", type: "number", min: "0", max: "100", default: "100" },
	];
}

const LED_NAMES = KEYS.map(k => k.name);
export function LedNames() { return LED_NAMES; }
export function LedPositions() { return currentLayout().positions; }

export function Validate(endpoint) {
	return endpoint.usage_page === 0xFF68;
}

export function Initialize() {
	onkeyLayoutChanged();
}

export function onkeyLayoutChanged() {
	const layout = currentLayout();
	device.setSize(layout.size);
	device.setControllableLeds(LED_NAMES, layout.positions);
}

function currentLayout() {
	const name = typeof keyLayout === "undefined" ? "Physical" : keyLayout;
	return Object.prototype.hasOwnProperty.call(LAYOUTS, name) ? LAYOUTS[name] : LAYOUTS.Physical;
}

function percent(value) {
	if (value === undefined || value === null || String(value).trim() === "") return 1;
	const n = Number(value);
	return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : 1;
}

function channelScales() {
	const brightness = percent(typeof keyboardBrightness === "undefined" ? undefined : keyboardBrightness);
	return [
		brightness * percent(typeof whiteBalanceRed === "undefined" ? undefined : whiteBalanceRed),
		brightness * percent(typeof whiteBalanceGreen === "undefined" ? undefined : whiteBalanceGreen),
		brightness * percent(typeof whiteBalanceBlue === "undefined" ? undefined : whiteBalanceBlue),
	];
}

export function Render() {
	if (typeof LightingMode !== "undefined" && LightingMode === "Forced") {
		sendColor(typeof forcedColor === "undefined" ? DEFAULT_FORCED_COLOR : forcedColor);
	} else {
		sendColors(currentLayout().positions.map(([x, y]) => device.color(x, y)));
	}
}

export function Shutdown(SystemSuspending) {
	sendColor(typeof shutdownColor === "undefined" ? DEFAULT_SHUTDOWN_COLOR : shutdownColor);
}

function sendColor(hex) {
	const rgb = hexToRgb(hex);
	sendColors(KEYS.map(() => rgb));
}

function sendColors(colors) {
	const [sr, sg, sb] = channelScales();
	const adjusted = colors.map(([r, g, b]) => [r * sr, g * sg, b * sb]);
	for (const packet of buildFramePackets(adjusted)) {
		device.write(packet, REPORT_SIZE + 1);
		device.read([0x00], REPORT_SIZE + 1, 10);
	}
}

function hexToRgb(hex) {
	const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "");
	return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 0, 0];
}
