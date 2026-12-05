import { useState, useRef, useEffect, type CSSProperties, type ReactNode } from "react"
import { Aquarius } from "./Aquarius"
import {
  copy,
  education,
  experience,
  links,
  navItems,
  paletteCycle,
  projectsByPlacement,
  skills,
  voice,
  type Project,
} from "./content"

export const THEME_KEY = "alva-theme"

function canvasToken() {
  return getComputedStyle(document.documentElement).getPropertyValue("--p-canvas").trim()
}

function Reveal({
  children,
  className = "",
  delay = 0,
  style,
}: {
  children: ReactNode
  className?: string
  delay?: number
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in")
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in")
          return
        }
        el.classList.remove("is-in")
        const leftThroughTop = entry.boundingClientRect.top < 0
        el.classList.toggle("is-from-top", leftThroughTop)
        el.classList.toggle("is-from-bottom", !leftThroughTop)
      },
      { threshold: 0.12, rootMargin: "-6% 0px -8% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${className}`.trim()}
      style={{ ...style, transitionDelay: delay ? `${delay}ms` : undefined }}
    >
      {children}
    </div>
  )
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dark ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </>
      ) : (
        <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z" />
      )}
    </svg>
  )
}

function ExtLink({
  href,
  children,
  className,
  label,
  kind,
}: {
  href: string
  children: ReactNode
  className?: string
  label: string
  kind?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={`${label} (opens in a new tab)`}
      {...(kind ? { "data-kind": kind } : {})}
    >
      {children}
    </a>
  )
}

const MOBILE_NAV = "(max-width: 900px)"

