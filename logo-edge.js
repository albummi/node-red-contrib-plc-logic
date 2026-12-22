module.exports = function(RED) {
    function EdgeNode(config) {
        RED.nodes.createNode(this, config);
        const node = this;
        const inputTopic = config.inputTopic || "IN";
        const mode = config.mode || "rising";
        const pulseMs = Math.max(1, Number(config.pulseMs) || 100);
        let previous = false;
        let pulseTimer = null;
        let output = false;
        function send(value) {
            output = value;
            node.send({ payload: output });
            node.status({ fill: output ? "green" : "grey", shape: "dot", text: `EDGE · ${output ? "PULSE" : "idle"}` });
        }
        function bool(v) {
            if (typeof v === "boolean") return v;
            if (typeof v === "number") return v !== 0;
            return ["true", "1", "on", "yes"].includes(String(v).toLowerCase());
        }
        node.on("input", (msg, sendFn, done) => {
            try {
                if (String(msg.topic ?? "") !== inputTopic) { if (done) done(); return; }
                const current = bool(msg.payload);
                const rising = !previous && current;
                const falling = previous && !current;
                previous = current;
                const trigger = mode === "rising" ? rising : mode === "falling" ? falling : (rising || falling);
                if (trigger) {
                    if (pulseTimer) clearTimeout(pulseTimer);
                    send(true);
                    pulseTimer = setTimeout(() => { pulseTimer = null; send(false); }, pulseMs);
                }
                if (done) done();
            } catch (err) { node.error(err, msg); if (done) done(err); }
        });
        node.on("close", () => { if (pulseTimer) clearTimeout(pulseTimer); });
        node.status({ fill: "grey", shape: "dot", text: "EDGE · idle" });
    }
    RED.nodes.registerType("logo-edge", EdgeNode);
};
