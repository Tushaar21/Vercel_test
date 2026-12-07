import { svg } from "motion/react-client";
import TryIt from "../Routing/TryOutArea";
import AnonymizedTitle from "./AnonymizedTitle";
import Image from "next/image";
import { Database, Plug } from "lucide-react";

export default function Content(){
    return <div className="flex flex-col">

        {/* Hero Section */}
        <div className=" md:h-96 flex flex-col md:flex-row px-4 py-4">
            <div className="bg-black flex-1 text-green-300 md:text-8xl font-bold place-content-center"><AnonymizedTitle/></div>
            <div className=" flex-1"> <video src="/animations/output.webm"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full"></video></div>
        </div>

        {/* Ticket Section */}
        <div className="h-96 items-center justify-center flex bg-white scale-75 md:scale-100">
            <div className="bg-amber-300 h-40 w-80 text-black rounded-2xl font-sans text-5xl font-bold flex items-center justify-center drop-shadow-lg z-0">
                <div className="border-2 border-black h-3/4 w-4/5 rounded-lg flex items-center justify-center scale-105 gap-0.5 mr-5">
                    <div className="h-full border-black border-2 mx-1"></div>
                     TICKET
                    <div className="h-full border-black border-2 mx-1"></div>
                </div>
            </div>
            
            <div className="bg-blue-500 w-40 h-20 -mr-95 absolute rounded-b-2xl -rotate-90 items-center justify-center flex text-lg font-sans drop-shadow-lg z-0">012345</div>
            <div className="bg-white size-20 -mr-75 -mt-50 rounded-full absolute z-10"></div>
            <div className="bg-white size-20 -mr-75 -mb-50 rounded-full absolute z-10"></div>
            <div className="h-40 border-l-8 border-dotted -mr-75 border-white absolute z-10"></div>
        </div>


        {/* Features Section */}
        <div>
            <div className="bg-black md:h-96 flex flex-col md:flex-row">
                <div className="flex-1 bg-white px-4 ">
                    <div className="flex pt-2"><h1 className="text-3xl font-bold p-4 text-black rounded-t-md border-t-2 border-r-2 border-l-2 z-0">
                        MagicDA
                        </h1> 
                        <div className="grow z-0 bg-transparent border-2 border-black rounded-t-md rounded-br-md mb-2 ml-2 place-content-end flex flex-row">
                            <div className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-2"></div>
                            <div className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-2"></div>
                            <div className="w-2 h-2 bg-gray-600 rounded-full mt-2 mr-2"></div>
                        </div>
                    </div>
                    
                    <p className="p-4 text-black rounded-tr-md rounded-b-md border-2 -mt-0.5 border-black">
                        Magic Data Anonimizer is a tool that allows you to anonymize your data. 
                        It is a tool that allows you to anonymize your data. 
                        It is a tool that allows you to anonymize your data. 
                    </p>
                    <div className="h-5 border-b-2 border-black"></div>
                    <div className="h-5 w-1/2 border-b-2 border-black"></div>
                    <div className="h-5 w-1/4 border-b-2 border-black"></div>
                </div>

                {/* Try It Section */}
                <div className="flex-1 flex px-4 py-2 pt-2 flex-row border-4 border-white">
                    <div className="flex-1 hover:underline">
                        <h1 className="text-3xl font-bold font-mono text-center flex-1">try it</h1>
                        <div className="place-items-center justify-center flex-1 h-60">
                           <Database className="w-32 h-32 md:w-72 md:h-72 text-white" />
                        </div>
                        </div>
                        <div className="bg-white p-0.5"></div>
                    <div className="flex-1 hover:underline">
                        <h1 className="text-3xl font-bold font-mono text-center">Accesess API</h1>
                        <div className="place-items-center justify-center flex-1 h-60">
                            <Plug className="w-32 h-32 md:w-72 md:h-72 text-white" />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>;
}
