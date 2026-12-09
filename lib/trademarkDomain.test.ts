import assert from "node:assert/strict";
import test from "node:test";
import { extractOperatingDomain } from "./trademarkDomain";

test("extractOperatingDomain preserves non-.com TLDs such as .ro and multi-label .co.uk", () => {
  assert.equal(
    extractOperatingDomain(
      'High collision risk: Active commercial business "Azariada" is actively operating on azariada.ro. An established company is already trading under this brand identity.'
    ),
    "azariada.ro"
  );

  assert.equal(
    extractOperatingDomain(
      "Active commercial entity operating at example.co.uk. Potential Class 35/42 business name conflict."
    ),
    "example.co.uk"
  );
});

test("extractOperatingDomain falls back to conflict URL host instead of guessing .com", () => {
  assert.equal(
    extractOperatingDomain("Summary without domain match", "https://azariada.ro/"),
    "azariada.ro"
  );
});
