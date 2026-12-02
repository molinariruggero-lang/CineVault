import {describe,it,expect} from "vitest";
import {audioStatus} from "./audioAuditModel";
import type {DetailVideo} from "../detail/detailBackend";
function video(langs:string[],analysed=true):Pick<DetailVideo,"analysed"|"streams">{return {analysed,streams:langs.map(language=>({kind:"audio",language,flags:[]} as DetailVideo["streams"][number]))};}
describe("audio language audit",()=>{
 it("finds Italian in any known audio track",()=>{expect(audioStatus([video(["eng","ita"])] )).toBe("italian");expect(audioStatus([video(["it-IT"])] )).toBe("italian");});
 it("never treats unknown or unread files as confirmed foreign audio",()=>{expect(audioStatus([video(["eng","und"])] )).toBe("unknown");expect(audioStatus([video([],false)])).toBe("unknown");expect(audioStatus([])).toBe("unknown");});
 it("marks known non-Italian audio separately",()=>expect(audioStatus([video(["eng","fra"])] )).toBe("missing"));
});
