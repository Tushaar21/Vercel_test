import HomePageButton from "../Routing/HomePageButton";
import SuperPage from "../Routing/ProjectsRout";
import CombatArenaRoute from "../Routing/CombatArenaRoute";

export default function NavigationBar(){
    return <nav className="w-full h-14 gap-4 bg-gray-900 flex items-center justify-center sticky top-0 z-50">
        
        <div className="items-start flex-none pl-4 font-semibold"><h1>MagicDA</h1></div>

        <div className="h-full gap-2 grow flex items-center justify-center">
            <HomePageButton/>
            <SuperPage/>
            <CombatArenaRoute/>
            </div>
      </nav>;

}
