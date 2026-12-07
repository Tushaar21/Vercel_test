import HomePageButton from "../Routing/HomePageButton";
import SuperPage from "../Routing/ProjectsRout";
import SignInPopover from "./SignInPopover";

export default function NavigationBar(){
    return <nav className="w-full h-14 gap-4 bg-gray-900 flex items-center justify-center">
        
        <div className="items-start flex-none pl-4 font-semibold"><h1>MagicDA</h1></div>

        <div className="h-full gap-2 grow flex items-center justify-center">
            <HomePageButton/>
            <SuperPage/>
            </div>

        <div className="pr-2 bg-gray-900 h-20 rounded-bl-md place-content-center pt-4 pl-2">
        {/*<button className="h-full text-black px-2 bg-amber-300 p-1 rounded-md ring-white hover:bg-amber-600 hover:text-white ring-2">Signin</button>*/}
        <SignInPopover/>
        </div>
      </nav>;

}
