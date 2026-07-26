const PreLoader = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
      <div className="flex flex-col items-center">
        {/* Logo */}
        <div className="select-none text-[50px] font-bold tracking-tight animate-pulse">
  <span className="text-yellow-500">blink</span>
  <span className="text-green-600">it</span>
</div>

        {/* Loader */}
        <div className="mt-8 flex gap-2">
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#0C831F] [animation-delay:-0.3s]"></span>
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#0C831F] [animation-delay:-0.15s]"></span>
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#0C831F]"></span>
        </div>

        <p className="mt-5 text-sm font-medium text-gray-500">
          Delivering happiness...
        </p>
      </div>
    </div>
  );
};

export default PreLoader;