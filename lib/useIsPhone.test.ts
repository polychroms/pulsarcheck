import assert from "node:assert/strict";
import test from "node:test";
import { isLegacyPhoneHardware } from "./useIsPhone";

test("modern Android flagship with UA Reduction stays Liquid Glass", () => {
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/128.0.0.0 Mobile Safari/537.36",
      deviceMemory: 8,
      hardwareConcurrency: 8,
      gpuRenderer: "ANGLE (Qualcomm, Adreno (TM) 740, OpenGL ES 3.2)",
      saveData: false,
      reducedMotion: false,
    }),
    false
  );
});

test("modern iPhone on iOS 17+ even with Safari 4-core cap stays Liquid Glass", () => {
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
      hardwareConcurrency: 4,
      gpuRenderer: "Apple GPU",
      saveData: false,
      reducedMotion: false,
    }),
    false
  );
});

test("old Android 8 / low RAM / weak GPU switches to legacy mode", () => {
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 8.1.0; Moto G5) Mobile",
      hardwareConcurrency: 8,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 10; K) Mobile",
      deviceMemory: 2,
      hardwareConcurrency: 8,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 11; SM-A025G) Mobile",
      deviceMemory: 4,
      hardwareConcurrency: 4,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 11) Mobile",
      hardwareConcurrency: 8,
      gpuRenderer: "Mali-G31",
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 13) Mobile",
      hardwareConcurrency: 8,
      gpuRenderer: "Google SwiftShader",
    }),
    true
  );
});

test("old iOS <= 15 or dual-core iPhone or reduced-motion/save-data switches to legacy mode", () => {
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_8 like Mac OS X) Mobile",
      hardwareConcurrency: 4,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) Mobile",
      hardwareConcurrency: 2,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile",
      hardwareConcurrency: 6,
      reducedMotion: true,
    }),
    true
  );
  assert.equal(
    isLegacyPhoneHardware({
      ua: "Mozilla/5.0 (Linux; Android 14) Mobile",
      deviceMemory: 8,
      hardwareConcurrency: 8,
      saveData: true,
    }),
    true
  );
});
