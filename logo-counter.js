module.exports = function(RED) {
    function CounterNode(config) {
        RED.nodes.createNode(this, config);
        const node = this;
        const mode = config.mode || "ctu";
        const upTopic = config.upTopic || "CU";
        const downTopic = config.downTopic || "CD";
        const resetTopic = config.resetTopic || "R";
        const preset = Math.max(0, parseInt(config.preset, 10) || 0);
        const emitOnChange = config.emitOnChange !== false;
        let count = mode === "ctd" ? preset : 0;
        let lastOutput;
        let lastUp = false;
        let lastDown = false;
        let output = mode === "ctd" ? count <= 0 : count >= preset;

        function status() {
            node.status({ fill: output ? "green" : "grey", shape: "dot", text: `CT${mode.toUpperCase()} · ${count}/${preset} · ${output ? "ON" : "OFF"}` });
        }
        function send(force) {
            if (!emitOnChange || lastOutput !== output || force) {
                lastOutput = output;
                node.send({ payload: output, count });
            }
            status();
        }
        function bool(v) {
            if (typeof v === "boolean") return v;
            if (typeof v === "number") return v !== 0;
            return ["true", "1", "on", "yes"].includes(String(v).toLowerCase());
        }
        function update() {
            output = mode === "ctd" ? count <= 0 : count >= preset;
            send();
        }
        node.on("input", (msg, sendFn, done) => {
            try {
                const t = String(msg.topic ?? "");
                const v = bool(msg.payload);
                if (t === resetTopic && v) {
                    count = mode === "ctd" ? preset : 0;
                    lastUp = false; lastDown = false;
                    update();
                } else if (mode === "ctu" && t === upTopic) {
                    if (v && !lastUp) count++;
                    lastUp = v; update();
                } else if (mode === "ctd" && t === downTopic) {
                    if (v && !lastDown) count = Math.max(0, count - 1);
                    lastDown = v; update();
                } else if (mode === "ctud") {
                    if (t === upTopic) { if (v && !lastUp) count++; lastUp = v; update(); }
                    if (t === downTopic) { if (v && !lastDown) count = Math.max(0, count - 1); lastDown = v; update(); }
                }
                if (done) done();
            } catch (err) { node.error(err, msg); if (done) done(err); }
        });
        status();
    }
    RED.nodes.registerType("logo-counter", CounterNode);
};
