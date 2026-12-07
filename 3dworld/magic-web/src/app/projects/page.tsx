

const projects = [
    {
        title: "Project 01",
        description: "Description for project 01",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
    },
    {
        title: "Project 02",
        description: "Description for project 02",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
    },
    {
        title: "Project 03",
        description: "Description for project 03",
        image: "https://softsmart.co.za/wp-content/uploads/2018/06/image-not-found-1038x576.jpg"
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


export default function Projects() {
    return (<>
        <h1 className="text-3xl font-bold flex h-20 items-center place-content-center">Blender projects here</h1>
        <div className=" bg-blue-50">
            <div className="grid grid-cols-3 gap-4 bg-amber-300 font-mono text-black text-2xl font-bold p-4">
                {projects.map(( project) => (
                    <div key={project.title} className="grid-rows-2 gap-2">
                        <div className="border-2 rounded-xl w-full h-56 flex items-center justify-center bg-cover bg-center" style={{ backgroundImage:`url(${project.image})`}}>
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
    </>);
}
