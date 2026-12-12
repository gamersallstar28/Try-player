"use client";
import {useEffect} from 'react';
import {mountPlayer} from '../lib/player-client';
export default function PlayerShell(){useEffect(()=>mountPlayer(),[]);return <>

  <div id={"st"} />
  <div id={"tap"} />
  <div id={"buf"} />
  <div id={"fx"} />
  <button id={"big"} aria-label={"Play"} hidden={true}>
    <svg viewBox={"0 0 24 24"}>
      <path className={"f"} d={"M7 4.5v15l12.5-7.5z"} />
    </svg>
  </button>
  <div id={"toast"} />
  <div id={"bar"} />
  <button id={"skip"}>{"Skip intro"}</button>
  <button id={"nx"}>
    <span id={"nxt"} />
    <small id={"nxc"} />
  </button>
  <div id={"mn"} />
  <section id={"settings"} hidden={true} aria-label={"Player settings"}>
    <button className={"close"} id={"closeSettings"} aria-label={"Close settings"}>{"✕"}</button>
    <h3>{"Player settings"}</h3>
    <div className={"setting"}>
      <label htmlFor={"fit"}>{"Aspect ratio"}</label>
      <select id={"fit"} defaultValue={"contain"}>
        <option value={"contain"}>{"Fit"}</option>
        <option value={"cover"}>{"Fill / zoom"}</option>
        <option value={"fill"}>{"Stretch"}</option>
      </select>
    </div>
    <div className={"setting"}>
      <label htmlFor={"brightness"}>{"Brightness"}</label>
      <input id={"brightness"} type={"range"} min={"25"} max={"175"} defaultValue={"100"} />
      <span id={"brightnessVal"}>{"100%"}</span>
    </div>
    <div className={"setting"}>
      <label htmlFor={"mirror"}>{"Mirror"}</label>
      <input id={"mirror"} type={"checkbox"} />
    </div>
    <div className={"setting"}>
      <label htmlFor={"loop"}>{"Loop"}</label>
      <input id={"loop"} type={"checkbox"} />
    </div>
    <div className={"setting"}>
      <label htmlFor={"autoNext"}>{"Auto next"}</label>
      <input id={"autoNext"} type={"checkbox"} defaultChecked={true} />
    </div>
    <div className={"setting"}>
      <label htmlFor={"subsize"}>{"Subtitle size"}</label>
      <input id={"subsize"} type={"range"} min={"75"} max={"175"} defaultValue={"100"} />
    </div>
    <div className={"setting"}>
      <label htmlFor={"subcolor"}>{"Subtitle color"}</label>
      <select id={"subcolor"} defaultValue={"white"}>
        <option value={"white"}>{"White"}</option>
        <option value={"yellow"}>{"Yellow"}</option>
        <option value={"cyan"}>{"Cyan"}</option>
        <option value={"lime"}>{"Green"}</option>
      </select>
    </div>
    <div className={"setting"}>
      <label htmlFor={"subopacity"}>{"Subtitle background"}</label>
      <input id={"subopacity"} type={"range"} min={"0"} max={"100"} defaultValue={"65"} />
    </div>
    <div className={"setting"}>
      <label htmlFor={"subdelay"}>{"Subtitle delay (s)"}</label>
      <input id={"subdelay"} type={"number"} min={"-10"} max={"10"} step={"0.5"} defaultValue={"0"} style={{"width": "70px"}} />
    </div>
    <label className={"setting"} htmlFor={"subupload"}>{"Upload local subtitle (.srt / .vtt)"}</label>
    <input type={"file"} id={"subupload"} accept={".srt,.vtt"} />
    <div className="setting"><label htmlFor="boost">Volume boost</label><select id="boost" defaultValue="100">{[100,150,200,300].map(n=><option key={n} value={n}>{n}%</option>)}</select></div>
    <div className="setting"><label htmlFor="autoplay">Autoplay new media</label><input id="autoplay" type="checkbox"/></div>
    <button id={"restart"} className={"full"}>{"↻ Restart from beginning"}</button>
    <button id={"resetSettings"} className={"full"}>{"Reset player settings"}</button>
    <button id={"shortcutToggle"} className={"full"} aria-expanded={"false"}>{"Keyboard shortcuts"}</button>
    <small id={"shortcutList"} hidden={true}>
      {"Space / K: play or pause"}
      <br />
      {"← / →: ±15s · J / L: ±10s"}
      <br />
      {"↑ / ↓: volume · M: mute"}
      <br />
      {"F: fullscreen · P: PiP · C: captions"}
      <br />
      {"0–9: seek by percentage · Home / End"}
      <br />
      {"< / >: speed · N: next episode · Esc: close"}
    </small>
  </section>
  <div id={"ep"} hidden={true}>
    <div className={"eh"}>
      <b>{"Episodes"}</b>
      <select id={"es"} aria-label={"Season"} />
      <button id={"ex"} aria-label={"Close"}>{"✕"}</button>
    </div>
    <div id={"el"} />
  </div>
  <div id={"ctl"}>
    <div id={"sk"} role={"slider"} tabIndex={"0"} aria-label={"Playback timeline"} aria-valuemin={"0"} aria-valuemax={"100"} aria-valuenow={"0"}>
      <i className={"t"} />
      <i className={"b"} />
      <i className={"p"} />
      <span id="markIntro" hidden style={{position:'absolute',height:4,background:'#68d9b1',pointerEvents:'none',opacity:.8,borderRadius:2}}/>
      <span id="markOutro" hidden style={{position:'absolute',height:4,background:'#f3bd6b',pointerEvents:'none',opacity:.8,borderRadius:2}}/>
      <u />
      <span id={"tip"}>{"0:00"}</span>
    </div>
    <div className={"r"}>
      <button id={"bp"} aria-label={"Play"}>
        <svg viewBox={"0 0 24 24"}>
          <path className={"f"} d={"M7 4.5v15l12.5-7.5z"} />
        </svg>
      </button>
      <button id={"bb"} aria-label={"Back 15 seconds"}>
        <svg viewBox={"0 0 24 24"}>
          <path d={"M3 12a9 9 0 1 0 3-6.7L3 8"} />
          <path d={"M3 3v5h5"} />
          <text x={"12"} y={"15.5"} textAnchor={"middle"} fontSize={"7"} fontWeight={"700"} stroke={"none"} fill={"currentColor"}>{"15"}</text>
        </svg>
      </button>
      <button id={"bfw"} aria-label={"Forward 15 seconds"}>
        <svg viewBox={"0 0 24 24"}>
          <path d={"M21 12a9 9 0 1 1-3-6.7L21 8"} />
          <path d={"M21 3v5h-5"} />
          <text x={"12"} y={"15.5"} textAnchor={"middle"} fontSize={"7"} fontWeight={"700"} stroke={"none"} fill={"currentColor"}>{"15"}</text>
        </svg>
      </button>
      <button id={"bm"} aria-label={"Mute"}>
        <svg viewBox={"0 0 24 24"}>
          <path className={"f"} d={"M4 9v6h4l5 4V5L8 9z"} />
          <path d={"M16.5 8.5a5 5 0 0 1 0 7"} />
        </svg>
      </button>
      <input id={"vol"} type={"range"} min={"0"} max={"1"} step={".05"} defaultValue={"1"} aria-label={"Volume"} />
      <span id={"tm"}>{"0:00 / 0:00"}</span>
      <span className={"sp"} />
      <button id={"bs"} aria-label={"Speed"}>
        <b style={{"fontSize": "13px"}} id={"sl"}>{"1x"}</b>
      </button>
      <button id={"bq"} aria-label={"Video quality"} hidden={true}>
        <svg viewBox={"0 0 24 24"}>
          <circle cx={"12"} cy={"12"} r={"3"} />
          <path d={"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"} />
        </svg>
      </button>
      <button id={"bc"} aria-label={"Subtitles"} hidden={true}>
        <svg viewBox={"0 0 24 24"}>
          <rect x={"3"} y={"5"} width={"18"} height={"14"} rx={"2"} />
          <path d={"M10 10.5a2 2 0 1 0 0 3M17 10.5a2 2 0 1 0 0 3"} />
        </svg>
      </button>
      <button id={"bi"} aria-label={"Picture in picture"} hidden={true}>
        <svg viewBox={"0 0 24 24"}>
          <rect x={"3"} y={"5"} width={"18"} height={"14"} rx={"2"} />
          <rect className={"f"} x={"12"} y={"11"} width={"7"} height={"5"} rx={"1"} />
        </svg>
      </button>
      <button id={"ba"} aria-label={"Audio tracks"} hidden={true}>
        <b style={{"fontSize": "12px"}}>{"Audio"}</b>
      </button>
      <button id={"bsettings"} aria-label={"Player settings"}>
        <svg viewBox={"0 0 24 24"}>
          <circle cx={"12"} cy={"12"} r={"3"} />
          <path d={"M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"} />
        </svg>
      </button>
      <button id={"bf"} aria-label={"Fullscreen"}>
        <svg viewBox={"0 0 24 24"}>
          <path d={"M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"} />
        </svg>
      </button>
    </div>
  </div>
  <div id={"ld"} className={"l2"}>
    <div>
      <b id={"bn"} />
      <i id={"bar0"} />
      <i id={"sp0"} />
    </div>
  </div>
  <div id={"msg"} hidden={true} />

</>;}
