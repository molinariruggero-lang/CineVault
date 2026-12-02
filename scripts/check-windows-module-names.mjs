// Reject TS module basenames that differ only by case or extension.
import { execFileSync } from "node:child_process";
const files=execFileSync("git",["ls-files","-z","ui/src"],{encoding:"utf8"}).split("\0").filter(p=>/\.tsx?$/i.test(p));
const map=new Map();
for(const file of files){const key=file.toLowerCase().replace(/\.tsx?$/,"");const names=map.get(key)??[];names.push(file);map.set(key,names);}
const collisions=[...map.values()].filter(names=>names.length>1);
if(collisions.length){for(const names of collisions)console.error("Windows module collision: "+names.join(" / "));process.exitCode=1;}
else console.log("Windows module names checked: "+files.length);