function Nav({
  dark,
  onToggle,
  cueNight,
  menuOpen,
  onMenuOpenChange,
}: {
  dark: boolean
  onToggle: () => void
  cueNight: boolean
  menuOpen: boolean
  onMenuOpenChange: (open: boolean) => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const nav = navRef.current
    const isMobile = () => window.matchMedia(MOBILE_NAV).matches
    if (!isMobile()) return

    const focusables = () => {
      if (!nav) return []
      return [...nav.querySelectorAll<HTMLElement>("a.nav-link, .theme-toggle, .nav-burger")]
        .filter((el) => getComputedStyle(el).display !== "none")
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onMenuOpenChange(false)
        burgerRef.current?.focus()
        return
      }
      if (e.key !== "Tab") return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target
      if (!(target instanceof Node) || nav?.contains(target)) return
      if (target instanceof Element && target.closest(".nav-backdrop")) return
      burgerRef.current?.focus()
    }

    const onResize = () => {
      if (window.matchMedia("(min-width: 901px)").matches) onMenuOpenChange(false)
    }

    window.addEventListener("keydown", onKey)
    document.addEventListener("focusin", onFocusIn)
    window.addEventListener("resize", onResize)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("focusin", onFocusIn)
      window.removeEventListener("resize", onResize)
    }
  }, [menuOpen, onMenuOpenChange])

  return (
    <header>
      <nav
        ref={navRef}
        className={`site-nav${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}
      >
        <div className="site-nav-inner">
          <span className="nav-brand">{voice(dark, copy.brand.light, copy.brand.dark)}</span>
          <div id="site-nav-menu" className={`site-nav-links${menuOpen ? " is-open" : ""}`}>
            {navItems.map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                className="nav-link"
                onClick={() => onMenuOpenChange(false)}
              >
                {label}
              </a>
            ))}
          </div>
          <div className="site-nav-actions">
            <span className="theme-toggle-wrap">
              {cueNight && !dark && <span className="night-cue-label">{copy.nightCue}</span>}
              <button
                type="button"
                className={`theme-toggle${cueNight && !dark ? " is-cue" : ""}`}
                onClick={onToggle}
                aria-label={voice(dark, copy.themeAria.light, copy.themeAria.dark)}
              >
                <ThemeIcon dark={dark} />
              </button>
            </span>
            <button
              ref={burgerRef}
              type="button"
              className="nav-burger"
              aria-expanded={menuOpen}
              aria-controls="site-nav-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => onMenuOpenChange(!menuOpen)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>
    </header>
  )
}

function Hero({ dark }: { dark: boolean }) {
  return (
    <section id="hero" className="site-section-hero">
      <div className="site-wrap hero-stage">
        <div className="hero-in">
          {!dark && (
            <p className="eyebrow hero-eyebrow">{copy.eyebrow.light}</p>
          )}
          <h1 className="hero-title">
            {dark ? (
              <>
                <span className="hero-kicker hero-kicker-night">{copy.heroKickerDark}</span>
                <strong className="hero-name">{copy.heroName.dark}</strong>
              </>
            ) : (
              <>
                <span className="hero-kicker">{copy.heroKickerLight}</span>
                <em className="hero-name">{copy.heroName.light}</em>
              </>
            )}
          </h1>
          <p className="hero-lede">{voice(dark, copy.heroLede.light, copy.heroLede.dark)}</p>
          <a href="#projects" className="btn btn-fill">
            {voice(dark, copy.heroCta.light, copy.heroCta.dark)}
          </a>
        </div>
        {dark && (
          <Reveal className="aquarius-reveal">
            <Aquarius />
          </Reveal>
        )}
      </div>
    </section>
  )
}

function About({ dark }: { dark: boolean }) {
  return (
    <section id="about" className="site-section section-rule">
      <div className="site-wrap about-grid">
        <Reveal>
          <h2 className="section-title" style={{ marginBottom: "1.5rem" }}>
            {voice(dark, copy.aboutTitle.light, copy.aboutTitle.dark)}
          </h2>
          <p className="copy">{voice(dark, copy.aboutP1.light, copy.aboutP1.dark)}</p>
          <p className="copy">{voice(dark, copy.aboutP2.light, copy.aboutP2.dark)}</p>
        </Reveal>
        <Reveal delay={120}>
          <h3 className="kicker kicker-skills">{voice(dark, copy.skillsTitle.light, copy.skillsTitle.dark)}</h3>
          <p className="skill-list">
            {skills.map((skill) => skill.name).join(" · ")}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="project-links">
      {project.github && (
        <ExtLink href={project.github} className="project-link" label="GitHub" kind="github">
          GitHub ↗
        </ExtLink>
      )}
      {project.live && (
        <ExtLink href={project.live} className="project-link" label="Live site" kind="live">
          Live ↗
        </ExtLink>
      )}
    </div>
  )
}

function ProjectMedia({ project, size = "tile" }: { project: Project; size?: "featured" | "tile" }) {
  const kind = project.media.kind
  return (
    <div
      className={`project-media project-media-${kind} project-media-${size}`}
      role="img"
      aria-label={project.media.alt}
    >
      {kind === "ide" && (
        <div className="media-ide" aria-hidden="true">
          <div className="media-ide-chrome">
            <span className="media-dot" />
            <span className="media-dot" />
            <span className="media-dot" />
            <span className="media-ide-chrome-title">Solidity IDE</span>
          </div>
          <div className="media-ide-body">
            <aside className="media-ide-rail" aria-hidden="true">
              <span /><span /><span /><span />
            </aside>
            <aside className="media-ide-files">
              <p className="media-ide-files-label">Explorer</p>
              <ul>
                <li className="is-folder">contracts</li>
                <li className="is-file is-active">TokenVault.sol</li>
                <li className="is-file">VaultFactory.sol</li>
                <li className="is-folder">tests</li>
                <li className="is-file">vault.spec.ts</li>
              </ul>
            </aside>
            <div className="media-ide-editor">
              <div className="media-ide-tabs">
                <span className="is-active">TokenVault.sol</span>
                <span>VaultFactory.sol</span>
              </div>
              <pre className="media-ide-code">
                <code>
                  <span className="tok-kw">pragma</span> <span className="tok-type">solidity</span> <span className="tok-num">^0.8.20</span>;{"\n"}
                  <span className="tok-kw">import</span> <span className="tok-str">&quot;./Ownable.sol&quot;</span>;{"\n\n"}
                  <span className="tok-kw">contract</span> <span className="tok-type">TokenVault</span> {"{"}{"\n"}
                  {"  "}<span className="tok-kw">function</span> <span className="tok-fn">deposit</span>() <span className="tok-kw">external</span> <span className="tok-kw">payable</span> {"{"}{"\n"}
                  {"    "}balances[msg.sender] += msg.value;{"\n"}
                  {"  }"}{"\n"}
                  {"}"}
                </code>
              </pre>
            </div>
            <aside className="media-ide-security">
              <div className="media-ide-gauge">
                <strong>84</strong>
                <span>/100</span>
              </div>
              <p className="media-ide-gauge-label">Security · Good</p>
              <ul className="media-ide-risks">
                <li><span>Access Control</span><em>92</em></li>
                <li><span>Input Validation</span><em>78</em></li>
                <li><span>Reentrancy</span><em>81</em></li>
              </ul>
              <p className="media-ide-findings">0 critical · 2 medium · 5 low</p>
            </aside>
          </div>
        </div>
      )}
      {kind === "menubar" && (
        <div className="media-menubar" aria-hidden="true">
          <div className="media-menubar-os">
            <span /><span /><span />
          </div>
          <div className="media-menubar-panel">
            <header className="media-menubar-head">
              <strong>Task Coach</strong>
              <span>3 quizzes</span>
            </header>
            <p className="media-menubar-q">Binary Search Trees — time complexity of search?</p>
            <ul className="media-menubar-choices">
              <li>A · O(n)</li>
              <li className="is-selected">B · O(log n)</li>
              <li>C · O(1)</li>
            </ul>
            <div className="media-menubar-actions">
              <span>Explain</span>
              <span className="is-primary">Submit</span>
            </div>
          </div>
        </div>
      )}
      {kind === "phone" && (
        <div className="media-phone" aria-hidden="true">
          <div className="media-phone-screen">
            <p className="media-phone-kicker">Friday · May 16</p>
            <h4 className="media-phone-title">Your digest</h4>
            <p className="media-phone-lede">Three things to notice today.</p>
            <ul className="media-phone-list">
              <li>Built a solid prototype</li>
              <li>Caught a tricky edge case</li>
              <li>Read a chapter on spacing</li>
            </ul>
            <div className="media-phone-ai">AI reflection ready</div>
          </div>
        </div>
      )}
      {kind === "web" && (
        <div className="media-web" aria-hidden="true">
          <span /><span /><span />
        </div>
      )}
      {kind === "orchard" && (
        <div className="media-orchard" aria-hidden="true">
          <p className="media-orchard-kicker">Room · AB3K</p>
          <p className="media-orchard-word">W _ L T _ N G</p>
          <div className="media-orchard-row">
            <span className="is-up" />
            <span className="is-up" />
            <span className="is-drop" />
            <span className="is-up" />
            <span className="is-drop" />
            <span className="is-up" />
          </div>
          <p className="media-orchard-meta">2 misses · your turn</p>
        </div>
      )}
    </div>
  )
}

function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className="project-featured">
      <Reveal className="project-featured-media">
        <ProjectMedia project={project} size="featured" />
      </Reveal>
      <Reveal className="project-featured-copy" delay={80}>
        <p className="project-featured-eyebrow">{copy.projectsFeaturedEyebrow}</p>
        <h3 className="project-featured-title">{project.name}</h3>
        <p className="project-featured-outcome">{project.outcome}</p>
        <p className="project-featured-desc">{project.description}</p>
        <p className="project-featured-stack">{project.stack.join(" / ")}</p>
        <div className="project-featured-actions">
          {project.github && (
            <ExtLink href={project.github} className="btn btn-fill" label="GitHub" kind="github">
              View on GitHub
            </ExtLink>
          )}
          {project.live && (
            <ExtLink href={project.live} className="project-link" label="Live site" kind="live">
              Live ↗
            </ExtLink>
          )}
        </div>
      </Reveal>
    </article>
  )
}

function ProjectTile({ project, accent }: { project: Project; accent: string }) {
  return (
    <article className="project-tile" style={{ ["--card-accent" as string]: accent }}>
      <div className="project-tile-body">
        <div className="project-card-head">
          <h3 className="project-card-title">{project.name}</h3>
          {project.outcome.toLowerCase().includes("progress") ? (
            <span className="project-status">{project.outcome}</span>
          ) : (
            <span className="project-kind">{project.kind}</span>
          )}
        </div>
        <p className="project-tile-hook">{project.hook}</p>
        <ProjectLinks project={project} />
      </div>
      <ProjectMedia project={project} size="tile" />
    </article>
  )
}

function Projects({ dark }: { dark: boolean }) {
  const featured = projectsByPlacement("featured")[0]
  const tiles = projectsByPlacement("tile")
  const archive = projectsByPlacement("archive")

  return (
    <section id="projects" className="site-section section-rule">
      <div className="site-wrap site-wrap-work">
        <Reveal>
          <h2 className="section-title">{voice(dark, copy.projectsTitle.light, copy.projectsTitle.dark)}</h2>
          <p className="section-intro">{voice(dark, copy.projectsIntro.light, copy.projectsIntro.dark)}</p>
        </Reveal>

        {featured && <FeaturedProject project={featured} />}

        <Reveal className="project-support-head">
          <p className="kicker">{copy.projectsSupportKicker}</p>
          <h3 className="project-support-title">{copy.projectsSupportTitle}</h3>
          <p className="project-support-intro">{copy.projectsSupportIntro}</p>
        </Reveal>

        <div className="project-tile-grid reveal-stagger">
          {tiles.map((project, i) => (
            <Reveal key={project.slug}>
              <ProjectTile project={project} accent={paletteCycle[i % paletteCycle.length]} />
            </Reveal>
          ))}
        </div>

        {archive.length > 0 && (
          <Reveal className="project-archive">
            <h3 className="kicker project-archive-label">{copy.projectsArchive}</h3>
            <ul className="project-archive-list">
              {archive.map((project) => (
                <li key={project.slug} className="project-archive-item">
                  <span className="project-archive-name">{project.name}</span>
                  <span className="project-archive-sep" aria-hidden="true">·</span>
                  <span className="project-archive-outcome">{project.outcome}</span>
                  {project.github && (
                    <>
                      <span className="project-archive-sep" aria-hidden="true">·</span>
                      <ExtLink href={project.github} className="project-archive-link" label="GitHub">
                        GitHub ↗
                      </ExtLink>
                    </>
                  )}
                  {project.live && (
                    <>
                      <span className="project-archive-sep" aria-hidden="true">·</span>
                      <ExtLink href={project.live} className="project-archive-link" label="Live site">
                        {project.live.includes("devpost") ? "Devpost ↗" : "Live ↗"}
                      </ExtLink>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  )
}

function Resume({ dark }: { dark: boolean }) {
  return (
    <section id="resume" className="site-section site-section-muted section-rule">
      <div className="site-wrap">
        <Reveal className="section-intro resume-head">
          <div>
            <h2 className="section-title">{voice(dark, copy.resumeTitle.light, copy.resumeTitle.dark)}</h2>
            <p className="copy">{voice(dark, copy.resumeIntro.light, copy.resumeIntro.dark)}</p>
          </div>
          <ExtLink href={links.cv} className="btn btn-outline" label="Download PDF">
            {copy.resumePdf}
          </ExtLink>
        </Reveal>

        <Reveal>
          <h3 className="kicker kicker-experience">{copy.experienceHeading}</h3>
        </Reveal>

        <div className="timeline-stack">
          <div className="timeline-line" />
          {experience.map((job, i) => (
            <Reveal key={job.company} delay={i * 80} className="timeline-item">
              <div className="timeline-dot" />
              <div className="entry-head entry-head-job">
                <div>
                  <span className="entry-title">{job.role}</span>
                  <span className="entry-org">· {job.company}</span>
                </div>
                <div className="entry-meta">
                  <span>{job.location}</span>
                  <span className="entry-period">{job.period}</span>
                </div>
              </div>
              {job.about && <p className="entry-about">{job.about}</p>}
              <ul className="entry-list">
                {job.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h3 className="kicker kicker-education">{copy.educationHeading}</h3>
        </Reveal>

        <div className="timeline-stack">
          <div className="timeline-line" />
          {education.map((ed, i) => (
            <Reveal key={ed.degree} delay={i * 80} className="timeline-item">
              <div className="timeline-dot" />
              <div className="entry-head">
                <div>
                  <span className="entry-title">{ed.degree}</span>
                  <span className="entry-org">· {ed.school}</span>
                </div>
                <span className="entry-period">{ed.period}</span>
              </div>
              {ed.note && <p className="entry-note">{ed.note}</p>}
              {ed.bullets && (
                <ul className="entry-list">
                  {ed.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact({ dark }: { dark: boolean }) {
  return (
    <footer id="contact" className="site-section section-rule contact-section">
      <div className="site-wrap">
        <Reveal>
          <h2 className="section-title">{voice(dark, copy.contactTitle.light, copy.contactTitle.dark)}</h2>
          <p className="copy contact-lede">{voice(dark, copy.contactLede.light, copy.contactLede.dark)}</p>
          <div className="contact-links">
            <a href={links.email} className="contact-email">{links.emailLabel}</a>
            <ExtLink href={links.github} className="contact-social" label="GitHub">GitHub</ExtLink>
            <ExtLink href={links.linkedin} className="contact-social" label="LinkedIn">LinkedIn</ExtLink>
          </div>
          <p className="copyright">{copy.copyright}</p>
        </Reveal>
      </div>
    </footer>
  )
}

export function storedNight() {
  try {
    return localStorage.getItem(THEME_KEY) === "night"
  } catch {
    return false
  }
}

function applyChrome(dark: boolean) {
  const root = document.documentElement
  if (dark) root.setAttribute("data-dark", "true")
  else root.removeAttribute("data-dark")
  root.style.colorScheme = dark ? "dark" : "light"
  root.style.backgroundColor = ""
  document.body.style.backgroundColor = ""
  const mount = document.getElementById("root")
  if (mount) mount.style.backgroundColor = ""
  const colorScheme = document.querySelector('meta[name="color-scheme"]')
  if (colorScheme) colorScheme.setAttribute("content", dark ? "dark" : "light")

  const paintThemeColor = () => {
    const canvas = canvasToken()
    if (!canvas) return
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove())
    const theme = document.createElement("meta")
    theme.name = "theme-color"
    theme.content = canvas
    document.head.appendChild(theme)
  }
  paintThemeColor()
  requestAnimationFrame(paintThemeColor)
}

export default function App() {
  const [dark, setDark] = useState(storedNight)
  const [cueNight, setCueNight] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    applyChrome(dark)
    try {
      localStorage.setItem(THEME_KEY, dark ? "night" : "light")
    } catch {
      /* private mode */
    }
  }, [dark])

  useEffect(() => {
    if (dark) {
      setCueNight(false)
      return
    }
    const contact = document.getElementById("contact")
    if (!contact) return
    const io = new IntersectionObserver(
      ([entry]) => setCueNight(entry.isIntersecting),
      { threshold: 0.35 },
    )
    io.observe(contact)
    return () => io.disconnect()
  }, [dark])

  return (
    <div className="site-root" {...(dark ? { "data-dark": "true" } : {})}>
      {dark && (
        <div className="night-sky" aria-hidden="true">
          <div className="night-sky__nebula night-sky__nebula--sage" />
          <div className="night-sky__nebula night-sky__nebula--rose" />
          <div className="night-sky__veil" />
          <div className="night-sky__stars" />
          <div className="night-sky__grain" />
        </div>
      )}
      <a className="skip-link" href="#main" {...(menuOpen ? { inert: true } : {})}>
        Skip to content
      </a>
      <Nav
        dark={dark}
        onToggle={() => setDark((d) => !d)}
        cueNight={cueNight}
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
      />
      {menuOpen && (
        <button
          type="button"
          className="nav-backdrop"
          aria-label="Dismiss menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <main id="main" {...(menuOpen ? { inert: true } : {})}>
        <Hero dark={dark} />
        <About dark={dark} />
        <Projects dark={dark} />
        <Resume dark={dark} />
        <Contact dark={dark} />
      </main>
    </div>
  )
}
