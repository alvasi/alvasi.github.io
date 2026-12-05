import { describe, expect, it } from "vitest"
import { projectsByPlacement, skills, voice } from "./content"

describe("content", () => {
  it("returns the night string when dark", () => {
    expect(voice(true, "day", "night")).toBe("night")
    expect(voice(false, "day", "night")).toBe("day")
  })

  it("lists C++ before Java among languages", () => {
    const langs = skills.filter((skill) => skill.cat === "lang").map((skill) => skill.name)
    expect(langs.indexOf("C++")).toBeGreaterThan(-1)
    expect(langs.indexOf("C++")).toBeLessThan(langs.indexOf("Java"))
  })

  it("places Remix as the featured project with tiles and archive", () => {
    const featured = projectsByPlacement("featured")
    const tiles = projectsByPlacement("tile")
    const archive = projectsByPlacement("archive")
    expect(featured).toHaveLength(1)
    expect(featured[0]?.slug).toBe("morrow")
    expect(tiles.map((project) => project.slug)).toEqual(["task-coach", "remix-ide"])
    expect(archive.map((project) => project.slug)).toEqual([
      "wilting-flowers",
      "moodswings",
      "task-manager",
    ])
  })
})
