import Clips from "./EditorUtils/Clips";
import Timeline from "./EditorUtils/Timeline";
import { useState } from "react";

const Editor = ({
  outerRef,
  viewportRef,
  scale,
  viewMode,
  onDrop,
  onDragStart,
  undoRedoFn,
  loading,
  timelineWidth,
  selectedClip,
  editRef,
  renderTimelineFn,
  renderCanvasFn,
  renderEditFn,
  timelineRef,
  canvasRef,
  initShotstack,
  destroyEditor
}) => {
  const [form, setForm] = useState({});

  // --- Generic Clip Property Updater ---
  const updateClipProperty = (key, value) => {
    if (!selectedClip) return;

    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // --- Submit Handler ---
  const handleSubmit = async () => {
    if (!selectedClip || !editRef?.current) return;

    const { trackIndex, clipIndex } = selectedClip;
    const editJson = editRef.current.getEdit();
    console.log({editJson});
    // return;
    const clip = editJson.timeline.tracks[trackIndex].clips[clipIndex];
    if (!clip) return;

    // Common properties
    ["start", "length", "scale", "opacity", "rotation"].forEach((key) => {
      if (form[key] !== undefined) clip[key] = form[key];
    });

    // Type-specific updates
    if (clip.asset.type === "text") {
      if (form.text !== undefined) clip.asset.text = form.text;
      if (form.fontFamily) clip.asset.font.family = form.fontFamily;
      if (form.fontSize) clip.asset.font.size = Number(form.fontSize);
      if (form.fontColor) clip.asset.font.color = form.fontColor;
      if (form.alignment) clip.asset.alignment.horizontal = form.alignment;
    } else if (clip.asset.type === "image") {
      if (form.fit) clip.fit = form.fit;
      if (form.opacity !== undefined) clip.opacity = form.opacity;
    } else if (clip.asset.type === "video") {
      if (form.trim !== undefined) clip.asset.trim = Number(form.trim);
      if (form.speed !== undefined) clip.asset.speed = Number(form.speed);
      if (form.volume !== undefined) clip.asset.volume = Number(form.volume);
    } else if (clip.asset.type === "audio") {
      if (form.volume !== undefined) clip.asset.volume = Number(form.volume);
      if (form.effect) clip.asset.effect = form.effect;
      if (form.speed !== undefined) clip.asset.speed = Number(form.speed);
    }
    destroyEditor();
    initShotstack(editJson);
    return;
    await editRef.current.loadEdit(editJson);
    console.log("Clip updated and edit reloaded!", clip);

    // 🔥 Dispose old visuals
    // if (timelineRef?.current?.dispose) timelineRef.current.dispose();
    // if (canvasRef?.current?.dispose) canvasRef.current.dispose();
    // if (editRef?.current?.dispose) editRef.current.dispose();

    // 🔁 Re-render both timeline and canvas (freshly linked to the new edit)
    console.log("Edit_REF_BEFORE",editRef.current);
    // await renderEditFn();
    // await renderTimelineFn();

    // await renderCanvasFn();
    console.log("Edit_REF_AFTER",editRef.current);
  };

  return (
    <div
      ref={outerRef}
      className={`w-full h-full flex items-start bg-black relative overflow-hidden ${viewMode === "landscape" ? "justify-start" : "justify-center"
        }`}
    >
      {/* Clips */}
      <div className="relative w-full">
        <Clips onDragStart={onDragStart} undoRedoFn={undoRedoFn} />
        {loading?.clips && <OverlayLoader />}
      </div>

      {/* Canvas */}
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
          height: "auto",
          marginTop: 0,
        }}
      >
        {loading?.canvas && <OverlayLoader />}
      </div>

      {/* Timeline */}
      <div className="relative w-full" style={{ minWidth: timelineWidth, height: "100%" }}>
        <Timeline scale={scale} loading={loading?.timeline} />
      </div>

      {/* 🎛️ Edit Panel */}
      {selectedClip && (
        <div className="absolute right-4 top-4 bg-gray-900/95 text-white p-4 rounded-xl w-72 z-50 border border-gray-700 overflow-y-auto max-h-[90vh]">
          <h2 className="text-sm font-semibold mb-3">
            ✏️ Edit {selectedClip.clip.asset.type.toUpperCase()} Clip
          </h2>

          {/* 🧱 COMMON OPTIONS */}
          <div className="space-y-2">
            <label className="block text-xs">Start (s)</label>
            <input
              type="number"
              defaultValue={selectedClip.clip.start}
              onChange={(e) => updateClipProperty("start", Number(e.target.value))}
              className="w-full bg-gray-800 rounded p-1 text-xs"
            />

            <label className="block text-xs">Length (s)</label>
            <input
              type="number"
              defaultValue={selectedClip.clip.length}
              onChange={(e) => updateClipProperty("length", Number(e.target.value))}
              className="w-full bg-gray-800 rounded p-1 text-xs"
            />

            <label className="block text-xs">Scale</label>
            <input
              type="range"
              min="0.1"
              max="2"
              step="0.1"
              defaultValue={selectedClip.clip.scale || 1}
              onChange={(e) => updateClipProperty("scale", Number(e.target.value))}
              className="w-full"
            />

            <label className="block text-xs">Opacity</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              defaultValue={selectedClip.clip.opacity ?? 1}
              onChange={(e) => updateClipProperty("opacity", Number(e.target.value))}
              className="w-full"
            />
          </div>

          {/* ✍️ TEXT OPTIONS */}
          {selectedClip.clip.asset.type === "text" && (
            <>
              <hr className="my-3 border-gray-700" />
              <h3 className="text-xs font-semibold mb-2 text-blue-400">Text Options</h3>

              <label className="block text-xs">Content</label>
              <input
                type="text"
                defaultValue={selectedClip.clip.asset.text}
                onChange={(e) => updateClipProperty("text", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              />

              <label className="block text-xs mt-2">Font Family</label>
              <select
                defaultValue={selectedClip.clip.asset.font.family}
                onChange={(e) => updateClipProperty("fontFamily", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              >
                <option>Open Sans</option>
                <option>Roboto</option>
                <option>Lato</option>
                <option>Montserrat</option>
              </select>

              <label className="block text-xs mt-2">Font Size</label>
              <input
                type="number"
                defaultValue={selectedClip.clip.asset.font.size || 40}
                onChange={(e) => updateClipProperty("fontSize", Number(e.target.value))}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              />

              <label className="block text-xs mt-2">Color</label>
              <input
                type="color"
                defaultValue={selectedClip.clip.asset.font.color}
                onChange={(e) => updateClipProperty("fontColor", e.target.value)}
                className="w-full h-8 rounded"
              />

              <label className="block text-xs mt-2">Alignment</label>
              <select
                defaultValue={selectedClip.clip.asset.alignment?.horizontal || "center"}
                onChange={(e) => updateClipProperty("alignment", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </>
          )}

          {/* 🖼️ IMAGE OPTIONS */}
          {selectedClip.clip.asset.type === "image" && (
            <>
              <hr className="my-3 border-gray-700" />
              <h3 className="text-xs font-semibold mb-2 text-yellow-400">Image Options</h3>

              <label className="block text-xs">Fit</label>
              <select
                defaultValue={selectedClip.clip.fit || "contain"}
                onChange={(e) => updateClipProperty("fit", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              >
                <option>contain</option>
                <option>cover</option>
                <option>none</option>
              </select>

              <label className="block text-xs mt-2">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                defaultValue={selectedClip.clip.opacity ?? 1}
                onChange={(e) => updateClipProperty("opacity", Number(e.target.value))}
                className="w-full"
              />
            </>
          )}

          {/* 🎬 VIDEO OPTIONS */}
          {selectedClip.clip.asset.type === "video" && (
            <>
              <hr className="my-3 border-gray-700" />
              <h3 className="text-xs font-semibold mb-2 text-green-400">Video Options</h3>

              <label className="block text-xs">Trim Start (s)</label>
              <input
                type="number"
                defaultValue={selectedClip.clip.asset.trim || 0}
                onChange={(e) => updateClipProperty("trim", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              />

              <label className="block text-xs mt-2">Speed</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                defaultValue={selectedClip.clip.asset.speed || 1}
                onChange={(e) => updateClipProperty("speed", e.target.value)}
                className="w-full"
              />

              <label className="block text-xs mt-2">Volume</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                defaultValue={selectedClip.clip.asset.volume ?? 0.5}
                onChange={(e) => updateClipProperty("volume", e.target.value)}
                className="w-full"
              />
            </>
          )}

          {/* 🎧 AUDIO OPTIONS */}
          {selectedClip.clip.asset.type === "audio" && (
            <>
              <hr className="my-3 border-gray-700" />
              <h3 className="text-xs font-semibold mb-2 text-pink-400">Audio Options</h3>

              <label className="block text-xs">Volume</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                defaultValue={selectedClip.clip.asset.volume ?? 0.5}
                onChange={(e) => updateClipProperty("volume", e.target.value)}
                className="w-full"
              />

              <label className="block text-xs mt-2">Effect</label>
              <select
                defaultValue={selectedClip.clip.asset.effect || "none"}
                onChange={(e) => updateClipProperty("effect", e.target.value)}
                className="w-full bg-gray-800 rounded p-1 text-xs"
              >
                <option>none</option>
                <option>fadeIn</option>
                <option>fadeOut</option>
              </select>

              <label className="block text-xs mt-2">Speed</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                defaultValue={selectedClip.clip.asset.speed || 1}
                onChange={(e) => updateClipProperty("speed", e.target.value)}
                className="w-full"
              />
            </>
          )}

          {/* ✅ SUBMIT BUTTON */}
          <button
            onClick={handleSubmit}
            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-sm font-semibold"
          >
            💾 Apply Changes
          </button>
        </div>
      )}
    </div>
  );
};

export default Editor;

// 🌀 Loader
const OverlayLoader = () => (
  <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-50 animate-fade">
    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
  </div>
);
