const Clips = ({onDragStart, undoRedoFn}) => {
  return (
  <aside className="border-r border-slate-200 bg-white p-4">
    <h1 className="text-xl font-semibold mb-2 text-black">Palette</h1>
    <div className="flex items-center gap-3 mb-4">
      {/* Undo */}
      <button
        onClick={(e) => undoRedoFn('undo')}
        // disabled={!canUndo}
        className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 12a9 9 0 0118 0h-9m0 0l4-4m-4 4l4 4"
          />
        </svg>
      </button>

      {/* Redo */}
      <button
        onClick={(e) => undoRedoFn('redo')}
        // disabled={!canRedo}
        className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 12a9 9 0 00-18 0h9m0 0l-4 4m4-4l-4-4"
          />
        </svg>
      </button>
    </div>
    <p className="text-sm text-slate-500 mb-4">Drag items from here onto the canvas.</p>

    <div className="flex gap-3">
      <div
        className="bg-sky-50 border border-sky-100 rounded p-3 flex items-center gap-3 cursor-grab"
        draggable
        data-type="text"
        onDragStart={onDragStart}
      >
        <svg className="w-6 h-6 text-sky-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 7h16M4 12h10M4 17h7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>

      <div
        className="bg-emerald-50 border border-emerald-100 rounded p-3 flex items-center gap-3 cursor-grab"
        draggable
        data-type="image"
        onDragStart={onDragStart}
      >
        <svg className="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 14l2.5-3 2 2.5L16 10l4 6H8z"/></svg>
      </div>

      <div
        className="bg-rose-50 border border-rose-100 rounded p-3 flex items-center gap-3 cursor-grab"
        draggable
        data-type="video"
        onDragStart={onDragStart}
      >
        <svg className="w-6 h-6 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
      </div>
      
      <div
        className="bg-rose-50 border border-rose-100 rounded p-3 flex items-center gap-3 cursor-grab"
        draggable
        data-type="audio"
        onDragStart={onDragStart}
      >
        <svg
          className="w-6 h-6 text-blue-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v5z" />
          <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3v5z" />
        </svg>

      </div>
    </div>
    </aside>
  )
}

export default Clips
