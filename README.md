# PLC Logic for Node-RED

<div align="center">

# ⚡ PLC LOGIC

### Industrial Logic. Visual Automation.

**PLC-inspired function blocks for Node-RED**

Build automation flows using familiar logic gates, timers, counters and signal-processing functions inspired by traditional PLC programming and Siemens LOGO! function block diagrams.

<br/>

[![Node-RED](https://img.shields.io/badge/Node--RED-compatible-red?logo=nodered)](https://nodered.org/)
[![npm](https://img.shields.io/badge/npm-node--red--contrib--plc--logic-CB3837?logo=npm)](https://www.npmjs.com/package/node-red-contrib-plc-logic)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-albummi-181717?logo=github)](https://github.com/albummi)

<br/>

**[Installation](#-installation)** · **[Features](#-features)** · **[Examples](#-examples)** · **[Support](#-support-the-project)**

</div>

---

## Overview

**PLC Logic for Node-RED** brings classic programmable logic controller (PLC) functions into the Node-RED environment.

Instead of implementing every logic operation manually, you can build automation workflows using dedicated graphical function blocks.

The project is inspired by familiar PLC programming concepts, especially function block diagrams (FBD/FUP) and Siemens LOGO!.

Whether you are building a home automation system, an industrial prototype or a complex control workflow, these nodes provide reusable building blocks for your logic.

<div align="center">

**Think like a PLC. Build with Node-RED.**

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| Digital Logic | AND, OR, XOR and NAND |
| Memory Logic | RS Set/Reset |
| Timer Functions | TON, TOF, TP and TONR |
| Counter Functions | CTU, CTD and CTUD |
| Edge Detection | Rising, falling and both edges |
| Clock Generator | Periodic signals and pulse generation |
| PLC-inspired Design | Consistent graphical function blocks |

<p align="center">
  <img src="screenshots/plc-logic-overview.png" alt="Node-RED PLC Logic Overview" width="100%">
</p>
---

## 🧩 Function Blocks

### Logic Gates

Fundamental digital logic operations for combining multiple signals.

| Function | Description |
|---|---|
| **AND** | Output is TRUE when all inputs are TRUE. |
| **OR** | Output is TRUE when at least one input is TRUE. |
| **XOR** | Output is TRUE when the inputs differ. |
| **NAND** | Inverted AND operation. |
| **RS** | Stores a binary state using Set and Reset inputs. |

### Timers

Time-dependent control functions for automation workflows.

| Function | Name | Description |
|---|---|---|
| **TON** | On-Delay | Delays activation of the output. |
| **TOF** | Off-Delay | Delays deactivation of the output. |
| **TP** | Pulse Timer | Generates a pulse with a defined duration. |
| **TONR** | Retentive On-Delay | Accumulates elapsed time and retains it until reset. |

#### TON – On-Delay Timer

The TON timer activates its output only after the input has remained active for the configured time.

```text
IN  ────────┐
            │
         ┌──┴──┐
         │ TON │
         └──┬──┘
            │
Q   ────────┘
```

#### TOF – Off-Delay Timer

The TOF timer keeps its output active for a configured time after the input becomes inactive.

#### TP – Pulse Timer

The TP timer generates a pulse with a defined duration after a trigger event.

#### TONR – Retentive Timer

The TONR timer accumulates elapsed time while enabled. The accumulated time is retained when the input becomes inactive and can be cleared using its reset function.

### Counters

Count events and signal transitions.

| Function | Name | Description |
|---|---|---|
| **CTU** | Count Up | Increments a counter. |
| **CTD** | Count Down | Decrements a counter. |
| **CTUD** | Count Up/Down | Supports incrementing and decrementing. |

Typical applications:

- Product counting
- Occupancy monitoring
- Cycle counting
- Batch processing
- Event monitoring

### Edge Detection

Detect changes in digital input signals.

| Function | Description |
|---|---|
| **Rising Edge** | Detects FALSE → TRUE transitions. |
| **Falling Edge** | Detects TRUE → FALSE transitions. |
| **Both Edges** | Detects both transitions. |

Example:

```text
Input:   0  0  0  1  1  1  0  0
         ─────────┐        ┌────
                  │        │
Rising:  0  0  0  1  0  0  0  0
Falling: 0  0  0  0  0  0  1  0
```

### Clock Generator

Generates periodic digital signals with configurable ON and OFF intervals.

Typical applications:

- Flashing lights
- Periodic triggers
- Repeating control sequences
- Test signals
- Cyclic automation

---

## 📷 Screenshots

Screenshots of the actual Node-RED nodes and configuration panels will be added here.

| Preview | Description |
|---|---|
| `screenshots/node-palette.png` | PLC Logic nodes in the Node-RED palette |
| `screenshots/logic-gates.png` | Logic gate function blocks |
| `screenshots/timers.png` | Timer functions |
| `screenshots/counters.png` | Counter functions |
| `screenshots/edge-detection.png` | Edge detection nodes |
| `screenshots/example-flow.png` | Example automation flow |

Example of how screenshots can be embedded:

```markdown
![PLC Logic Nodes](screenshots/node-palette.png)
```

---

## 🚀 Installation

### Via Node-RED Palette Manager

1. Open the Node-RED editor.
2. Open the menu and select **Manage palette**.
3. Select the **Install** tab.
4. Search for `node-red-contrib-plc-logic`.
5. Click **Install**.

### Via npm

Run this command in your Node-RED user directory:

```bash
npm install node-red-contrib-plc-logic
```

Restart Node-RED after installation.

### Manual Installation

```bash
git clone https://github.com/albummi/node-red-contrib-plc-logic.git

cd node-red-contrib-plc-logic

npm install
```

---

## 🛠️ Usage

After installation, the PLC Logic nodes should be available in the Node-RED palette.

1. Drag a function block into your flow.
2. Configure its parameters.
3. Connect the input and output nodes.
4. Deploy your flow.

The logic nodes are intended for digital signals using Boolean values.

Example input message:

```javascript
msg.payload = true;
return msg;
```

Example output message:

```javascript
msg.payload = false;
return msg;
```

**Note:** Exact message routing, `msg.topic` handling, parameter names and output formats are determined by the individual node implementation.

---

## 💡 Examples

### AND Logic

Combine two signals. The output is active only when both inputs are active.

```text
Input A ─────┐
             ├── AND ─── Output
Input B ─────┘
```

### Delayed Switching

Switch an output on after a defined delay.

```text
Sensor ─── TON ─── Light
```

### Fan Run-On

Keep a fan running for a defined time after the control signal is switched off.

```text
Control ─── TOF ─── Fan
```

### Event Counting

Count each rising edge of a sensor signal.

```text
Sensor ─── Rising Edge ─── CTU ─── Counter
```

### Alarm Memory

Store an alarm state until it is reset.

```text
Alarm ─── SET ───┐
                 RS ─── Alarm State
Reset ─── RESET ─┘
```

---

## 🎨 Design Philosophy

PLC Logic aims to provide a consistent and recognizable visual language.

Design principles:

- PLC-inspired function block symbols
- Consistent node colors
- Dedicated SVG icons
- Clearly identifiable inputs and outputs
- Readable layouts
- Familiar function names

The goal is to make Node-RED automation flows easier to understand, especially for users familiar with PLC programming.

---

## 📁 Repository Structure

```text
node-red-contrib-plc-logic/
│
├── icons/
│   ├── logo-and.svg
│   ├── logo-or.svg
│   ├── logo-xor.svg
│   ├── logo-nand.svg
│   ├── logo-rs.svg
│   ├── logo-ton.svg
│   ├── logo-tof.svg
│   ├── logo-tp.svg
│   ├── logo-tonr.svg
│   ├── logo-counter.svg
│   ├── logo-edge.svg
│   └── logo-clock.svg
│
├── examples/
├── screenshots/
│
├── package.json
├── README.md
└── LICENSE
```

---

## 🤝 Contributing

Contributions, suggestions and bug reports are welcome.

If you want to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your changes in Node-RED.
5. Submit a pull request.

When reporting a bug, please include:

- Node-RED version
- Node.js version
- Operating system
- Steps to reproduce the issue
- Expected and actual behavior
- A small example flow, if possible

---

## ❤️ Support the Project

If you find this project useful, consider supporting its development.

Your contribution helps with:

- Development of new PLC function blocks
- Bug fixes and maintenance
- Documentation and examples
- Continued improvements

<div align="center">

### Enjoying PLC Logic?

[![Donate via PayPal](https://img.shields.io/badge/Donate%20via-PayPal-0070BA?style=for-the-badge&logo=paypal&logoColor=white)](https://www.paypal.com/donate/?hosted_button_id=QBFETK4U74HK4)

**Thank you for supporting open-source development!**

</div>

---

## 📜 License

This project is distributed under the license specified in the [`LICENSE`](LICENSE) file.

---

## ⚠️ Disclaimer

This is an independent community project.

It is not affiliated with, endorsed by or officially supported by Siemens AG.

Siemens and LOGO! are trademarks of Siemens AG.

The function blocks are inspired by general PLC programming concepts. They are not certified safety components and must not be used as substitutes for safety-rated control systems.

---

<div align="center">

**PLC Logic for Node-RED**

*Industrial Logic. Visual Automation.*

Made for the Node-RED community.

[GitHub Repository](https://github.com/albummi/node-red-contrib-plc-logic) · [PayPal Support](https://www.paypal.com/donate/?hosted_button_id=QBFETK4U74HK4)

</div>
