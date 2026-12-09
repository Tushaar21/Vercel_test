import {Linkedin} from "lucide-react";
import {SiFacebook, SiInstagram, SiX} from "@icons-pack/react-simple-icons";

export default function FooterPage(){
    return <div className="md:h-32 flex flex-col md:flex-row relative z-50 text-white bg-linear-to-b from-white-500/40 from-5% to-blue-500 to-100%">
        <div className="flex-1 px-4">
            <h1 className="text-3xl pt-4">MDA</h1>
            <p className="pt-4">MDA is a tool that allows you to anonymize your data</p>
        </div>

        <div className="flex-1 "></div>

        <div className="flex-1 right-0">
            <h1 className="text-3xl pt-4">Socials:</h1>
            <div className=" flex flex-row pt-4 text-white">
                <div className="pt-2"><SiFacebook/></div>
                <div className="pt-2 px-2"><SiInstagram/></div>
                <div className="pt-2"><SiX/></div>
                <div className="pt-2 px-2"><Linkedin/></div>
            </div>
        </div>
    </div>;
}
