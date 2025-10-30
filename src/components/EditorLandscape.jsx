import Clips from "./EditorUtils/Clips";
import Timeline from "./EditorUtils/Timeline";

const EditorLandscape = ({
  outerRef,
  viewportRef,
  scale,
  viewMode,
  onDrop,
  onDragStart,
  undoRedoFn,
  loading
}) => {
  return (
    <div
      ref={outerRef}
      className={`w-full h-full flex items-start bg-black relative overflow-hidden ${
        viewMode === "landscape" ? "justify-start" : "justify-center"
      }`}
    >
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        ref={viewportRef}
        data-shotstack-studio
        className="relative shadow-2xl"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "top center",
          maxWidth: "100%",
          height: "100%",
          marginTop: 0,
        }}
      >
        {loading?.canvas && <OverlayLoader />}
      </div>

      <div className="flex flex-col relative">
        <div className="relative">
          <Clips onDragStart={onDragStart} undoRedoFn={undoRedoFn} />
          {loading?.clips && <OverlayLoader />}
        </div>
        <div className="relative" data-shotstack-timeline>
          <Timeline scale={scale} loading={loading?.timeline} />
          {loading?.timeline && <OverlayLoader />}
        </div>
      </div>
    </div>
  );
};

export default EditorLandscape;

// Shared loader
const OverlayLoader = () => (
  <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-50 animate-fade">
    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
  </div>
);