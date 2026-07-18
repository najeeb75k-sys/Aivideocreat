import React, { useState, useRef } from "react";
import { Play, Pause, Sparkles, Film, Mic, Image as ImageIcon, Download, RotateCcw, ChevronRight } from "lucide-react";

const SAMPLE_TOPICS = [
  "5 mistakes new gym goers make",
  "How compound interest actually works",
  "3 Karachi street foods you must try",
];

function makeScenes(topic) {
  const t = topic.trim() || "your topic";
  return [
    { id: 1, caption: `Hook: "${t}" — kya aap yeh jaante hain?`, duration: 3 },
    { id: 2, caption: `Point 1: ${t} ka sabse bara fact`, duration: 4 },
    { id: 3, caption: `Point 2: log yahan galti karte hain`, duration: 4 },
    { id: 4, caption: `Point 3: is se bachne ka tareeqa`, duration: 4 },
    { id: 5, caption: `CTA: Follow karein aur zyada ke liye`, duration: 3 },
  ];
}

const STAGES = [
  { key: "script", label: "Script", icon: Sparkles },
  { key: "voice", label: "Voiceover", icon: Mic },
  { key: "visuals", label: "Visuals", icon: ImageIcon },
  { key: "render", label: "Render", icon: Film },
];

export default function ReelForge() {
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState("idle"); // idle | generating | ready
  const [stageIdx, setStageIdx] = useState(-1);
  const [scenes, setScenes] = useState([]);
  const [activeScene, setActiveScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timeoutsRef = useRef([]);

  const clearTimers = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  };

  const generate = () => {
    if (!topic.trim() || status === "generating") return;
    clearTimers();
    setStatus("generating");
    setScenes([]);
    setStageIdx(0);
    const built = makeScenes(topic);

    STAGES.forEach((_, i) => {
      const t = setTimeout(() => {
        setStageIdx(i);
        if (i === STAGES.length - 1) {
          const t2 = setTimeout(() => {
            setScenes(built);
            setStatus("ready");
            setActiveScene(0);
            setStageIdx(-1);
          }, 700);
          timeoutsRef.current.push(t2);
        }
      }, i * 750);
      timeoutsRef.current.push(t);
    });
  };

  const reset = () => {
    clearTimers();
    setStatus("idle");
    setScenes([]);
    setStageIdx(-1);
    setPlaying(false);
    setTopic("");
  };

  const togglePlay = () => {
    if (!scenes.length) return;
    if (playing) {
      setPlaying(false);
      return;
    }
    setPlaying(true);
    let i = activeScene;
    const step = () => {
      setActiveScene(i);
      const scene = scenes[i];
      const t = setTimeout(() => {
        i = (i + 1) % scenes.length;
        if (i === 0) {
          setPlaying(false);
          setActiveScene(0);
          return;
        }
        step();
      }, scene.duration * 1000);
      timeoutsRef.current.push(t);
    };
    step();
  };

  const totalDuration = scenes.reduce((s, sc) => s + sc.duration, 0);

  return (
    <div className="min-h-screen w-full bg-[#120F17] text-[#F3F1F6] font-sans relative overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Anton', sans-serif; }
        .font-body { font-family: 'Manrope', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .sprocket {
          background-image: radial-gradient(circle, #2A2433 2px, transparent 2px);
          background-size: 18px 18px;
          background-position: 9px center;
        }
        @keyframes pulseBar { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
        .pulse-bar { animation: pulseBar 1.1s ease-in-out infinite; }
      `}</style>

      <div className="h-2 sprocket border-b border-[#2A2433]" />

      {/* Header */}
      <header className="max-w-5xl mx-auto px-6 pt-10 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#FF4D8D] uppercase mb-3">
          <Film size={14} /> Text → Short Video
        </div>
        <h1 className="font-display text-4xl sm:text-5xl tracking-wide leading-[1.05]">
          REEL<span className="text-[#FF4D8D]">FORGE</span>
        </h1>
        <p className="font-body text-[#A79FB0] mt-3 max-w-xl">
          Ek topic likhein — script, voiceover aur visuals AI khud jor kar
          aapke liye ek short vertical video ka storyboard tayyar karega.
        </p>
      </header>

      {/* Input */}
      <section className="max-w-5xl mx-auto px-6">
        <div className="bg-[#1B1722] border border-[#2A2433] rounded-2xl p-5 sm:p-6">
          <label className="font-mono text-xs uppercase tracking-widest text-[#8B8497] block mb-2">
            Topic
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              placeholder="e.g. 5 mistakes new gym goers make"
              className="flex-1 bg-[#120F17] border border-[#332C3D] focus:border-[#FF4D8D] outline-none rounded-xl px-4 py-3 font-body text-[#F3F1F6] placeholder:text-[#5F5768] transition-colors"
            />
            <button
              onClick={generate}
              disabled={!topic.trim() || status === "generating"}
              className="font-body font-semibold rounded-xl px-5 py-3 bg-[#FF4D8D] text-[#120F17] hover:bg-[#ff6b9e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles size={17} />
              {status === "generating" ? "Generating…" : "Generate video"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {SAMPLE_TOPICS.map((s) => (
              <button
                key={s}
                onClick={() => setTopic(s)}
                className="text-xs font-body text-[#A79FB0] border border-[#2A2433] hover:border-[#7C5CFF] hover:text-[#F3F1F6] rounded-full px-3 py-1.5 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Pipeline progress */}
        {status === "generating" && (
          <div className="mt-6 flex items-center justify-between gap-2">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              const active = i === stageIdx;
              const done = i < stageIdx;
              return (
                <div key={s.key} className="flex-1 flex items-center gap-2">
                  <div
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 border font-mono text-xs uppercase tracking-wide flex-1 ${
                      active
                        ? "border-[#7C5CFF] text-[#7C5CFF] pulse-bar"
                        : done
                        ? "border-[#FF4D8D]/50 text-[#FF4D8D]/70"
                        : "border-[#2A2433] text-[#5F5768]"
                    }`}
                  >
                    <Icon size={14} /> {s.label}
                  </div>
                  {i < STAGES.length - 1 && (
                    <ChevronRight size={14} className="text-[#332C3D] shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Result */}
      {status === "ready" && (
        <section className="max-w-5xl mx-auto px-6 mt-10 pb-16 grid md:grid-cols-[260px_1fr] gap-8">
          {/* Phone preview */}
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#8B8497] mb-3">
              Preview · {totalDuration}s
            </div>
            <div className="relative w-full aspect-[9/16] rounded-[1.75rem] border-4 border-[#2A2433] bg-gradient-to-br from-[#241F2E] to-[#120F17] overflow-hidden flex flex-col justify-end">
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-14 h-1.5 rounded-full bg-[#332C3D]" />
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
                <p className="font-display text-xl leading-snug text-[#F3F1F6]">
                  {scenes[activeScene]?.caption}
                </p>
              </div>
              <div className="relative z-10 p-3 flex gap-1">
                {scenes.map((sc, i) => (
                  <div
                    key={sc.id}
                    className="h-1 rounded-full flex-1 bg-[#332C3D] overflow-hidden"
                  >
                    <div
                      className={`h-full bg-[#FF4D8D] transition-all ${
                        i < activeScene
                          ? "w-full"
                          : i === activeScene && playing
                          ? "w-full duration-[3000ms]"
                          : "w-0"
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={togglePlay}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 bg-[#7C5CFF] text-[#120F17] font-body font-semibold hover:bg-[#9277ff] transition-colors"
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {playing ? "Pause" : "Preview"}
              </button>
              <button
                title="Export requires connecting a rendering API — see notes below"
                className="rounded-xl px-3 py-2.5 border border-[#2A2433] text-[#8B8497] hover:text-[#F3F1F6] hover:border-[#7C5CFF] transition-colors"
              >
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* Storyboard */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="font-mono text-xs uppercase tracking-widest text-[#8B8497]">
                Storyboard · {scenes.length} scenes
              </div>
              <button
                onClick={reset}
                className="flex items-center gap-1.5 text-xs font-mono text-[#8B8497] hover:text-[#FF4D8D] transition-colors"
              >
                <RotateCcw size={12} /> Start over
              </button>
            </div>
            <div className="space-y-2.5">
              {scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    setPlaying(false);
                    setActiveScene(i);
                  }}
                  className={`w-full text-left flex items-start gap-4 rounded-xl border p-4 transition-colors ${
                    activeScene === i
                      ? "border-[#FF4D8D] bg-[#241926]"
                      : "border-[#2A2433] bg-[#1B1722] hover:border-[#332C3D]"
                  }`}
                >
                  <span className="font-mono text-xs text-[#5F5768] pt-0.5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-body text-sm flex-1 text-[#D9D3E0]">
                    {sc.caption}
                  </span>
                  <span className="font-mono text-xs text-[#5F5768] shrink-0">
                    {sc.duration}s
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {status === "idle" && (
        <section className="max-w-5xl mx-auto px-6 mt-16 pb-16">
          <div className="font-mono text-xs uppercase tracking-widest text-[#5F5768] text-center">
            Ek topic likh kar shuru karein ↑
          </div>
        </section>
      )}

      <div className="h-2 sprocket border-t border-[#2A2433]" />
    </div>
  );
}
