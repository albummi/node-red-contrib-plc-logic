module.exports = function createTimerNode(RED, type, label) {
    function TimerNode(config) {
        RED.nodes.createNode(this, config);
        const node = this;

        const inputTopic = String(config.inputTopic || "IN");
        const resetTopic = String(config.resetTopic || "RESET");
        const durationMs = Math.max(0, Number(config.duration) || 0) * 1000;
        const emitOnChange = config.emitOnChange !== false;

        let output = false;
        let lastOutput;
        let timer = null;
        let accumulated = 0;
        let startedAt = 0;
        let pulseActive = false;

        function bool(value) {
            if (typeof value === "boolean") return value;
            if (typeof value === "number") return value !== 0;
            if (typeof value === "string") {
                const v = value.trim().toLowerCase();
                if (["unknown", "unavailable"].includes(v)) return false;
                if (["true", "1", "on", "yes", "an", "open"].includes(v)) return true;
                if (["false", "0", "off", "no", "aus", "closed"].includes(v)) return false;
            }
            return Boolean(value);
        }

        function status(extra) {
            node.status({
                fill: output ? "green" : "grey",
                shape: "dot",
                text: `${label} · ${output ? "ON" : "OFF"}${extra ? " · " + extra : ""}`
            });
        }

        function send(force) {
            if (!emitOnChange || lastOutput !== output || force) {
                lastOutput = output;
                node.send({ payload: output });
            }
            status(type === "tonr" ? `${Math.floor(accumulated / 1000)}s` : "");
        }

        function clear() {
            if (timer) clearTimeout(timer);
            timer = null;
        }

        function setOutput(value, force) {
            output = Boolean(value);
            send(force);
        }

        function handleTon(active) {
            if (active) {
                if (output || timer) return;
                startedAt = Date.now();
                timer = setTimeout(() => {
                    timer = null;
                    setOutput(true);
                }, durationMs);
                status("timing");
            } else {
                clear();
                setOutput(false);
            }
        }

        function handleTof(active) {
            if (active) {
                clear();
                setOutput(true);
            } else if (output) {
                clear();
                timer = setTimeout(() => {
                    timer = null;
                    setOutput(false);
                }, durationMs);
                status("delay off");
            }
        }

        function handleTp(active) {
            if (!active || pulseActive) return;
            pulseActive = true;
            clear();
            setOutput(true);
            timer = setTimeout(() => {
                timer = null;
                pulseActive = false;
                setOutput(false);
            }, durationMs);
        }

        function handleTonr(active) {
            if (active) {
                if (output || startedAt) return;
                startedAt = Date.now();
                const remaining = Math.max(0, durationMs - accumulated);
                timer = setTimeout(() => {
                    timer = null;
                    accumulated = durationMs;
                    startedAt = 0;
                    setOutput(true);
                }, remaining);
                status("timing");
            } else if (startedAt) {
                accumulated += Date.now() - startedAt;
                startedAt = 0;
                clear();
                status("paused");
            }
        }

        function resetTonr() {
            clear();
            accumulated = 0;
            startedAt = 0;
            setOutput(false, true);
        }

        node.on("input", (msg, sendFn, done) => {
            try {
                const topic = String(msg.topic ?? "");
                const value = bool(msg.payload);

                if (type === "tonr" && topic === resetTopic && value) {
                    resetTonr();
                } else if (topic === inputTopic) {
                    if (type === "ton") handleTon(value);
                    if (type === "tof") handleTof(value);
                    if (type === "tp") handleTp(value);
                    if (type === "tonr") handleTonr(value);
                }
                if (done) done();
            } catch (err) {
                node.error(err, msg);
                if (done) done(err);
            }
        });

        node.on("close", () => clear());
        status();
    }

    RED.nodes.registerType(`logo-${type}`, TimerNode);
};
