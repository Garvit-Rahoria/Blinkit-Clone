import { FaCaretDown } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";
import { GrCart } from "react-icons/gr";
import { FaRegUserCircle } from "react-icons/fa";



export default function Header() {
  return (

    <header className="w-full sticky top-0 left-0 z-10 shadow bg-white">
      {/* desktop */}
      <div className="max-w-7xl hidden lg:flex justify-between items-center border-b border-gray-200 mx-auto px-6 h-16">

        {/* logo */}
        <div className="text-[37px] font-bold py-2 pr-10 border-r border-gray-300 h-full 
           text-yellow-500 ">blink<span className="text-green-600">it</span></div>

        {/* location */}
        <div className="px-12">
          <span className="font-bold text-lg">Delivery in 8 minutes</span>
          <p className="flex items-center">
            Railway station, Gopalbari...
            <FaCaretDown />
          </p>
        </div>

        {/* input */}
        <div className="bg-gray-200 flex-1 rounded-2xl items-center flex py-2 px-6">
          <IoSearch className="text-md" />
          <input type="text" className="w-full outline-none px-4" />
        </div>

        {/* login */}
        <div className="px-10 space-x-4 flex gap-10">
          <button className="mx-5 font-medium">Login</button>
          <button className="px-3 gap-2 bg-green-600 inline-flex items-center rounded-sm text-white">
            <GrCart className="text-xl" />
            <div className="flex tracking-tighter flex-col font-medium">
              9 items
              <span>5000</span>
            </div>
          </button>
        </div>

      </div>

      {/* mobile */}
      <div className="max-w-7xl lg:hidden flex flex-col gap-y-3 border-b border-gray-200 mx-auto px-6 py-4">

        {/* location */}
        <div className="flex justify-between items-center px-2">
          <div>
            <span className="font-bold text-lg">Delivery in 8 minutes</span>
            <p className="flex items-center">
              Railway station, Gopalbari...
              <FaCaretDown />
            </p>
          </div>
          <span><FaRegUserCircle className="text-2xl" /></span>
        </div>

        {/* input */}
        <div className="bg-gray-200 flex-1 rounded-2xl items-center flex py-2 px-6">
          <IoSearch className="text-md" />
          <input type="text" className="w-full outline-none px-4" />
        </div>



      </div>
    </header>
  );
}