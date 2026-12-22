const createTimerNode = require("./logo-timer-core");
module.exports = function(RED) {
    createTimerNode(RED, "tonr", "TONR");
};
