import {Linkedin} from "lucide-react";
import {SiFacebook, SiInstagram, SiX} from "@icons-pack/react-simple-icons";

export default function FooterPage(){
    return <div className="md:h-50 bg-blue-500 flex flex-col md:flex-row">
        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-200 to-50% px-4">
            <h1 className="text-3xl text-black pt-4">MDA</h1>
            <p className="text-black pt-4">MDA is a tool that allows you to anonymize your data</p>
        </div>

        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-300 to-50% text-black"></div>

        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-400 to-50% px-4">
            <h1 className="text-3xl text-black pt-4">Socials:</h1>
            <div className=" flex flex-row pt-4">
                <div className="text-black pt-2"><SiFacebook/></div>
                <div className="text-black pt-2 px-2"><SiInstagram/></div>
                <div className="text-black pt-2"><SiX/></div>
                <div className="text-black pt-2 px-2"><Linkedin/></div>
            </div>
            
        </div>
        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-500 to-50% text-black px-4">
            <h1 className="text-3xl text-black pt-4">Company</h1>
            <p>About Us</p>
            <p>Contact</p>
            <p>Careers</p>
        </div>
    </div>;
}
