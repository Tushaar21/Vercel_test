"use client";
import { useState, type MouseEvent } from "react";

const FALLBACK = "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg";

const projects = [
    {
        title: "Project 01",
        description: "Description for project 01",
        images: [
            "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_1_Images/somecity%28nonoiseer%29.png",
            "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_1_Images/somecity-abandont.png",
            "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_1_Images/somecity.png"
        ],
    },
    {
        title: "Project 02",
        description: "Description for project 02",
        images: ["https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_2_Images/Circles.png",
            "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_2_Images/spacestreaks_WRGB_4k.png",
            "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_2_Images/spacestreaks_W_4k.png"
        ],
    },
    {
        title: "Project 03",
        description: "Description for project 03",
        images: ["https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_3_Images/area04.png",
        "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_3_Images/robot%20mod5.png",
        "https://irigksjrenqtrhjj.public.blob.vercel-storage.com/Project_3_Images/Train_stage%201.0.png",
        ],
    },
    { title: "Project 04", description: "Description for project 04", images: [FALLBACK] },
    { title: "Project 05", description: "Description for project 05", images: [FALLBACK] },
    { title: "Project 06", description: "Description for project 06", images: [FALLBACK] },
];

export default function Projects() {
    const [selected, setSelected] = useState<(typeof projects)[number] | null>(null);
    const [imgIndex, setImgIndex] = useState(0);

    const [zoom, setZoom] = useState<string | null>(null); // null = not zoomed, otherwise the zoom point, e.g. "30% 60%"

    const next = () => { setZoom(null); setImgIndex((i) => (i + 1) % selected!.images.length); };
    const prev = () => { setZoom(null); setImgIndex((i) => (i - 1 + selected!.images.length) % selected!.images.length); };

    // where the cursor is inside the image area, as percentages
    const cursorPos = (e: MouseEvent<HTMLDivElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        return `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    };

    return (
        <div className="relative min-h-screen font-mono text-white pb-10">

            {/* background: fixed to the screen, so it always fills it */}
            <div className="fixed inset-0 z-0 overflow-hidden">
                <video
                    className="w-full h-full object-cover blur-md scale-110 scheme-dark"
                    src="/video/Background.mp4"
                    autoPlay loop muted playsInline
                    ref={(v) => { if (v) { v.defaultPlaybackRate = 0.5; v.playbackRate = 0.5; } }}
                />
                <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* content, in front of the background */}
            <div className="relative z-10">
                <h1 className="text-3xl font-bold flex h-20 items-center text-center px-4">
                    BLENDER PROJECTS
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 p-2 text-2xl font-bold px-4">
                    {projects.map((project) => (
                        <div
                            key={project.title}
                            className="w-full cursor-pointer"
                            onClick={() => { setSelected(project); setImgIndex(0); setZoom(null); }}
                        >
                            <div
                                className="rounded-lg w-full h-96 bg-cover bg-center"
                                style={{ backgroundImage: `url("${project.images[0]}")` }}
                            />
                            <h2 className="text-2xl font-bold mt-2">{project.title}</h2>
                            <p className="text-base">{project.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* popover */}
            {selected && (
                <div
                    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"
                    onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)} // only when the press starts on the backdrop, so resizing never closes it
                >
                    {/* no fixed height: the image decides it. resize-x adds a drag handle (bottom-right) to change the width */}
                    <div
                        className="bg-white text-black font-mono rounded-lg flex flex-col md:flex-row w-[95vw] max-w-[95vw] min-w-80 md:w-[70vw] resize-x overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* image: top on mobile, left on desktop */}
                        <div className="relative w-full md:w-2/3">
                            {/* click to zoom in at the cursor, move to look around, click again to zoom out */}
                            <div
                                className={`overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                                onClick={(e) => setZoom(zoom ? null : cursorPos(e))}
                                onMouseMove={(e) => zoom && setZoom(cursorPos(e))}
                            >
                                <img
                                    src={selected.images[imgIndex]}
                                    alt={selected.title}
                                    className="block w-full h-auto transition-transform duration-200"
                                    style={zoom ? { transform: "scale(2.5)", transformOrigin: zoom } : undefined}
                                />
                            </div>
                            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 text-white text-4xl px-3">‹</button>
                            <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 text-white text-4xl px-3">›</button>

                            {/* one dot per image; the current one is solid white. Click a dot to jump to that image */}
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                                {selected.images.map((src, i) => (
                                    <button
                                        key={src}
                                        onClick={() => { setZoom(null); setImgIndex(i); }}
                                        aria-label={`Image ${i + 1}`}
                                        className={`size-2.5 rounded-full ${i === imgIndex ? "bg-white" : "bg-white/40"}`}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* text: bottom on mobile, right on desktop. On desktop it scrolls inside the image's height instead of stretching the popover */}
                        <div className="relative w-full md:w-1/3">
                            <div className="md:absolute md:inset-0 p-6 overflow-y-auto">
                                <button onClick={() => setSelected(null)} className="absolute top-2 right-4 text-2xl">✕</button>
                                <h2 className="text-2xl font-bold mb-2">{selected.title}</h2>
                                <p>{selected.description}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
