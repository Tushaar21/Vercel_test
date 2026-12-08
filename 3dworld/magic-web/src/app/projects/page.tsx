import {list} from "@vercel/blob";

const FALLBACK = "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg";
const projects = [
    {
        title: "Project 01",
        description: "Description for project 01",
        image: "somecity-abandont.png"
    },
    {
        title: "Project 02",
        description: "Description for project 02",
        image: "somecity.png"
    },
    {
        title: "Project 03",
        description: "Description for project 03",
        image: "somecity(nonoiseer).png"
    },
    {
        title: "Project 04",
        description: "Description for project 04",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
    },
    {
        title: "Project 05",
        description: "Description for project 05",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
    },
    {
        title: "Project 06",
        description: "Description for project 06",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
    }
]


export default async function Projects() {
    const {blobs} = await list({prefix: "Project_1_Images/"});
    console.log(blobs.map((b) => b.pathname));

    const urlFor = (image: string) =>
        blobs.find((blob) => blob.pathname === `Project_1_Images/${image}`)?.url ?? FALLBACK;
    console.log(urlFor("somecity-abandont.png"));
    return (<>
        <h1 className="text-3xl font-bold flex h-20 items-center place-content-center">Blender projects here</h1>
        <div className=" ">
            <div className="relative overflow-hidden">
                {/* background video */}
                <video
                    className="absolute inset-0 w-full h-full object-cover"
                    src="/video/Background.mp4"
                    autoPlay loop muted playsInline
                />
                <div className="absolute inset-0 bg-black/40" />

                <div className="relative grid grid-cols-3 gap-8 font-mono text-white text-2xl font-bold p-4">
                    {projects.map(( project) => (
                        <div key={project.title} className="grid-rows-2 gap-2">
                            <div className="border-2 rounded-xl w-full h-56 flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: `url(${urlFor(project.image)})` }}>
                            </div>
                            <div className="col-span-2">
                                <h2 className="text-2xl font-bold">{project.title}</h2>
                                <p className="text-base">{project.description}</p>
                            </div>
                        </div>
                        )
                    )}
                </div>
            </div>
        </div>
    </>);
}
