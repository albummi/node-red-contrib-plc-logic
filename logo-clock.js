module.exports = function(RED) {
    function ClockNode(config) {
        RED.nodes.createNode(this, config);
        const node = this;
        const startTopic = config.startTopic || "START";
        const stopTopic = config.stopTopic || "STOP";
        const interval = Math.max(2, Number(config.intervalMs) || 1000);
        const duty = Math.min(99, Math.max(1, Number(config.dutyCycle) || 50));
        const startOnDeploy = config.startOnDeploy === true;
        let running = false;
        let output = false;
        let timer = null;
        function send(value) {
            output = value;
            node.send({ payload: output });
            node.status({ fill: running ? "green" : "grey", shape: "dot", text: `CLOCK · ${running ? (output ? "HIGH" : "LOW") : "stopped"}` });
        }
        function schedule() {
            if (!running) return;
            const highMs = Math.max(1, interval * duty / 100);
            const lowMs = Math.max(1, interval - highMs);
            const next = !output;
            const delay = output ? lowMs : highMs;
            timer = setTimeout(() => {
                timer = null;
                if (!running) return;
                send(next);
                schedule();
            }, delay);
        }
        function start() {
            if (running) return;
            running = true;
            send(false);
            schedule();
        }
        function stop() {
            running = false;
            if (timer) clearTimeout(timer);
            timer = null;
            send(false);
        }
        node.on("input", (msg, sendFn, done) => {
            const topic = String(msg.topic ?? "");
            const value = msg.payload === true || msg.payload === 1 || msg.payload === "true";
            if (topic === startTopic && value) start();
            if (topic === stopTopic && value) stop();
            if (done) done();
        });
        node.on("close", () => { running = false; if (timer) clearTimeout(timer); });
        if (startOnDeploy) start();
        else node.status({ fill: "grey", shape: "dot", text: "CLOCK · stopped" });
    }
    RED.nodes.registerType("logo-clock", ClockNode);
};
