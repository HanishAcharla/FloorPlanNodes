# Floor Plan Node Editor

A React-based web application for adding and managing nodes on SVG floor plans.

## Features

- Upload SVG floor plans
- Add nodes with different room types (Room, Bathroom, Kitchen, Laundry, Misc, Ballroom, Hall, Lobby)
- Drag and drop nodes to reposition them
- Custom room type support
- Export SVG with nodes included
- Modern, responsive UI

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Usage

1. Upload an SVG file by clicking or dragging it to the upload area
2. Select a room type from the sidebar
3. Click anywhere on the SVG to add a node
4. Drag nodes to reposition them
5. Click nodes to select them
6. Delete nodes from the sidebar or export the final SVG

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
FloorPlanNodes/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Sidebar.js
│   │   ├── Sidebar.css
│   │   ├── SVGCanvas.js
│   │   └── SVGCanvas.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Technologies Used

- React 18
- CSS3
- SVG Manipulation

