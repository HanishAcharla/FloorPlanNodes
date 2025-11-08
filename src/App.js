import React, { useState, useRef, useCallback } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import SVGCanvas from './components/SVGCanvas';

function App() {
  const [svgContent, setSvgContent] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [selectedRoomType, setSelectedRoomType] = useState('Room');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [customRoomTypes, setCustomRoomTypes] = useState([]);
  const [nodeRadius, setNodeRadius] = useState(15);
  const svgCanvasRef = useRef(null);
  const nodesGroupRef = useRef(null);

  const handleSVGLoad = useCallback((content) => {
    setSvgContent(content);
    setNodes([]);
  }, []);

  const handleAddNode = useCallback((x, y, roomType) => {
    const newNode = {
      id: `node-${Date.now()}-${Math.random()}`,
      x,
      y,
      roomType,
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  const handleDeleteNode = useCallback((nodeId) => {
    setNodes(prev => prev.filter(node => node.id !== nodeId));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeId]);

  const handleClearAll = useCallback(() => {
    if (nodes.length > 0 && window.confirm('Are you sure you want to clear all nodes?')) {
      setNodes([]);
      setSelectedNodeId(null);
    }
  }, [nodes.length]);

  const handleUpdateNode = useCallback((nodeId, updates) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    ));
  }, []);

  const handleAddCustomRoomType = useCallback((type) => {
    if (type && !customRoomTypes.includes(type)) {
      setCustomRoomTypes(prev => [...prev, type]);
    }
  }, [customRoomTypes]);

  return (
    <div className="app-container">
      <Sidebar
        onSVGLoad={handleSVGLoad}
        selectedRoomType={selectedRoomType}
        onRoomTypeChange={setSelectedRoomType}
        nodes={nodes}
        selectedNodeId={selectedNodeId}
        onNodeSelect={setSelectedNodeId}
        onNodeDelete={handleDeleteNode}
        onClearAll={handleClearAll}
        onExport={() => {
          if (svgCanvasRef.current) {
            const svg = svgCanvasRef.current;
            const serializer = new XMLSerializer();
            const svgString = serializer.serializeToString(svg);
            const blob = new Blob([svgString], { type: 'image/svg+xml' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'floor-plan-with-nodes.svg';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        }}
        customRoomTypes={customRoomTypes}
        onAddCustomRoomType={handleAddCustomRoomType}
        nodeRadius={nodeRadius}
        onNodeRadiusChange={setNodeRadius}
      />
      <SVGCanvas
        ref={svgCanvasRef}
        svgContent={svgContent}
        nodes={nodes}
        selectedRoomType={selectedRoomType}
        selectedNodeId={selectedNodeId}
        onAddNode={handleAddNode}
        onSelectNode={setSelectedNodeId}
        onUpdateNode={handleUpdateNode}
        nodesGroupRef={nodesGroupRef}
        nodeRadius={nodeRadius}
      />
    </div>
  );
}

export default App;

