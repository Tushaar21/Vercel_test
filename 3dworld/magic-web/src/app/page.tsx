import Content from "./Components/Content/Content";

export default function Home() {
  return (
    <div className="flex flex-col place-content-center bg-black">
      <div className="grow h-full"><Content/></div>
    </div>
  );
}
