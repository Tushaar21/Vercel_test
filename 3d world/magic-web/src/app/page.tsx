import Image from "next/image";
import NavigationBar from "./Components/Navigation/Navbar";
import FooterPage from "./Components/Footers/FooterPage";
import Content from "./Components/Content/Content";

export default function Home() {
  return (
    <div className="flex flex-col place-content-center bg-black">
      <div className="flex-none sticky top-0 z-50"><NavigationBar/></div>
      <div className="grow h-full"><Content/></div>
      <div className="flex-none"><FooterPage/></div>
    </div>
  );
}
