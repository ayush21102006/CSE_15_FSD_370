/* using nodejs built-in module , create an EventEmitter . 
Register multiple listeners for a response event , then emit the event by passing name and id as arguments and display them is console */

const http = require("http");
const EventEmitter = require("events");

const myEmitter = new EventEmitter();

myEmitter.on("response", () => {
    console.log("Data received");
});

myEmitter.on("response", () => {
    console.log("Some other logic here");
});

myEmitter.on("response", (name, id) => {
    console.log(`Data received ${name} with id ${id}`);
});

myEmitter.emit("response", "Ayush", 34);