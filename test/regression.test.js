const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const invalid = ["unknown", "unavailable"];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function create(type, config = {}, api) {
  let Node;
  const RED = {
    nodes: {
      registerType(name, ctor) { if (name === "logo-" + type) Node = ctor; },
      createNode(node) {
        const events = new EventEmitter();
        node.on = events.on.bind(events);
        node.emit = events.emit.bind(events);
        node.sent = [];
        node.send = msg => node.sent.push(msg);
        node.status = () => {};
        node.error = err => { throw err; };
      },
      getNode() { return { api }; }
    },
    util: { getMessageProperty(msg, field) { return field.split(".").reduce((v,k) => v == null ? undefined : v[k],msg); } }
  };
  require("../logo-" + type)(RED);
  const n = new Node({emitOnChange:false, ...config});
  n.input = (topic,payload) => n.emit("input",{topic,payload},undefined,err => { if(err) throw err; });
  n.last = () => n.sent.at(-1)?.payload;
  n.close = () => n.emit("close");
  return n;
}
for (const state of invalid) {
  for (const [type,calculate] of Object.entries({
    and: (a,b) => a && b, or: (a,b) => a || b,
    xor: (a,b) => a !== b, nand: (a,b) => !(a && b)
  })) {
    test(type + " startup, reset, invalid, recovery: " + state, () => {
      for (const invert of [false,true]) {
        const n = create(type,{topicValues:["E1","E2"],negateInputs:[invert,false]});
        n.input("E2",true); assert.equal(n.last(),calculate(false,true));
        n.input("E1",false); assert.equal(n.last(),calculate(invert,true));
        n.input("E1",true); assert.equal(n.last(),calculate(!invert,true));
        n.input("E1",state); assert.equal(n.last(),calculate(false,true));
        n.input("E1","off"); assert.equal(n.last(),calculate(invert,true));
        n.emit("input",{reset:true}); assert.equal(n.last(),false);
        n.input("E2",true); assert.equal(n.last(),calculate(false,true));
      }
    });
  }
  test("RS invalid comparisons do not set or reset: " + state, () => {
    const n=create("rs",{setField:"set",resetField:"reset",setOperator:"!=",resetOperator:"!=",setValueBool:"false",resetValueBool:"false"});
    const input=msg=>n.emit("input",msg);
    input({set:state,reset:false});assert.equal(n.last(),false);
    input({set:true,reset:false});assert.equal(n.last(),true);
    input({set:false,reset:state});assert.equal(n.last(),true);
    input({set:state,reset:state});assert.equal(n.last(),true);
    input({set:false,reset:true});assert.equal(n.last(),false);
  });
  test("TON cancels pending activation and recovers: " + state, async () => {
    const n=create("ton",{duration:.025});
    try {n.input("IN",true);n.input("IN",state);await sleep(60);assert.equal(n.last(),false);
    n.input("IN","on");await sleep(60);assert.equal(n.last(),true);n.input("IN",state);assert.equal(n.last(),false);} finally {n.close();}
  });
  test("TOF preserves off-delay: " + state, async () => {
    const n=create("tof",{duration:.025});try {n.input("IN",true);n.input("IN",state);assert.equal(n.last(),true);await sleep(60);assert.equal(n.last(),false);}finally{n.close();}
  });
  test("TP does not start on invalid or interrupt an active pulse: " + state, async () => {
    const n=create("tp",{duration:.025});try {n.input("IN",state);assert.equal(n.sent.length,0);n.input("IN",true);n.input("IN",state);assert.equal(n.last(),true);await sleep(60);assert.equal(n.last(),false);}finally{n.close();}
  });
  test("TONR pauses and invalid reset does not clear completed output: " + state, async () => {
    const n=create("tonr",{duration:.025});try {n.input("IN",true);n.input("IN",state);await sleep(60);assert.notEqual(n.last(),true);n.input("IN",true);await sleep(60);assert.equal(n.last(),true);n.input("RESET",state);assert.equal(n.last(),true);n.input("RESET",true);assert.equal(n.last(),false);}finally{n.close();}
  });
  test("counter inactive input and recovery: " + state, () => {
    for(const mode of ["ctu","ctd","ctud"]){
      const n=create("counter",{mode,preset:3}),topic=mode==="ctd"?"CD":"CU",start=mode==="ctd"?3:0,delta=mode==="ctd"?-1:1;
      n.input(topic,state);assert.equal(n.sent.at(-1).count,start);n.input(topic,true);assert.equal(n.sent.at(-1).count,start+delta);
      n.input("R",state);assert.equal(n.sent.at(-1).count,start+delta);n.input(topic,state);n.input(topic,true);assert.equal(n.sent.at(-1).count,start+2*delta);
    }
  });
  test("edge detects loss and recovery according to mode: " + state, () => {
    for(const mode of ["rising","falling","both"]){const n=create("edge",{mode,pulseMs:1000});try {
      n.input("IN",state);assert.equal(n.sent.length,0);
      n.input("IN",true);assert.equal(n.sent.length,mode==="falling"?0:1);
      const before=n.sent.length;n.input("IN",state);assert.equal(n.sent.length,before+(mode==="rising"?0:1));
      const lost=n.sent.length;n.input("IN",true);assert.equal(n.sent.length,lost+(mode==="falling"?0:1));
    }finally{n.close();}}
  });
  test("clock invalid start/stop does not trigger: " + state, () => {
    const n=create("clock",{intervalMs:1000});try{n.input("START",state);assert.equal(n.sent.length,0);n.input("START",true);assert.equal(n.sent.length,1);n.input("STOP",state);assert.equal(n.sent.length,1);n.input("STOP",true);assert.equal(n.sent.length,2);}finally{n.close();}
  });
  test("Event cancels pending true per entity, even when ignored: " + state, async () => {
    for(const ignored of [false,true]){
      const api=new EventEmitter();
      const n=create("event",{for:.025,forUnits:"seconds",ifState:"on",ifStateOperator:"is_not",ignoreCurrentStateUnknown:ignored,ignoreCurrentStateUnavailable:ignored},api);
      const change=(id,oldS,newS)=>api.emit("ha_events:state_changed",{entity_id:id,old_state:{state:oldS},new_state:{state:newS}});
      try {change("a","on","off");change("b","on","off");change("a","off",state);await sleep(60);
      assert.equal(n.sent.some(m=>m.topic==="a"&&m.payload===true),false);
      assert.equal(n.sent.some(m=>m.topic==="a"&&m.payload===false),!ignored);
      assert.equal(n.sent.some(m=>m.topic==="b"&&m.payload===true),true);
      change("a",state,"off");await sleep(60);assert.equal(n.sent.some(m=>m.topic==="a"&&m.payload===true),true);
      }finally{n.close();}
    }
  });
}
test("gate legacy true/false mappings are unchanged",()=>{
  const n=create("and",{topicValues:["E1","E2"]});n.input("E2",true);
  for(const v of [true,1,-1,"true","on","1","open","hoch","an","yes","y","custom"]){n.input("E1",v);assert.equal(n.last(),true);}
  for(const v of [false,0,"false","off","0","closed","zu","aus","no","n",""]){n.input("E1",v);assert.equal(n.last(),false);}
});
test("all editor translation keys and help exist in English and German",()=>{
  const pkg=require("../package.json");
  const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
  for(const name of Object.keys(pkg["node-red"].nodes)){
    const editor=read(name+".html");
    for(const lang of ["en-US","de"]){
      const cat=JSON.parse(read("locales/"+lang+"/"+name+".json"));
      for(const match of editor.matchAll(/data-i18n="([^"]+)"|node\._\("([^"]+)"\)/g)){
        const key=(match[1]||match[2]).replace(/^\[[^\]]+\]/,"");
        const val=key.split(".").reduce((v,k)=>v?.[k],cat);
        assert.equal(typeof val,"string",lang+" "+name+" "+key);
      }
      assert.ok(read("locales/"+lang+"/"+name+".html").includes('data-help-name="'+name+'"'));
    }
  }
});
