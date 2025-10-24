const Timeline = ({scale}) => {
  return (
    <div
        data-shotstack-timeline
        className="w-auto border-t border-gray-200 bg-gray-950"        
        style={{
            marginTop: 0,
            zIndex: 40,        
            background: "rgba(6,7,17,0.95)",// optional slight translucency so you can still see canvas under it,
            height: '100%',
            overflow: 'hidden'
        }}
    />
  )
}
export default Timeline
