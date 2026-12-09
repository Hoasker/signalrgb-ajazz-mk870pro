# Ajazz MK870 Pro — SignalRGB plugin

A [SignalRGB](https://signalrgb.com/) plugin for the Ajazz MK870 Pro keyboard. SignalRGB drives the keyboard
per key, frame by frame, so its lighting stays in sync with the rest of your RGB devices.

## Supported devices

| Model | USB VID:PID | Connection |
|---|---|---|
| Ajazz MK870 Pro (reports itself as `AJAZZ KEYBOARD`) | `0C45:8802` | USB cable |

Other Ajazz keyboards (such as the AK980 Pro and MJ84+) share this VID:PID. SignalRGB will pick them up
with this plugin too, but with the MK870 Pro layout (TKL, 87 keys).

2.4G and Bluetooth modes are not supported. Connect the keyboard with the USB cable.

## Installation

1. Install SignalRGB and run it at least once.
2. Close SignalRGB and the keyboard's web driver tab.
3. Copy `Ajazz_MK870Pro.js` to `Documents\WhirlwindFX\Plugins`.
4. Start SignalRGB. The keyboard shows up under **Devices** as "Ajazz MK870 Pro".

## Settings

| Setting | What it does | Default |
|---|---|---|
| Lighting Mode | `Canvas`: SignalRGB effects. `Forced`: one color for the whole keyboard | `Canvas` |
| Forced Color | Color used in `Forced` mode | `#009bde` |
| Shutdown Color | Color sent when SignalRGB closes or the PC goes to sleep | `#000000` |
| Brightness | Keyboard brightness, 0–100%. In `Canvas` mode it is applied on top of SignalRGB's global brightness, so you can dim the keyboard on its own while the global slider still controls all devices together. In `Forced` mode and for the Shutdown Color it is the only brightness applied (0 turns them off too) | `100` |
| Key Layout | How effects map onto the keys. `Physical`: each key sits at its real position (wide keys at their center, gaps between key groups), so waves and gradients flow across the keyboard evenly. `Compact`: an even grid of 17×6 keys. Both take the same space on the canvas | `Physical` |
| White Balance Red / Green / Blue | Per-channel color correction, 0–100%. Use it to match the keyboard's white to your other devices | `100` |

The keyboard's position, scale and rotation on the canvas are set in SignalRGB's own layout editor.

## How it works

The plugin talks to the keyboard's vendor HID interface (usage page `0xFF68`, 64-byte reports) and sends
the colors of all 87 keys every frame with command `0x32`. The official web driver uses the same realtime
stream to sync the keyboard with music and the screen.

Packet format:

```
AA 32 <length> <addr lo> <addr hi> 00 <last> 00 | data: [LED, R, G, B] × N
```

A frame is 348 bytes, sent as seven packets. The keyboard echoes each packet back as `55 32 …`.

The plugin never writes to the keyboard's flash memory, so built-in effects, profiles and macros stay as they are.
The official web driver works as before once SignalRGB is closed.

## Known limitations

- Only the 87 keys are controlled. Any other LEDs (logo, side strip) keep showing the built-in effect.
- When SignalRGB closes, the keyboard gets the Shutdown Color (black by default).
  Pick another color in the settings if you don't want the lighting to turn off.
- Don't run the plugin and the official web driver at the same time: they will override each other.
