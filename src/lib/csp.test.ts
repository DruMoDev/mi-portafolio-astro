import { describe, expect, it } from "vitest";
import { mediaSrc } from "./csp";

describe("mediaSrc", () => {
  it("sin vídeo no añade nada", () => {
    expect(mediaSrc("")).toBe("");
    expect(mediaSrc(undefined)).toBe("");
  });

  it("de una URL https solo saca el origen", () => {
    expect(mediaSrc("https://media.example.com/videos/dforge.mp4?v=2")).toBe(
      "media-src 'self' https://media.example.com"
    );
  });

  it.each(["/videos/x.mp4", "http://media.example.com/x.mp4"])("rechaza %s", (video) => {
    expect(() => mediaSrc(video)).toThrow(/https.*rangos.*iPhone/);
  });
});
