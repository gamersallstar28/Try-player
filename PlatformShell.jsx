// React rendering of the existing platform UI. Playback runtime is shared with classic mode.
import Head from "next/head";
import Script from "next/script";
export default function PlatformShell({route="/"}){return <>
<Head><title>VidPro — Embeddable Video Player Platform</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><meta name="description" content="Embeddable video player and developer API for authorized content."/><meta name="theme-color" content="#07152f"/><meta name="color-scheme" content="dark"/><link rel="stylesheet" href="/style.css"/><link rel="icon" href="/icon.svg"/><link rel="manifest" href="/manifest.webmanifest"/></Head>
  <svg width={"0"} height={"0"} style={{"position": "absolute"}} aria-hidden={"true"}>
    <defs>
      <symbol id={"play"} viewBox={"0 0 24 24"}>
        <path fill={"currentColor"} d={"M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"} />
      </symbol>
      <symbol id={"arr"} viewBox={"0 0 24 24"}>
        <path fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} d={"M5 12h14m-6-6 6 6-6 6"} />
      </symbol>
      <symbol id={"copy"} viewBox={"0 0 24 24"}>
        <g fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
          <rect x={"9"} y={"9"} width={"12"} height={"12"} rx={"2"} />
          <path d={"M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"} />
        </g>
      </symbol>
      <symbol id={"ok"} viewBox={"0 0 24 24"}>
        <path fill={"none"} stroke={"currentColor"} strokeWidth={"2.5"} strokeLinecap={"round"} strokeLinejoin={"round"} d={"m5 12.5 4.5 4.5L19 7.5"} />
      </symbol>
    </defs>
  </svg>
  <header className={"site-header"}>
    <nav aria-label={"Main navigation"}>
      <a className={"logo"} href={"/"} data-p={"/"}>
        {"VidPro"}
        <span>{" / Player"}</span>
      </a>
      <a href={"/"} data-p={"/"}>{"Home"}</a>
      <a href={"/demo"} data-p={"/demo"}>{"Test The Player"}</a>
      <a href={"/docs"} data-p={"/docs"}>{"Documentation"}</a>
      <a href={"/library"} data-p={"/library"}>{"Library"}</a>
      <a className={"api-link"} href={"/api/v1/status"} target={"_blank"} rel={"noopener"}>{"API status ↗"}</a>
    </nav>
  </header>
  <main>
    <section id={"home"} hidden={route==="/demo"||route==="/library"}>
      <div className={"hero-grid"}>
        <div className={"hero-copy"}>
          <div className={"eyebrow"}>
            <span className={"live-dot"} />
            {" YOUR EMBEDDABLE PLAYER PLATFORM"}
          </div>
          <h1 className={"wordmark"} id={"wm"}>{"VidPro"}</h1>
          <p className={"hero-tagline"}>
            {"One player."}
            <br />
            <span>{"Every website."}</span>
          </p>
          <p className={"lead"}>{"A customizable video player and developer API for your own licensed movie, TV and anime catalogs. Embed it anywhere you are authorized to distribute your content."}</p>
          <div className={"btns"}>
            <a className={"btn get-started"} href={"#docs"}>
              {"GET STARTED "}
              <svg className={"i"}>
                <use href={"#arr"} />
              </svg>
            </a>
            <a className={"btn o"} href={"/demo"} data-p={"/demo"}>
              {"Test The Player "}
              <svg className={"i"}>
                <use href={"#play"} />
              </svg>
            </a>
          </div>
          <div className={"stats"}>
            <div>
              <b>{"3"}</b>
              <span>{"Media types"}</span>
            </div>
            <div>
              <b>{"MP4"}</b>
              <span>{"+ HLS"}</span>
            </div>
            <div>
              <b>{"API"}</b>
              <span>{"+ JS SDK"}</span>
            </div>
          </div>
          <p className={"s live-note"}>
            <span className={"live-dot"} />
            {" Bring your own authorized video sources."}
          </p>
        </div>
        <div className={"hero-art"} aria-label={"Featured streaming artwork"}>
          <a className={"hero-doc-link"} href={"#docs"}>
            {"Documentation "}
            <svg className={"i"}>
              <use href={"#arr"} />
            </svg>
          </a>
          <div className={"art-glow"} />
          <div className={"art-grid poster-motion"} id={"heroPosterMotion"} aria-label={"Continuously moving TMDB movie and TV posters"}>
            <div className={"poster-lane lane-one"}>
              <div className={"poster-track"} />
            </div>
            <div className={"poster-lane lane-two"}>
              <div className={"poster-track"} />
            </div>
            <div className={"poster-lane lane-three"}>
              <div className={"poster-track"} />
            </div>
          </div>
        </div>
      </div>
      <section id={"docs"} className={"docs-inline"}>
        <span className={"pill sm"} id={"dtag"}>{"VidPro Player"}</span>
        <h1 style={{"fontSize": "clamp(44px,12vw,72px)"}}>{"Documentation"}</h1>
        <p className={"s"} style={{"fontSize": "20px", "maxWidth": "30em"}}>{"Add movies, TV shows and anime to your website with VidPro Player. It works through a simple iframe embed and needs almost no setup."}</p>
        <div className={"hd"}>
          <svg viewBox={"0 0 24 24"}>
            <use href={"#play"} style={{"fill": "none", "stroke": "currentColor", "strokeWidth": "1.6", "strokeLinejoin": "round"}} />
          </svg>
          <h2>{"Quick Start"}</h2>
        </div>
        <p className={"s"}>{"Get the player running on your website in minutes."}</p>
        <div className={"step"}>
          <i>{"1"}</i>
          {"Add the player"}
        </div>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c1"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c1"} />
        </div>
        <p className={"s"}>{"Other URL formats:"}</p>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c2"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c2"} />
        </div>
        <div className={"step"}>
          <i>{"2"}</i>
          {"Customize with parameters"}
        </div>
        <p className={"s"}>
          {"Add any of these to the end of the URL, for example "}
          <code>{"?color=ffffff&server=2"}</code>
          {". Set the parameters in your own integration and append them to the player URL."}
        </p>
        <div className={"panel"} style={{"margin": "16px 0", "padding": "8px 18px"}}>
          <table><tbody>
            <tr>
              <th>{"Name"}</th>
              <th>{"Description"}</th>
            </tr>
            <tr>
              <td>{"branding"}</td>
              <td>{"Name shown on the loading screen"}</td>
            </tr>
            <tr>
              <td>{"loading"}</td>
              <td>{"Loading screen style: 1, 2 or 3"}</td>
            </tr>
            <tr>
              <td>{"server"}</td>
              <td>{"Starting server number (1, 2, …)"}</td>
            </tr>
            <tr>
              <td>{"back"}</td>
              <td>{"true or false: show the back button"}</td>
            </tr>
            <tr>
              <td>{"subtitles"}</td>
              <td>{"Subtitle label, or off to turn them off by default"}</td>
            </tr>
            <tr>
              <td>{"color"}</td>
              <td>{"Player color, hex without #"}</td>
            </tr>
            <tr>
              <td>{"autoplay"}</td>
              <td>{"true or false (starts muted so browsers allow it)"}</td>
            </tr>
            <tr>
              <td>{"start"}</td>
              <td>{"Start time in seconds. Overrides resume"}</td>
            </tr>
            <tr>
              <td>{"autonext"}</td>
              <td>{"false to stop auto-playing the next episode"}</td>
            </tr>
            <tr>
              <td>{"muted"}</td>
              <td>{"true to start muted"}</td>
            </tr>
          </tbody></table>
        </div>
        <div className={"step"}>
          <i>{"3"}</i>
          {"Listen to player events"}
        </div>
        <p className={"s"}>{"Events: ready, play, pause, ended, time, next, episode, nosource, back."}</p>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c3"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c3"} />
        </div>
        <div className={"step"}>
          <i>{"4"}</i>
          {"Control the player"}
        </div>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c4"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c4"} />
        </div>
        <div className={"step"}>
          <i>{"5"}</i>
          {"Developer API"}
        </div>
        <p className={"s"}>{"Read-only JSON endpoints for TMDB metadata and for checking which titles have a source on this player."}</p>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c5"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c5"} />
        </div>
        <div className={"step"}>
          <i>{"6"}</i>
          {"JavaScript SDK"}
        </div>
        <p className={"s"}>{"One script tag gives you embed, events, remote control and the API wrapper."}</p>
        <div className={"code"}>
          <button className={"ico"} data-copy={"c6"} aria-label={"Copy code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"c6"} />
        </div>
        <div className={"hd"}>
          <h2>{"Built in"}</h2>
        </div>
        <p className={"s"}>{"TMDB posters and episode list, resume where you left off, skip intro/outro, next episode countdown, quality and speed menus, multiple subtitle tracks, picture in picture, double-tap to seek, keyboard shortcuts (space, arrows, M, F, C, P) and lock screen controls."}</p>
      </section>
    </section>
    <section id={"library"} hidden={route!=="/library"}>
      <h1>{"Library"}</h1>
      <p className={"s"} style={{"fontSize": "20px", "margin": "0 0 22px"}}>{"Browse available titles in the library."}</p>
      <input id={"lq"} type={"search"} placeholder={"Search titles"} aria-label={"Search titles"} autoComplete={"off"} />
      <div className={"lib"} id={"lib"} />
      <p className={"s empty"} id={"lempty"} hidden={true}>{"No titles are available yet."}</p>
    </section>
    <div id={"modal"} hidden={true} role={"dialog"} aria-modal={"true"} aria-label={"Player"}>
      <div className={"mbox"}>
        <button className={"ico mx"} id={"mx"} aria-label={"Close"}>
          <svg className={"i"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
            <path d={"M6 6l12 12M18 6 6 18"} />
          </svg>
        </button>
        <iframe id={"mf"} className={"frame"} style={{"margin": "0"}} allow={"autoplay; fullscreen; picture-in-picture"} allowFullScreen={true} title={"Player"} />
        <div id={"mt"} />
        <div id={"me"} className={"chips"} />
      </div>
    </div>
    <section id={"demo"} hidden={route!=="/demo"}>
      <h1>{"Test The Player"}</h1>
      <p className={"s"} style={{"fontSize": "20px", "margin": "0"}}>{"Configure your embed, preview playback and copy the integration code. The built-in demo is an original local test video."}</p>
      <div className={"panel"}>
        <h2>{"Configuration"}</h2>
        <p className={"s"}>{"Customize your player embed."}</p>
        <label htmlFor={"type"}>{"Media Type"}</label>
        <select id={"type"} defaultValue={"movie"}>
          <option value={"movie"}>{"Movie"}</option>
          <option value={"tv"}>{"TV Series"}</option>
          <option value={"anime"}>{"Anime"}</option>
        </select>
        <label htmlFor={"cid"} className={"k"}>{"Content"}</label>
        <input id={"cid"} defaultValue={"vidpro-demo"} autoCapitalize={"off"} autoComplete={"off"} spellCheck={"false"} />
        <div className={"row"} id={"se"} style={{"marginTop": "14px"}}>
          <input id={"ss"} inputMode={"numeric"} defaultValue={"1"} aria-label={"Season"} />
          <input id={"ee"} inputMode={"numeric"} defaultValue={"1"} aria-label={"Episode"} />
        </div>
        <hr />
        <h3 className={"k"} style={{"marginTop": "28px", "fontSize": "20px"}}>{"Parameters"}</h3>
        <label htmlFor={"br"}>{"Branding"}</label>
        <input id={"br"} placeholder={"Default VidPro branding"} />
        <label htmlFor={"ld"}>{"Loading Screen"}</label>
        <select id={"ld"} defaultValue={"2"}>
          <option>{"1"}</option>
          <option>{"2"}</option>
          <option>{"3"}</option>
        </select>
        <label htmlFor={"sv"}>{"Server"}</label>
        <select id={"sv"} defaultValue={""}>
          <option value={""}>{"Select server"}</option>
          <option>{"1"}</option>
          <option>{"2"}</option>
          <option>{"3"}</option>
          <option>{"4"}</option>
          <option>{"5"}</option>
          <option>{"6"}</option>
        </select>
        <div className={"row"}>
          <div>
            <label htmlFor={"bk"}>{"Back Button"}</label>
            <select id={"bk"} defaultValue={"True"}>
              <option>{"True"}</option>
              <option>{"False"}</option>
            </select>
          </div>
          <div>
            <label htmlFor={"sb"}>{"Subtitles"}</label>
            <input id={"sb"} placeholder={"English"} />
          </div>
        </div>
        <div className={"row w"}>
          <div>
            <label htmlFor={"ap"}>{"Autoplay"}</label>
            <select id={"ap"} defaultValue={"false"}>
              <option value={"false"}>{"Off"}</option>
              <option value={"true"}>{"On (muted)"}</option>
            </select>
          </div>
          <div>
            <label htmlFor={"an"}>{"Auto next"}</label>
            <select id={"an"} defaultValue={"true"}>
              <option value={"true"}>{"On"}</option>
              <option value={"false"}>{"Off"}</option>
            </select>
          </div>
          <div>
            <label htmlFor={"start"}>{"Start time (seconds)"}</label>
            <input id={"start"} type={"number"} min={"0"} placeholder={"Resume"} />
          </div>
        </div>
        <label htmlFor={"co"}>{"Player Color"}</label>
        <input id={"co"} placeholder={"e.g. FFFFFF"} maxLength={"7"} autoCapitalize={"off"} spellCheck={"false"} />
        <div className={"btns"} style={{"marginTop": "34px"}}>
          <button id={"go"} style={{"width": "100%"}}>
            <svg className={"i"}>
              <use href={"#play"} />
            </svg>
            {"Load Player"}
          </button>
          <button className={"o sm"} id={"demoPreset"}>{"Movie Demo"}</button>
          <button className={"o sm"} id={"seriesPreset"}>{"Series Demo"}</button>
          <button className={"o sm"} id={"openPlayer"}>{"Open Player ↗"}</button>
          <button className={"o sm"} id={"resetConfig"}>{"Reset"}</button>
        </div>
        <div className={"urlbar"}>
          <span>{"Player URL"}</span>
          <code id={"url"}>{"—"}</code>
          <button className={"ico"} id={"cu"} aria-label={"Copy player URL"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
        </div>
        <div className={"code embed-code"}>
          <button className={"ico"} id={"copyEmbed"} aria-label={"Copy iframe code"}>
            <svg className={"i"}>
              <use href={"#copy"} />
            </svg>
          </button>
          <pre id={"embedCode"} />
        </div>
        <p className={"s"} id={"copyStatus"} role={"status"} />
      </div>
      <iframe id={"pv"} className={"frame"} allow={"autoplay; fullscreen; picture-in-picture"} allowFullScreen={true} hidden={true} title={"Player preview"} />
    </section>
  </main>
<Script src="/home-runtime.js" strategy="afterInteractive" />
</>;}
