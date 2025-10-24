import Clips from "./EditorUtils/Clips"
import Timeline from "./EditorUtils/Timeline"

const EditorLandscape = ({outerRef, viewportRef, scale, viewMode, onDrop, onDragStart, undoRedoFn}) => {
    return (
        <div
            ref={outerRef}
            className={"w-full h-full flex items-start bg-black relative overflow-hidden "+ (viewMode == 'landscape' ? "justify-start" : 'justify-center')}        
            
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
                    height: "100%", // ensure scale never exceeds viewport
                    marginTop: 0,
                }}
            />
            <div className="flex flex-col">
                {/* Display Components */}
                <Clips onDragStart={onDragStart} undoRedoFn={undoRedoFn}/>
                {/* Inner viewport (shotstack root) */}
        
                {/* Timeline: overlayed at bottom so canvas keeps full height */}
                <Timeline/>
            </div>
        </div>
    )
}

export default EditorLandscape
