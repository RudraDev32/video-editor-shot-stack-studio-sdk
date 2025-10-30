const OverlayLoader = () => (
  <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-50 animate-fade">
    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const Timeline = ({ scale, loading = false }) => {
  return (
    <div className="relative w-auto h-full">
      {/* Shotstack timeline container */}
      <div
        data-shotstack-timeline
        className="w-auto border-t border-gray-200 bg-gray-950"
        style={{
          marginTop: 0,
          zIndex: 40,
          background: "rgba(6,7,17,0.95)", // translucency to see canvas behind
          height: "100%",
          overflow: "hidden",
        }}
      />
      {/* Skeleton overlay */}
      {loading && <OverlayLoader />}
    </div>
  );
};

export default Timeline;
