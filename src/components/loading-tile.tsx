export function LoadingTile() {
  return (
    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
      <div className="flex justify-center items-center">
        <div className="w-80 h-80 rounded-xl bg-gray-200 flex flex-col justify-center items-center">
          <div>
            <svg
              className="animate-spin text-indigo-500 w-20 h-20 mb-12"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="m1,12C1,5.92,5.92,1,12,1"
                fill="none"
                stroke="currentColor"
                strokeMiterlimit="10"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-xl">Loading...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
