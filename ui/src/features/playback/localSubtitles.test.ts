import {describe,it,expect} from "vitest";
import {normalizeSubtitles,MAX_SUBTITLE_BYTES} from "./localSubtitles";
describe("local subtitles",()=>{
 it("converts SRT timestamps and strips unsupported markup",()=>{const r=normalizeSubtitles("1\r\n00:01:02,300 --> 00:01:05,000\r\n<i>Ciao</i> & tutti\r\n");expect(r.count).toBe(1);expect(r.vtt).toContain("00:01:02.300 --> 00:01:05.000\nCiao &amp; tutti");});
 it("accepts WebVTT and ignores style blocks",()=>{const r=normalizeSubtitles("WEBVTT\n\nSTYLE\n::cue {color:red}\n\n00:02.000 --> 00:03.000 align:start\nCiao");expect(r.count).toBe(1);expect(r.vtt).not.toContain("STYLE");});
 it("rejects malformed or oversized data",()=>{expect(()=>normalizeSubtitles("00:03.000 --> 00:01.000\nBad")).toThrow();expect(()=>normalizeSubtitles("x".repeat(MAX_SUBTITLE_BYTES+1))).toThrow();});
});
