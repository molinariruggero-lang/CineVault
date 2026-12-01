// Fork-specific Ed25519 update channel. Never log or write the private key into the repository.
import { createPrivateKey, createHash, generateKeyPairSync } from "node:crypto";
import { readFileSync, writeFileSync, statSync, mkdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { publicKeyText, signPayload, verifyEnvelope } from "./update-signing.mjs";
const repo = "molinariruggero-lang/CineVault";
const source = "crates/cv-app/src/updates/manifest.rs";
const marker = "pub const BUILT_IN_PUBLIC_KEY: Option<&str> = None; // IT_RELEASE_PUBLIC_KEY";
const version = () => JSON.parse(readFileSync("src-tauri/tauri.conf.json","utf8")).version;
function key() {
  const pem = process.env.CINEVAULT_UPDATE_KEY;
  if (!pem) throw Error("Missing GitHub secret CINEVAULT_UPDATE_KEY; run node scripts/it-release.mjs setup-key");
  const k = createPrivateKey(pem);
  if (k.asymmetricKeyType !== "ed25519") throw Error("Expected an Ed25519 private key");
  return k;
}
function payload(v, bytes, size, date, notes) {
  return {version:v,pub_date:date,notes,platforms:{"windows-x86_64":{
    url:"https://github.com/"+repo+"/releases/download/it-v"+v+"/CineVault-IT-Setup.exe",
    sha256:createHash("sha256").update(bytes).digest("hex"),size
  }}};
}
function gh(args, input) {
  const r = spawnSync("gh", args, {encoding:"utf8", input, stdio:["pipe","pipe","pipe"]});
  if (r.error || r.status !== 0) throw Error("GitHub CLI failed: "+args.slice(0,2).join(" ")+"; "+(r.error?.message??"check authentication and permissions"));
  return r.stdout;
}
switch (process.argv[2]) {
case "setup-key": {
  const secrets = JSON.parse(gh(["secret","list","--repo",repo,"--json","name"]));
  if (secrets.some(s=>s.name==="CINEVAULT_UPDATE_KEY")) {
    console.log("Secret already exists. No rotation performed."); break;
  }
  const dir=join(homedir(),".cinevault-it-keys"), path=join(dir,"update.pem");
  mkdirSync(dir,{recursive:true,mode:0o700});
  if (!existsSync(path)) {
    const {privateKey}=generateKeyPairSync("ed25519");
    writeFileSync(path,privateKey.export({format:"pem",type:"pkcs8"}),{mode:0o600,flag:"wx"});
  }
  const pem=readFileSync(path,"utf8");
  if(createPrivateKey(pem).asymmetricKeyType!=="ed25519")throw Error("Invalid local signing key");
  gh(["secret","set","CINEVAULT_UPDATE_KEY","--repo",repo],pem);
  console.log("Secret configured. Keep the private backup at "+path+" outside Git and do not share it.");
  break;
}
case "prepare": {
  const pub=publicKeyText(key());
  const text=readFileSync(source,"utf8");
  if (text.split(marker).length!==2) throw Error("Expected one public key marker");
  writeFileSync(source,text.replace(marker,'pub const BUILT_IN_PUBLIC_KEY: Option<&str> = Some("'+pub+'");'));
  mkdirSync("out",{recursive:true});
  writeFileSync("out/public-key.txt",pub+"\n");
  console.log("Fork public key embedded; private key not written.");
  break;
}
case "manifest": {
  const v=version(), k=key(), pub=publicKeyText(k);
  if (!/^\d+\.\d+\.\d+$/.test(v)) throw Error("Invalid version");
  if (readFileSync("out/public-key.txt","utf8").trim()!==pub) throw Error("Build and signing keys differ");
  const file="out/CineVault-IT-Setup.exe", bytes=readFileSync(file);
  const p=payload(v,bytes,statSync(file).size,new Date().toISOString(),readFileSync("RELEASE-NOTES-IT.md","utf8"));
  const envelope=signPayload(JSON.stringify(p),k);
  assert.deepEqual(verifyEnvelope(envelope,pub),p);
  writeFileSync("out/manifest.json",envelope);
  writeFileSync("out/SHA256SUMS.txt",p.platforms["windows-x86_64"].sha256+"  CineVault-IT-Setup.exe\n");
  console.log("Manifest signed and verified for "+v);
  break;
}
case "self-test": {
  const {privateKey}=generateKeyPairSync("ed25519");
  const pub=publicKeyText(privateKey), p=payload("1.7.1",Buffer.from("fixture"),7,"2026-12-01T00:00:00Z","test");
  const envelope=signPayload(JSON.stringify(p),privateKey);
  assert.deepEqual(verifyEnvelope(envelope,pub),p);
  const tampered=JSON.parse(envelope); tampered.payload=Buffer.from('{"version":"9.9.9"}').toString("base64");
  assert.throws(()=>verifyEnvelope(JSON.stringify(tampered),pub));
  assert.throws(()=>verifyEnvelope(envelope,publicKeyText(generateKeyPairSync("ed25519").privateKey)));
  assert.equal(p.platforms["windows-x86_64"].sha256.length,64);
  assert.equal(p.platforms["windows-x86_64"].url,"https://github.com/"+repo+"/releases/download/it-v1.7.1/CineVault-IT-Setup.exe");
  console.log("5 signing tests passed");break;
}
default: throw Error("Use setup-key, prepare, manifest or self-test");
}
