import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef, useCallback } from 'react';
import './SVGCanvas.css';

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

const SVGCanvas = forwardRef(({
    svgContent,
    nodes,
    selectedRoomType,
    selectedNodeId,
    onAddNode,
    onSelectNode,
    onUpdateNode,
    nodesGroupRef,
    nodeRadius
}, ref) => {
    const svgRef = useRef(null);
    const contentGroupRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragNode, setDragNode] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    useImperativeHandle(ref, () => svgRef.current);

    useEffect(() => {
        if (!svgContent || !svgRef.current) return;

        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgContent, 'image/svg+xml');
        const loadedSVG = svgDoc.documentElement;

        if (loadedSVG.querySelector('parsererror')) {
            alert('Error loading SVG file. Please make sure it is a valid SVG.');
            return;
        }

        // Clear existing content
        svgRef.current.innerHTML = '';

        // Copy attributes (skip className as it's read-only on SVG elements)
        Array.from(loadedSVG.attributes).forEach(attr => {
            if (attr.name !== 'xmlns' && attr.name !== 'xmlns:xlink' && attr.name !== 'className' && attr.name !== 'class') {
                svgRef.current.setAttribute(attr.name, attr.value);
            }
        });
        
        // Handle class separately if it exists
        if (loadedSVG.getAttribute('class')) {
            svgRef.current.setAttribute('class', loadedSVG.getAttribute('class'));
        }

        // Ensure viewBox
        if (!svgRef.current.getAttribute('viewBox')) {
            const width = svgRef.current.getAttribute('width') || '800';
            const height = svgRef.current.getAttribute('height') || '600';
            svgRef.current.setAttribute('viewBox', `0 0 ${width} ${height}`);
        }

        // Create content group
        const contentGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        contentGroup.id = 'svg-content';
        contentGroupRef.current = contentGroup;

        // Copy children
        Array.from(loadedSVG.children).forEach(child => {
            contentGroup.appendChild(child.cloneNode(true));
        });

        // Create nodes group
        const nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        nodesGroup.id = 'nodes-layer';
        if (nodesGroupRef) {
            nodesGroupRef.current = nodesGroup;
        }

        svgRef.current.appendChild(contentGroup);
        svgRef.current.appendChild(nodesGroup);

        svgRef.current.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }, [svgContent, nodesGroupRef]);

    const getSVGPoint = useCallback((clientX, clientY) => {
        if (!svgRef.current) return null;
        const rect = svgRef.current.getBoundingClientRect();
        const svgPoint = svgRef.current.createSVGPoint();
        svgPoint.x = clientX - rect.left;
        svgPoint.y = clientY - rect.top;
        const ctm = svgRef.current.getScreenCTM();
        if (ctm) {
            return svgPoint.matrixTransform(ctm.inverse());
        }
        return svgPoint;
    }, []);

    const handleSVGClick = useCallback((e) => {
        if (isDragging) return;

        const target = e.target;
        
        // Check if clicking on a node group (works for both HTML and SVG)
        if (target.closest && target.closest('.node-group')) return;
        
        // For SVG elements, use getAttribute instead of classList
        const targetClass = target.getAttribute ? target.getAttribute('class') : '';
        if (targetClass && (
            targetClass.includes('node-group') ||
            targetClass.includes('node-circle') ||
            targetClass.includes('node-label') ||
            targetClass.includes('node-tag') ||
            targetClass.includes('node-tag-bg')
        )) return;

        const point = getSVGPoint(e.clientX, e.clientY);
        if (point) {
            onAddNode(point.x, point.y, selectedRoomType);
        }
    }, [isDragging, getSVGPoint, onAddNode, selectedRoomType]);

    const handleNodeMouseDown = useCallback((e, node) => {
        const targetClass = e.target.getAttribute('class') || '';
        if (targetClass.includes('node-tag') || targetClass.includes('node-tag-bg')) {
            return;
        }

        e.stopPropagation();
        e.preventDefault();

        const point = getSVGPoint(e.clientX, e.clientY);
        if (point) {
            setIsDragging(true);
            setDragNode(node);
            setDragOffset({
                x: point.x - node.x,
                y: point.y - node.y
            });
            onSelectNode(node.id);
        }
    }, [getSVGPoint, onSelectNode]);

    useEffect(() => {
        if (!isDragging || !dragNode) return;

        const handleMouseMove = (e) => {
            const point = getSVGPoint(e.clientX, e.clientY);
            if (point) {
                onUpdateNode(dragNode.id, {
                    x: point.x - dragOffset.x,
                    y: point.y - dragOffset.y
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setDragNode(null);
            setDragOffset({ x: 0, y: 0 });
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, dragNode, dragOffset, onUpdateNode]);

    useEffect(() => {
        if (!svgRef.current) return;
        
        // Try to get nodes group from ref or find it in the DOM
        let nodesGroup = nodesGroupRef?.current;
        if (!nodesGroup) {
            nodesGroup = svgRef.current.querySelector('#nodes-layer');
        }
        
        if (!nodesGroup) return;

        nodesGroup.innerHTML = '';

        nodes.forEach(node => {
            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('class', `node-group ${selectedNodeId === node.id ? 'selected' : ''} ${isDragging && dragNode?.id === node.id ? 'dragging' : ''}`);
            group.setAttribute('data-node-id', node.id);

            // Circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('class', 'node-circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', nodeRadius.toString());
            circle.setAttribute('fill', '#6366f1');
            circle.setAttribute('stroke', '#ffffff');
            circle.setAttribute('stroke-width', '3');

            // Label
            const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            label.setAttribute('class', 'node-label');
            label.setAttribute('x', node.x);
            label.setAttribute('y', node.y);
            label.setAttribute('dy', '0.35em');
            label.setAttribute('fill', '#ffffff');
            label.setAttribute('font-size', '14px');
            label.setAttribute('font-weight', 'bold');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('dominant-baseline', 'central');
            label.textContent = getRoomTypeAbbreviation(node.roomType);

            // Tag background (positioned above circle based on radius)
            const tagText = node.roomType;
            const textLength = Math.max(tagText.length * 7, 50);
            const tagOffset = nodeRadius + 20; // Distance above circle
            const tagBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            tagBg.setAttribute('class', 'node-tag-bg');
            tagBg.setAttribute('x', node.x - textLength / 2 - 6);
            tagBg.setAttribute('y', node.y - tagOffset);
            tagBg.setAttribute('width', textLength + 12);
            tagBg.setAttribute('height', '18');
            tagBg.setAttribute('rx', '4');
            tagBg.setAttribute('ry', '4');
            tagBg.setAttribute('fill', '#ffffff');
            tagBg.setAttribute('stroke', '#e2e8f0');
            tagBg.setAttribute('stroke-width', '1');
            tagBg.setAttribute('opacity', '0.95');

            // Tag (positioned above circle based on radius)
            const tag = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            tag.setAttribute('class', 'node-tag');
            tag.setAttribute('x', node.x);
            tag.setAttribute('y', node.y - (tagOffset - 9)); // Center in background
            tag.setAttribute('dy', '0.35em');
            tag.setAttribute('fill', '#1e293b');
            tag.setAttribute('font-size', '11px');
            tag.setAttribute('font-weight', '600');
            tag.setAttribute('text-anchor', 'middle');
            tag.setAttribute('dominant-baseline', 'central');
            tag.textContent = node.roomType;

            group.appendChild(circle);
            group.appendChild(label);
            group.appendChild(tagBg);
            group.appendChild(tag);

            const handleNodeClick = (e) => {
                e.stopPropagation();
                if (!isDragging) {
                    onSelectNode(node.id);
                }
            };

            group.addEventListener('mousedown', (e) => handleNodeMouseDown(e, node));
            group.addEventListener('click', handleNodeClick);

            nodesGroup.appendChild(group);
        });
    }, [nodes, selectedNodeId, isDragging, dragNode, onSelectNode, handleNodeMouseDown, nodeRadius]);

    if (!svgContent) {
        return (
            <main className="main-content">
                <div className="canvas-container">
                    <div className="empty-canvas">
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="9" y1="3" x2="9" y2="21"></line>
                        </svg>
                        <h2>Upload an SVG to get started</h2>
                        <p>Click or drag an SVG file to the sidebar to begin adding nodes</p>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="main-content">
            <div className="canvas-container">
                <div className="svg-wrapper">
                    <svg
                        ref={svgRef}
                        id="svgCanvas"
                        xmlns="http://www.w3.org/2000/svg"
                        onClick={handleSVGClick}
                        className="svg-canvas"
                        style={{ cursor: 'crosshair' }}
                    />
                </div>
            </div>
        </main>
    );
});

SVGCanvas.displayName = 'SVGCanvas';

export default SVGCanvas;

