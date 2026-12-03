import { describe, expect, it } from "vitest";
import { sourceOf } from "@/components/format";

describe("sourceOf", () => {
  it("names the platform and links its page", () => {
    expect(sourceOf({ source: "unstop", sourceUrl: "https://unstop.com/hackathons/x-1", registrationUrl: "https://unstop.com/hackathons/x-1" })).toEqual({
      label: "Unstop",
      href: "https://unstop.com/hackathons/x-1",
      alsoChecked: null,
    });
  });

  it("links the platform page and notes the aggregator when details came from elsewhere", () => {
    expect(sourceOf({ source: "devfolio", sourceUrl: "https://www.techsnap.in/x", registrationUrl: "https://x.devfolio.co/" })).toEqual({
      label: "Devfolio",
      href: "https://x.devfolio.co/",
      alsoChecked: "techsnap.in",
    });
  });

  it("uses the site's domain for organiser and other sources", () => {
    expect(sourceOf({ source: "other", sourceUrl: "https://www.hackindia.org/2027/x", registrationUrl: "https://hackindia.org/2027/x" }).label).toBe("hackindia.org");
    expect(sourceOf({ source: "gdg", sourceUrl: "https://gdg.community.dev/events/details/x/", registrationUrl: "https://gdg.community.dev/events/details/x/" }).label).toBe("GDG Community");
  });
});
