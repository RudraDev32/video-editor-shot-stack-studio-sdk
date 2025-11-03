import React, { useEffect, useRef, useState, useCallback } from "react";
import theme from "./minimal.json";
import { Edit, Canvas, Controls, Timeline } from "@shotstack/shotstack-studio";
import Editor from "./components/Editor";
import EditorLandscape from "./components/EditorLandscape.jsx";



// Fixed header/timeline sizes
const TIMELINE_WIDTH = 600;
const canvasSizes = {
  landscape: { width: 1280, height: 720 },
  portrait: { width: 720, height: 1280 },
};

export default function App() {
  // refs
  const outerRef = useRef(null);
  const viewportRef = useRef(null);
  const editRef = useRef(null);
  const canvasRef = useRef(null);
  const timelineRef = useRef(null);
  const controlsRef = useRef(null);
  const hasInitRef = useRef(false);

  // determine view mode from query param (?view=landscape or ?view=portrait)
  const params = new URLSearchParams(window.location.search);
  const [viewMode] = useState(
    params.get("view") === "landscape" ? "landscape" : "portrait"
  );

  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState({
    canvas: true,
    timeline: true,
    clips: true,
  });
  const [selectedClip, setSelectedClip] = useState(null);

  // compute responsive scale so canvas fits inside remaining viewport AFTER HEADER and TIMELINE.
  const computeScale = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const padding = 24; // spacing around canvas
    const availableW = Math.max(window.innerWidth - padding * 2, 100);
    // <-- subtract header + timeline so we compute the scale to the actual reserved canvas area
    const availableH = Math.max(
      window.innerHeight - padding * 2,
      100
    );

    const target = canvasSizes[viewMode];
    const targetW = target.width;
    const targetH = target.height;

    const s = Math.min(availableW / targetW, availableH / targetH, 1);
    setScale(Number(Math.max(s, 0.15).toFixed(4)));
  }, [viewMode]);

  // 🧹 destroy editor safely
  const destroyEditor = useCallback(() => {
    try {
      // remove event listeners cleanly if edit exists
      if (editRef.current?.events) {
        try {
          editRef.current.events.off("clip:selected", onClipSelected);
          editRef.current.events.off("clip:updated", onClipUpdated);
          editRef.current.events.off("edit:undo", onClipUndo);

        } catch (e) {
          console.warn("Error removing listeners:", e);
        }
      }

      if (controlsRef.current?.dispose) controlsRef.current.dispose();
      if (timelineRef.current?.dispose) timelineRef.current.dispose();
      if (canvasRef.current?.dispose) canvasRef.current.dispose();
      if (editRef.current?.dispose) editRef.current.dispose();
    } catch (e) {
      console.warn("Destroy error:", e);
    } finally {
      controlsRef.current = null;
      timelineRef.current = null;
      canvasRef.current = null;
      editRef.current = null;
      console.log("🧹 Editor destroyed");
    }
  }, []);

  // ⚙️ initShotstack
  const initShotstack = useCallback(async (json = null) => {
    try {
      setLoading({ canvas: true, timeline: true, clips: true }); // show overlays

      const size = canvasSizes[viewMode];
      const edit = new Edit(size, "#000");
      await edit.load();
      console.log("main edit dsfsdfds", edit);
      editRef.current = edit;
      if(json) await editRef.current.loadEdit(json);

      const canvas = new Canvas(size, edit, viewportRef.current);
      await canvas.load();
      canvasRef.current = canvas;

      const timeline = new Timeline(
        edit,
        { width: TIMELINE_WIDTH, height: size.height },
        { theme }
      );
      await timeline.load();
      timeline.setZoom(0.8);
      timeline.zoomOut();
      timelineRef.current = timeline;

      const controls = new Controls(edit);
      await controls.load();
      controlsRef.current = controls;


      // ONLY now attach edit events (timeline/canvas exist)
      if (editRef.current?.events) {
        editRef.current.events.on("clip:selected", onClipSelected);
        editRef.current.events.on("clip:updated", onClipUpdated);
        editRef.current.events.on("edit:undo", onClipUndo);
        editRef.current.events.on("edit:redo", onClipRedo);
        editRef.current.events.on("timeline:updated", handleSelectionCleared);
      }

      // add class for potential detection in computeScale heuristics
      if (controlsRef.current?.container && controlsRef.current.container.classList) {
        controlsRef.current.container.classList.add("shotstack-controls");
      }

      // edit.play();
      // compute scale once UI is painted
      requestAnimationFrame(computeScale);

      console.log(`✅ Shotstack initialized in ${viewMode} mode`);
    } catch (err) {
      console.error("initShotstack error:", err);
    } finally {
      // smooth fade out loader overlays
      setTimeout(() => {
        setLoading({ canvas: false, timeline: false, clips: false });
      }, 500);
    }
  }, [viewMode, computeScale]);

  const onDragStart = (e) => {
    const type = e.target.getAttribute('data-type');
    e.dataTransfer.setData('clip-type', type);
  };

  const undoRedoFn = async (type) => {
    const edit = editRef.current;

    try {
      if (type === 'undo') {
        if (typeof edit.undo !== 'function') return console.warn('undo not available');
        await edit.undo();
        // console.log('[undoRedo] undo executed');
      } else if (type === 'redo') {
        if (typeof edit.redo !== 'function') return console.warn('redo not available');
        await edit.redo();
        // console.log('[undoRedo] redo executed');
      } else {
        // console.warn('[undoRedo] unknown type', type);
        return;
      }
    } catch (err) {
      // console.error('[undoRedo] error:', err);
    }


    // ensure canvas scale/paint updates

  };

  const handleSelectionCleared = () => {
    console.log("Selection cleared!");
    setSelectedClip(null);
    // 👉 Add your logic here:
    // e.g. setSelectedClip(null);
    // or hide your properties panel
  };

  const generateClipData = (type) => {

    var obj = {};
    console.log(editRef.current, timelineRef.current);
    if (type == 'text') {
      obj.start = editRef.current.playbackTime / 1000;
      obj.length = 5;
      obj.transition = {
        in: "slideUp",
        out: "slideDown"
      };
      obj.fit = "none";
      obj.scale = 1;
      obj.offset = {
        x: 0,
        y: 0
      };
      obj.position = "center";
      obj.effect = "zoomInFast";
      obj.asset = {
        type: 'text',
        text: 'Sample Text',
        font: {
          family: "Open Sans",
          color: "#ffffff",
          size: 40
        },
        alignment: {
          horizontal: "center"
        },
        width: 300,
        height: 100
      };
    } else if (type == 'video') {
      obj.start = 0;
      obj.length = 20;
      obj.transition = {};
      obj.fit = "contain",
        obj.scale = 1;
      obj.offset = {
        x: 0,
        y: 0
      };
      obj.position = "center";
      obj.effect = "zoomIn";
      obj.asset = {
        type: 'video',
        src: "https://templates.shotstack.io/hello-world-title-video/aa5d068a-c2c2-4cff-800a-15cacf9a8809/earth.mp4",
        transcode: false,
        trim: 2,
        volume: 0.5,
        volumeEffect: 'fadeIn',
        speed: 1,
        crop: {},
        chromaKey: {}
      }
    } else if (type == 'audio') {
      obj.start = 0;
      obj.length = 20;
      obj.offset = {
        x: 0,
        y: 0
      };
      obj.asset = {
        type: 'audio',
        src: "https://templates.shotstack.io/hello-world-title-video/47474436-7f03-48fd-990d-f00b04b339b3/source.mp3",
        volume: 0.5,
        effect: "fadeOut",
        speed: 1
      }
    }

    return obj;
  };

  const onDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('clip-type');

    var clipData = generateClipData(type);
    handleClips(clipData);

    e.dataTransfer.clearData('clip-type');
  }

  const handleClips = async (data = {}) => {
    setLoading(prev => ({ ...prev, timeline: true })); // show timeline loader

    await editRef.current.addClip(editRef.current.tracks.length, data);

    if (timelineRef.current?.dispose) timelineRef.current.dispose();

    await renderTimeline();

    setLoading(prev => ({ ...prev, timeline: false })); // hide loader
  };

  const renderEdit = async () => {
    console.log(canvasSizes[viewMode]);
    const edit = new Edit(canvasSizes[viewMode], "#000");
    await edit.load();
    editRef.current = edit;
  };

  const renderTimeline = async () => {
    const size = { width: TIMELINE_WIDTH, height: editRef.current.size.height };
    console.log('asdasd', editRef.current);
    const newTimeline = new Timeline(editRef.current, size, { theme });

    await newTimeline.load(); // Initialize timeline fully
    newTimeline.setZoom(0.8);
    newTimeline.zoomOut();

    timelineRef.current = newTimeline;
  };

  const renderCanvas = async () => {
      const canvas = new Canvas(editRef.current.size, editRef.current, viewportRef.current);
      await canvas.load();
      canvasRef.current = canvas;
  }

  // --- Clip Selected Event ---
  const onClipSelected = (data) => {
    setSelectedClip({
      clip: data.clip,
      trackIndex: data.trackIndex,
      clipIndex: data.clipIndex
    });
    // console.log("🎯 Clip selected:", data.clip);
    // console.log("Track index:", data.trackIndex);
    // console.log("Clip index:", data.clipIndex);
  };

  // --- Clip Updated Event ---
  const onClipUpdated = (data) => {
    console.log("♻️ Clip updated:");
    console.log("Previous state:", data.previous);
    console.log("Current state:", data.current);
  };

  // --- Clip Selected Event ---
  const onClipUndo = async (data) => {
    setLoading(prev => ({ ...prev, timeline: true }));
    console.log("🎯 Clip undo:", data);

    if (timelineRef.current?.dispose) timelineRef.current.dispose();
    await renderTimeline();

    setLoading(prev => ({ ...prev, timeline: false }));
  };

  // --- Clip Updated Event ---
  const onClipRedo = (data) => {
    console.log("🎯 Clip redo:", data);
  };

  // 🎬 Auto-init once (Strict Mode safe)
  useEffect(() => {
    if (!hasInitRef.current) {
      hasInitRef.current = true;
      initShotstack();
    }
  }, [initShotstack]);

  // 🔁 Recalculate scale on window resize (NOT when timeline height changes)
  useEffect(() => {
    computeScale();
    window.addEventListener("resize", computeScale);
    const ro = new ResizeObserver(() => computeScale());
    if (outerRef.current) ro.observe(outerRef.current);
    return () => {
      window.removeEventListener("resize", computeScale);
      ro.disconnect();
    };
  }, [computeScale]);


  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      {/* Header for status/debug */}
      <header
        className="flex items-center justify-between p-3 border-b border-gray-800"
      >
        <div className="font-medium text-sm text-gray-400">
          Mode: <span className="text-blue-400">{viewMode}</span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={initShotstack}
            className="px-3 py-1 rounded-md text-sm bg-green-600 hover:bg-green-700"
          >
            Reinit
          </button>
          <button
            onClick={destroyEditor}
            className="px-3 py-1 rounded-md text-sm bg-red-600 hover:bg-red-700"
          >
            Destroy
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-auto relative">

        {/* Canvas outer container: fill viewport minus header */}
        {viewMode === "landscape" ? (
          <EditorLandscape
            outerRef={outerRef}
            viewportRef={viewportRef}
            scale={scale}
            viewMode={viewMode}
            onDrop={onDrop}
            onDragStart={onDragStart}
            undoRedoFn={undoRedoFn}
            loading={loading}
          />
        ) : (
          <Editor
            outerRef={outerRef}
            viewportRef={viewportRef}
            scale={scale}
            viewMode={viewMode}
            onDrop={onDrop}
            onDragStart={onDragStart}
            undoRedoFn={undoRedoFn}
            loading={loading}
            timelineWidth={TIMELINE_WIDTH}
            selectedClip={selectedClip}
            editRef={editRef}
            renderTimelineFn={renderTimeline}
            renderCanvasFn={renderCanvas}
            renderEditFn={renderEdit}
            timelineRef={timelineRef}
            canvasRef={canvasRef}
            destroyEditor={destroyEditor}
            initShotstack={initShotstack}
          />
        )}


      </main>

    </div>
  );
}
