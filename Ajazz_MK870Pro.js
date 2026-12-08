const REPORT_SIZE = 64;
const HEADER_SIZE = 8;
const CHUNK_SIZE = REPORT_SIZE - HEADER_SIZE;
const CMD_STREAM = 0x32;

const KEY_TABLE = [
	["Esc", 0, 0, 0], ["F1", 1, 1, 0], ["F2", 2, 2, 0], ["F3", 3, 3, 0], ["F4", 4, 4, 0],
	["F5", 5, 5, 0], ["F6", 6, 6, 0], ["F7", 7, 7, 0], ["F8", 8, 8, 0], ["F9", 9, 9, 0],
	["F10", 10, 10, 0], ["F11", 11, 11, 0], ["F12", 12, 12, 0],
	["Print Screen", 99, 14, 0], ["Scroll Lock", 100, 15, 0], ["Pause Break", 102, 16, 0],

	["`", 16, 0, 1], ["1", 17, 1, 1], ["2", 18, 2, 1], ["3", 19, 3, 1], ["4", 20, 4, 1],
	["5", 21, 5, 1], ["6", 22, 6, 1], ["7", 23, 7, 1], ["8", 24, 8, 1], ["9", 25, 9, 1],
	["0", 26, 10, 1], ["-", 27, 11, 1], ["=", 28, 12, 1], ["Backspace", 92, 13, 1],
	["Insert", 103, 14, 1], ["Home", 104, 15, 1], ["Page Up", 105, 16, 1],

	["Tab", 32, 0, 2], ["Q", 33, 1, 2], ["W", 34, 2, 2], ["E", 35, 3, 2], ["R", 36, 4, 2],
	["T", 37, 5, 2], ["Y", 38, 6, 2], ["U", 39, 7, 2], ["I", 40, 8, 2], ["O", 41, 9, 2],
	["P", 42, 10, 2], ["[", 43, 11, 2], ["]", 44, 12, 2], ["\\", 60, 13, 2],
	["Del", 106, 14, 2], ["End", 107, 15, 2], ["Page Down", 108, 16, 2],

	["Caps Lock", 48, 0, 3], ["A", 49, 1, 3], ["S", 50, 2, 3], ["D", 51, 3, 3], ["F", 52, 4, 3],
	["G", 53, 5, 3], ["H", 54, 6, 3], ["J", 55, 7, 3], ["K", 56, 8, 3], ["L", 57, 9, 3],
	[";", 58, 10, 3], ["'", 59, 11, 3], ["Enter", 76, 13, 3],

	["Left Shift", 64, 0, 4], ["Z", 65, 1, 4], ["X", 66, 2, 4], ["C", 67, 3, 4], ["V", 68, 4, 4],
	["B", 69, 5, 4], ["N", 70, 6, 4], ["M", 71, 7, 4], [",", 72, 8, 4], [".", 73, 9, 4],
	["/", 74, 10, 4], ["Right Shift", 75, 12, 4], ["Up Arrow", 90, 15, 4],

	["Left Ctrl", 80, 0, 5], ["Left Win", 81, 1, 5], ["Left Alt", 82, 2, 5], ["Space", 83, 6, 5],
	["Right Alt", 84, 10, 5], ["Fn", 85, 11, 5], ["Menu", 86, 12, 5], ["Right Ctrl", 87, 13, 5],
	["Left Arrow", 88, 14, 5], ["Down Arrow", 89, 15, 5], ["Right Arrow", 91, 16, 5],
];

export const KEYS = KEY_TABLE.map(([name, led, x, y]) => ({ name, led, pos: [x, y] }));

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
export function Size() { return [17, 6]; }
export function DefaultPosition() { return [10, 100]; }
export function DefaultScale() { return 8.0; }
export function ImageUrl() { return "https://raw.githubusercontent.com/Hoasker/signalrgb-ajazz-mk870pro/main/Ajazz_MK870Pro.png"; }

export function ControllableParameters() {
	return [
		{ property: "shutdownColor", group: "lighting", label: "Shutdown Color", min: "0", max: "360", type: "color", default: "#000000" },
		{ property: "LightingMode", group: "lighting", label: "Lighting Mode", type: "combobox", values: ["Canvas", "Forced"], default: "Canvas" },
		{ property: "forcedColor", group: "lighting", label: "Forced Color", min: "0", max: "360", type: "color", default: "#009bde" },
	];
}

const LED_NAMES = KEYS.map(k => k.name);
const LED_POSITIONS = KEYS.map(k => k.pos);
export function LedNames() { return LED_NAMES; }
export function LedPositions() { return LED_POSITIONS; }

export function Validate(endpoint) {
	return endpoint.usage_page === 0xFF68;
}

export function Initialize() {
}

export function Render() {
	if (LightingMode === "Forced") {
		sendColor(forcedColor);
	} else {
		sendColors(KEYS.map(k => device.color(k.pos[0], k.pos[1])));
	}
}

export function Shutdown(SystemSuspending) {
	sendColor(shutdownColor);
}

function sendColor(hex) {
	const rgb = hexToRgb(hex);
	sendColors(KEYS.map(() => rgb));
}

function sendColors(colors) {
	for (const packet of buildFramePackets(colors)) {
		device.write(packet, REPORT_SIZE + 1);
		device.read([0x00], REPORT_SIZE + 1, 10);
	}
}

function hexToRgb(hex) {
	const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "");
	return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 0, 0];
}
