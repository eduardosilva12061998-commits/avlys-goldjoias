import { describe, expect, it } from "vitest";
import { initObservability } from "./index";

describe("initObservability", () => {
  it("não carrega nenhuma ferramenta sem chaves", async () => {
    await expect(initObservability({ MODE: "test", DEV: true, PROD: false, SSR: false, BASE_URL: "/" } as ImportMetaEnv)).resolves.toEqual(
      [],
    );
  });
});
