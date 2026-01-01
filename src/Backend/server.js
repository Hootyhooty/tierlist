const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

const app = express()
const PORT = 3001

// Import routes
const tierlistRoutes = require('./routes/tierlistRoutes')
const uploadRoutes = require('./routes/uploadRoutes')

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../public/uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Serve uploaded images
app.use('/uploads', express.static(uploadsDir))

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TierList API is running' })
})

app.use('/api/tierlist', tierlistRoutes)
app.use('/api/upload', uploadRoutes)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})

