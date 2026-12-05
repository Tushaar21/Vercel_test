import { Facebook, Instagram, Link, Linkedin, Twitter, X } from "lucide-react";

export default function FooterPage(){
    return <div className="h-[200px] bg-blue-500 flex">
        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-200 to-50% px-4">
            <h1 className="text-3xl text-black pt-4">MDA</h1>
            <p className="text-black pt-4">MDA is a tool that allows you to anonymize your data</p>
        </div>

        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-300 to-50% text-black"></div>

        <div className="flex-1 bg-linear-to-b from-white from-5% to-amber-400 to-50% px-4">
            <h1 className="text-3xl text-black pt-4">Socials:</h1>
            <div className=" flex flex-row pt-4">
                <div className="text-black pt-2"><Facebook/></div>
                <div className="text-black pt-2 px-2"><Instagram/></div>
                <div className="text-black pt-2"><Twitter/></div>
                <div className="text-black pt-2 px-2"><Linkedin/></div>
                <div className="text-black pt-2"><X/></div>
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