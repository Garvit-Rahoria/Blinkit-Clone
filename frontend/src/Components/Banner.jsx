import React from 'react'

export default function Banner() {
  return (
    <>
      {/* banner */}
      <div className=" max-w-7xl mx-auto px-2 hidden lg:block">
        <img
          src="https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=2700/layout-engine/2026-01/Frame-1437256605-2-2.jpg"
          alt=""
          className=""
        />
      </div>

      {/* 3 banner */}
      <div className="hidden max-w-7xl mx-auto lg:flex justify-start gap-4 px-5 my-3 overflow-y-auto">

        <img
          src="https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=720/layout-engine/2023-07/pharmacy-WEB.jpg"
          className="w-[300px] sm:w-[320px] md:w-[335px] h-auto rounded-lg flex-shrink-0"
          alt=""
        />

        <img
          src="https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=720/layout-engine/2026-01/pet_crystal_WEB-1.png"
          className="w-[300px] sm:w-[320px] md:w-[335px] h-auto rounded-lg flex-shrink-0"
          alt=""
        />

        <img
          src="https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=720/layout-engine/2026-01/baby_crystal_WEB-1.png"
          className="w-[300px] sm:w-[320px] md:w-[335px] h-auto rounded-lg flex-shrink-0"
          alt=""
        />

      </div>
    </>
  )
}
