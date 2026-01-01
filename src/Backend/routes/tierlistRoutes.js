const express = require('express')
const router = express.Router()

// Get all tier lists
router.get('/', async (req, res) => {
  try {
    // TODO: Fetch from database
    res.json({
      success: true,
      data: [],
      message: 'Tier lists retrieved successfully'
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get a specific tier list
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    // TODO: Fetch from database
    res.json({
      success: true,
      data: null,
      message: 'Tier list retrieved successfully'
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create a new tier list
router.post('/', async (req, res) => {
  try {
    const { tiers, ownerComment, userComment } = req.body

    if (!tiers || !Array.isArray(tiers)) {
      return res.status(400).json({ error: 'Invalid tier list data' })
    }

    // TODO: Save to database
    const tierListData = {
      id: Date.now(),
      tiers,
      ownerComment: ownerComment || '',
      userComment: userComment || '',
      createdAt: new Date().toISOString()
    }

    console.log('Tier list saved:', tierListData)

    res.json({
      success: true,
      data: tierListData,
      message: 'Tier list posted successfully'
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update a tier list
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { tiers, ownerComment, userComment } = req.body

    // TODO: Update in database
    res.json({
      success: true,
      message: 'Tier list updated successfully'
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete a tier list
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    // TODO: Delete from database
    res.json({
      success: true,
      message: 'Tier list deleted successfully'
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

