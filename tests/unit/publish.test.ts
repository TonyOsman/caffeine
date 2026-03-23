import { describe, expect, it } from "vitest";

function applyPublishTransition(action: "publish" | "unpublish") {
  if (action === "publish") {
    return { status: "PUBLISHED", publishedAt: true };
  }
  return { status: "DRAFT", publishedAt: false };
}

describe("publish transitions", () => {
  it("publishes", () => {
    expect(applyPublishTransition("publish")).toEqual({ status: "PUBLISHED", publishedAt: true });
  });

  it("unpublishes", () => {
    expect(applyPublishTransition("unpublish")).toEqual({ status: "DRAFT", publishedAt: false });
  });
});