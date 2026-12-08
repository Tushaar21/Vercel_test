"use client";
import { useState } from "react";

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

    const next = () => setImgIndex((i) => (i + 1) % selected!.images.length);
    const prev = () => setImgIndex((i) => (i - 1 + selected!.images.length) % selected!.images.length);

    return (
        <div className="relative min-h-screen font-mono text-white">

            {/* background: fixed to the screen, so it always fills it */}
            <div className="fixed inset-0 z-0 overflow-hidden">
                <video
                    className="w-full h-full object-cover blur-md scale-110"
                    src="/video/Background.mp4"
                    autoPlay loop muted playsInline
                />
                <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* content, in front of the background */}
            <div className="relative z-10">
                <h1 className="text-3xl font-bold flex h-20 items-center justify-center text-center px-4">
                    Blender projects here
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 p-4 text-2xl font-bold">
                    {projects.map((project) => (
                        <div
                            key={project.title}
                            className="w-full cursor-pointer"
                            onClick={() => { setSelected(project); setImgIndex(0); }}
                        >
                            <div
                                className="border-2 rounded-xl w-full h-56 bg-cover bg-center"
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
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="bg-white text-black font-mono rounded-xl flex flex-col md:flex-row w-[95vw] max-w-5xl h-[85vh] md:h-[70vh] overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* image: top on mobile, left on desktop */}
                        <div className="relative w-full md:w-2/3 h-1/2 md:h-full bg-black flex items-center justify-center">
                            <img
                                src={selected.images[imgIndex]}
                                alt={selected.title}
                                className="max-w-full max-h-full object-contain"
                            />
                            <button onClick={prev} className="absolute left-2 text-white text-4xl px-3">‹</button>
                            <button onClick={next} className="absolute right-2 text-white text-4xl px-3">›</button>
                        </div>

                        {/* text: bottom on mobile, right on desktop */}
                        <div className="relative w-full md:w-1/3 h-1/2 md:h-full p-6 overflow-y-auto">
                            <button onClick={() => setSelected(null)} className="absolute top-2 right-4 text-2xl">✕</button>
                            <h2 className="text-2xl font-bold mb-2">{selected.title}</h2>
                            <p>{selected.description}</p>
                            <p className="mt-4 text-sm text-gray-500">
                                {imgIndex + 1} / {selected.images.length}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
