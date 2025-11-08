import React, { useState, useRef } from 'react';
import './Sidebar.css';

const ROOM_TYPES = [
    { type: 'Room', icon: '🏠' },
    { type: 'Bathroom', icon: '🚿' },
    { type: 'Kitchen', icon: '🍳' },
    { type: 'Laundry', icon: '🧺' },
    { type: 'Misc', icon: '📦' },
    { type: 'Ballroom', icon: '🎭' },
    { type: 'Hall', icon: '🚪' },
    { type: 'Lobby', icon: '🏛️' },
];

const getRoomTypeAbbreviation = (roomType) => {
    const abbreviations = {
        'Room': 'R',
        'Bathroom': 'B',
        'Kitchen': 'K',
        'Laundry': 'L',
        'Misc': 'M',
        'Ballroom': 'BR',
        'Hall': 'H',
        'Lobby': 'LB'
    };
    return abbreviations[roomType] || roomType.substring(0, 2).toUpperCase();
};

function Sidebar({
    onSVGLoad,
    selectedRoomType,
    onRoomTypeChange,
    nodes,
    selectedNodeId,
    onNodeSelect,
    onNodeDelete,
    onClearAll,
    onExport,
    customRoomTypes,
    onAddCustomRoomType,
    nodeRadius,
    onNodeRadiusChange
}) {
    const [customRoomInput, setCustomRoomInput] = useState('');
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'image/svg+xml') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const svgContent = e.target.result;
                onSVGLoad(svgContent);
            };
            reader.readAsText(file);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'image/svg+xml') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const svgContent = e.target.result;
                onSVGLoad(svgContent);
            };
            reader.readAsText(files[0]);
        }
    };

    const handleAddCustomRoom = () => {
        if (customRoomInput.trim()) {
            onAddCustomRoomType(customRoomInput.trim());
            setCustomRoomInput('');
        }
    };

    const allRoomTypes = [...ROOM_TYPES, ...customRoomTypes.map(type => ({ type, icon: '📋' }))];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1>Floor Plan Editor</h1>
            </div>

            <div className="section">
                <h2>Upload SVG</h2>
                <div
                    className="upload-area"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    <p>Click or drag SVG file here</p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".svg"
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                    />
                </div>
            </div>

            <div className="section">
                <h2>Room Types</h2>
                <div className="room-types">
                    {allRoomTypes.map(({ type, icon }) => (
                        <button
                            key={type}
                            className={`room-type-btn ${selectedRoomType === type ? 'active' : ''}`}
                            onClick={() => onRoomTypeChange(type)}
                        >
                            <span className="room-icon">{icon}</span>
                            <span>{type}</span>
                        </button>
                    ))}
                </div>
                <div className="custom-room-input">
                    <input
                        type="text"
                        value={customRoomInput}
                        onChange={(e) => setCustomRoomInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddCustomRoom()}
                        placeholder="Add custom room type..."
                    />
                    <button onClick={handleAddCustomRoom}>Add</button>
                </div>
            </div>

            <div className="section">
                <h2>Node Settings</h2>
                <div className="node-size-control">
                    <label htmlFor="nodeRadius">
                        Circle Size: <span className="node-radius-value">{nodeRadius}px</span>
                    </label>
                    <input
                        id="nodeRadius"
                        type="range"
                        min="5"
                        max="50"
                        value={nodeRadius}
                        onChange={(e) => onNodeRadiusChange(parseInt(e.target.value))}
                        className="node-radius-slider"
                    />
                    <div className="node-radius-range">
                        <span>5px</span>
                        <span>50px</span>
                    </div>
                </div>
            </div>

            <div className="section">
                <h2>Nodes ({nodes.length})</h2>
                <div className="node-list">
                    {nodes.length === 0 ? (
                        <p className="empty-state">No nodes added yet</p>
                    ) : (
                        nodes.map(node => (
                            <div
                                key={node.id}
                                className={`node-item ${selectedNodeId === node.id ? 'selected' : ''}`}
                                onClick={() => onNodeSelect(node.id)}
                            >
                                <div className="node-item-info">
                                    <span className="node-item-label">
                                        {getRoomTypeAbbreviation(node.roomType)}
                                    </span>
                                    <span className="node-item-type">{node.roomType}</span>
                                </div>
                                <button
                                    className="node-item-delete"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onNodeDelete(node.id);
                                    }}
                                    title="Delete"
                                >
                                    ×
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="section">
                <button className="action-btn secondary" onClick={onClearAll}>
                    Clear All Nodes
                </button>
                <button className="action-btn primary" onClick={onExport}>
                    Export SVG
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;

