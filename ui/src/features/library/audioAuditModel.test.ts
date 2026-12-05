import {describe,it,expect} from "vitest";
import {audioStatus,audioEvidence} from "./audioAuditModel";
function video(langs:string[],analysed=true){return {analysed,streams:langs.map(language=>({kind:"audio",language,flags:[]}))};}
describe("audio language audit",()=>{
 it("finds Italian in any known audio track",()=>{expect(audioStatus([video(["eng","ita"])] )).toBe("italian");expect(audioStatus([video(["it-IT"])] )).toBe("italian");});
 it("never treats unknown or unread files as confirmed foreign audio",()=>{expect(audioStatus([video(["eng","und"])] )).toBe("unknown");expect(audioStatus([video([],false)])).toBe("unknown");expect(audioStatus([])).toBe("unknown");});
 it("marks known non-Italian audio separately",()=>expect(audioStatus([video(["eng","fra"])] )).toBe("missing"));
});

it("recognizes full language names and separates actual audio from unknown or commentary",()=>{
 expect(audioEvidence([video(["English","Italiano"])] )).toMatchObject({status:"italian",languages:["en","it"]});
 expect(audioEvidence([video(["English","French"])] )).toMatchObject({status:"missing",languages:["en","fr"]});
 expect(audioStatus([video(["eng","Not specified"])] )).toBe("unknown");
 expect(audioStatus([video(["eng","mis"])] )).toBe("unknown");
 expect(audioStatus([{analysed:true,streams:[{kind:"audio",language:"eng",flags:[]},{kind:"audio",language:"ita",flags:["commentary"]}]}])).toBe("missing");
});
