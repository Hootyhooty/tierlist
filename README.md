# TierList Website

A modern web application for creating and sharing tier lists with drag-and-drop functionality.

## Features

- **Editable Tier Labels**: Click on tier labels (A, B, C, D) to edit them
- **Drag and Drop**: Drag uploaded images into tier rows to organize them
- **Image Upload**: Upload up to 50 images with a simple click
- **Comments**: Add explanations and comments to your tier list
- **Dark Theme**: Beautiful dark UI with grid background pattern
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. (Optional) Start the backend server:
```bash
npm run server
```

The frontend will be available at `http://localhost:3000`
The backend API will be available at `http://localhost:3001`

## Usage

1. **Upload Images**: Click the "Upload Img" button to select and upload images (max 50)
2. **Edit Tier Labels**: Click on any tier label (A, B, C, D) to edit it
3. **Organize Items**: Drag images from the upload area into the tier rows
4. **Add Comments**: Fill in the "Tierlist Explanation" and "Your comment" sections
5. **Post**: Click the "Post" button to save your tier list

## Project Structure

```
Tierlist/
├── src/
│   ├── Components/
│   │   ├── TierList.jsx      # Main tier list component
│   │   └── TierList.css      # Component styles
│   ├── Backend/
│   │   └── server.js         # Express server with API endpoints
│   ├── App.jsx               # Root component
│   ├── App.css               # App styles
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── public/                   # Static files
├── index.html                # HTML template
├── vite.config.js            # Vite configuration
└── package.json              # Dependencies
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/upload` - Upload images (multipart/form-data)
- `POST /api/tierlist` - Save tier list
- `GET /api/tierlist` - Get tier lists

## Technologies

- React 18
- Vite
- Express.js
- Multer (for file uploads)
- CSS3

## License

ISC

