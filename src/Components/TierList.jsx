import React, { useState, useRef, useEffect } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import './TierList.css'

const TierList = () => {
  const [tiers, setTiers] = useState([
    { id: 1, label: 'A', items: [] },
    { id: 2, label: 'B', items: [] },
    { id: 3, label: 'C', items: [] },
    { id: 4, label: 'D', items: [] }
  ])
  
  const [uploadedImages, setUploadedImages] = useState([])
  const [draggedItem, setDraggedItem] = useState(null)
  const [ownerComment, setOwnerComment] = useState('')
  const [userComment, setUserComment] = useState('')
  const [editingTier, setEditingTier] = useState(null)
  const [editingValue, setEditingValue] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [selectedFont, setSelectedFont] = useState('IBM Plex Sans')
  const [selectedFontSize, setSelectedFontSize] = useState('14')
  const fileInputRef = useRef(null)
  const ownerCommentRef = useRef(null)
  const exportRef = useRef(null)
  const isUserInputRef = useRef(false)
  const MAX_IMAGES = 50
  const MAX_IMAGE_SIZE = 200 // Maximum dimension for resized images

  // Resize image function
  const resizeImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          // Calculate new dimensions
          if (width > height) {
            if (width > MAX_IMAGE_SIZE) {
              height = (height * MAX_IMAGE_SIZE) / width
              width = MAX_IMAGE_SIZE
            }
          } else {
            if (height > MAX_IMAGE_SIZE) {
              width = (width * MAX_IMAGE_SIZE) / height
              height = MAX_IMAGE_SIZE
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/png'))
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  // Initialize rich text editor content
  useEffect(() => {
    if (ownerCommentRef.current && !isUserInputRef.current) {
      const currentHtml = ownerCommentRef.current.innerHTML
      if (currentHtml !== ownerComment) {
        ownerCommentRef.current.innerHTML = ownerComment || ''
      }
    }
    isUserInputRef.current = false
  }, [ownerComment])

  // Rich text editor commands
  const execCommand = (command, value = null) => {
    ownerCommentRef.current?.focus()
    document.execCommand(command, false, value)
    // Update state after command
    if (ownerCommentRef.current) {
      setOwnerComment(ownerCommentRef.current.innerHTML)
    }
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    const remainingSlots = MAX_IMAGES - uploadedImages.length
    
    if (remainingSlots <= 0) {
      alert(`Maximum ${MAX_IMAGES} images allowed`)
      return
    }

    const filesToAdd = files.slice(0, remainingSlots)
    
    const processFiles = async () => {
      for (const file of filesToAdd) {
        if (file.type.startsWith('image/')) {
          try {
            const resizedSrc = await resizeImage(file)
            const newImage = {
              id: Date.now() + Math.random(),
              src: resizedSrc,
              name: file.name
            }
            setUploadedImages(prev => [...prev, newImage])
          } catch (error) {
            console.error('Error processing image:', error)
          }
        }
      }
    }
    processFiles()
    
    e.target.value = ''
  }

  const handleDragStart = (e, image) => {
    setDraggedItem(image)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, tierId) => {
    e.preventDefault()
    if (!draggedItem) return

    const tier = tiers.find(t => t.id === tierId)
    if (tier && !tier.items.find(item => item.id === draggedItem.id)) {
      setTiers(prevTiers =>
        prevTiers.map(t =>
          t.id === tierId
            ? { ...t, items: [...t.items, draggedItem] }
            : { ...t, items: t.items.filter(item => item.id !== draggedItem.id) }
        )
      )
      setUploadedImages(prev => prev.filter(img => img.id !== draggedItem.id))
    }
    setDraggedItem(null)
  }

  const handleRemoveFromTier = (tierId, itemId) => {
    const item = tiers.find(t => t.id === tierId)?.items.find(i => i.id === itemId)
    if (item) {
      setTiers(prevTiers =>
        prevTiers.map(t =>
          t.id === tierId
            ? { ...t, items: t.items.filter(i => i.id !== itemId) }
            : t
        )
      )
      setUploadedImages(prev => [...prev, item])
    }
  }

  const handleDeleteImage = (imageId) => {
    setUploadedImages(prev => prev.filter(img => img.id !== imageId))
  }

  const handleTierLabelEdit = (tierId, currentLabel) => {
    setEditingTier(tierId)
    setEditingValue(currentLabel)
  }

  const handleTierLabelSave = (tierId) => {
    if (editingValue.trim()) {
      setTiers(prevTiers =>
        prevTiers.map(t =>
          t.id === tierId ? { ...t, label: editingValue.trim() } : t
        )
      )
    }
    setEditingTier(null)
    setEditingValue('')
  }

  const handlePost = async () => {
    const tierListData = {
      tiers,
      ownerComment,
      userComment,
      timestamp: new Date().toISOString()
    }
    
    console.log('Posting tier list:', tierListData)
    // TODO: Send to backend API
    alert('Tier list posted! (Backend integration pending)')
  }

  const exportToPNG = async () => {
    if (!exportRef.current) return
    
    try {
      setIsExporting(true)
      // Small delay to ensure UI updates
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const canvas = await html2canvas(exportRef.current, {
        backgroundColor: '#0a0a0a',
        scale: 2,
        logging: false
      })
      
      const link = document.createElement('a')
      link.download = `tierlist-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      
      setIsExporting(false)
    } catch (error) {
      console.error('Error exporting to PNG:', error)
      alert('Failed to export to PNG')
      setIsExporting(false)
    }
  }

  const exportToPDF = async () => {
    if (!exportRef.current) return
    
    try {
      setIsExporting(true)
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const canvas = await html2canvas(exportRef.current, {
        backgroundColor: '#0a0a0a',
        scale: 2,
        logging: false
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = 0
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)
      pdf.save(`tierlist-${Date.now()}.pdf`)
      
      setIsExporting(false)
    } catch (error) {
      console.error('Error exporting to PDF:', error)
      alert('Failed to export to PDF')
      setIsExporting(false)
    }
  }

  const exportToMarkdown = () => {
    let markdown = '# Tier List\n\n'
    
    // Add tier list table
    markdown += '## Tiers\n\n'
    tiers.forEach(tier => {
      markdown += `### ${tier.label}\n\n`
      if (tier.items.length > 0) {
        tier.items.forEach((item, index) => {
          markdown += `${index + 1}. ${item.name || 'Image'}\n`
        })
      } else {
        markdown += '*No items*\n'
      }
      markdown += '\n'
    })
    
    // Add explanation
    if (ownerComment.trim()) {
      markdown += '## Explanation\n\n'
      markdown += `${ownerComment}\n\n`
    }
    
    // Download
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const link = document.createElement('a')
    link.download = `tierlist-${Date.now()}.md`
    link.href = URL.createObjectURL(blob)
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const exportToJSON = () => {
    const data = {
      tiers: tiers.map(tier => ({
        label: tier.label,
        items: tier.items.map(item => ({
          id: item.id,
          name: item.name,
          src: item.src
        }))
      })),
      explanation: ownerComment,
      exportedAt: new Date().toISOString()
    }
    
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = `tierlist-${Date.now()}.json`
    link.href = URL.createObjectURL(blob)
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="tierlist-container">
      <div className="tierlist-main">
        <div className="tierlist-section">
          <h2 className="section-title">Tier List</h2>
          <div ref={exportRef} className="exportable-content">
            <table className="tier-table">
            <tbody>
              {tiers.map(tier => (
                <tr key={tier.id} className="tier-row">
                  <td className="tier-label-cell">
                    {editingTier === tier.id ? (
                      <input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={() => handleTierLabelSave(tier.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleTierLabelSave(tier.id)
                          }
                        }}
                        className="tier-label-input"
                        autoFocus
                      />
                    ) : (
                      <span
                        className="tier-label"
                        onClick={() => handleTierLabelEdit(tier.id, tier.label)}
                        title="Click to edit"
                      >
                        {tier.label}
                      </span>
                    )}
                  </td>
                  <td
                    className="tier-items-cell"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, tier.id)}
                  >
                    {tier.items.length === 0 ? (
                      <div className="drop-zone">+</div>
                    ) : (
                      <div className="tier-items">
                        {tier.items.map(item => (
                          <div key={item.id} className="tier-item">
                            <img src={item.src} alt={item.name} />
                            {!isExporting && (
                              <button
                                className="remove-item"
                                onClick={() => handleRemoveFromTier(tier.id, item.id)}
                                title="Remove from tier"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                        <div className="drop-zone-inline">+</div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {ownerComment.trim() && (
            <div className="export-explanation">
              <h3 className="export-explanation-title">Tierlist Explanation</h3>
              <div 
                className="export-explanation-text"
                dangerouslySetInnerHTML={{ __html: ownerComment }}
              />
            </div>
          )}
          </div>
        </div>

        <div className="images-section">
          <h3 className="section-subtitle">Uploaded Images</h3>
          <div className="image-placeholders">
            {uploadedImages.map(image => (
              <div
                key={image.id}
                className="image-placeholder"
                draggable
                onDragStart={(e) => handleDragStart(e, image)}
              >
                <img src={image.src} alt={image.name} />
                {!isExporting && (
                  <button
                    className="delete-image-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteImage(image.id)
                    }}
                    title="Delete image"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {uploadedImages.length === 0 && (
              <p className="no-images-text">No images uploaded yet</p>
            )}
            {uploadedImages.length > 0 && (
              <p className="image-count">
                {uploadedImages.length} / {MAX_IMAGES} images
              </p>
            )}
          </div>
          <button
            className="upload-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadedImages.length >= MAX_IMAGES}
          >
            Upload Img
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      <div className="comments-section">
        <div className="comment-block">
          <h3 className="section-subtitle">Tierlist Explanation</h3>
          <div className="rich-text-toolbar">
            <div className="toolbar-group">
              <button
                className="toolbar-btn"
                onClick={() => execCommand('undo')}
                title="Undo"
              >
                ↶
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('redo')}
                title="Redo"
              >
                ↷
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('cut')}
                title="Cut"
              >
                ✂
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('copy')}
                title="Copy"
              >
                ⊞
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('paste')}
                title="Paste"
              >
                📋
              </button>
            </div>
            <div className="toolbar-divider"></div>
            <div className="toolbar-group">
              <select
                className="toolbar-select"
                value={selectedFont}
                onChange={(e) => {
                  setSelectedFont(e.target.value)
                  execCommand('fontName', e.target.value)
                }}
              >
                <option value="IBM Plex Sans">IBM Plex Sans</option>
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
              </select>
              <select
                className="toolbar-select"
                value={selectedFontSize}
                onChange={(e) => {
                  setSelectedFontSize(e.target.value)
                  execCommand('fontSize', '3')
                  // Apply font size via style
                  const selection = window.getSelection()
                  if (selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0)
                    const span = document.createElement('span')
                    span.style.fontSize = `${e.target.value}px`
                    try {
                      range.surroundContents(span)
                    } catch (e) {
                      // If surroundContents fails, use insertNode
                      span.appendChild(range.extractContents())
                      range.insertNode(span)
                    }
                  }
                }}
              >
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
                <option value="20">20</option>
                <option value="24">24</option>
              </select>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('bold')}
                title="Bold"
              >
                <strong>B</strong>
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('italic')}
                title="Italic"
              >
                <em>I</em>
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('underline')}
                title="Underline"
              >
                <u>U</u>
              </button>
              <input
                type="color"
                className="toolbar-color"
                onChange={(e) => execCommand('foreColor', e.target.value)}
                title="Text Color"
              />
            </div>
            <div className="toolbar-divider"></div>
            <div className="toolbar-group">
              <button
                className="toolbar-btn"
                onClick={() => execCommand('justifyLeft')}
                title="Align Left"
              >
                ☰
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('insertUnorderedList')}
                title="Bullet List"
              >
                •
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('insertOrderedList')}
                title="Numbered List"
              >
                1.
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('indent')}
                title="Increase Indent"
              >
                →
              </button>
              <button
                className="toolbar-btn"
                onClick={() => execCommand('outdent')}
                title="Decrease Indent"
              >
                ←
              </button>
            </div>
            <div className="toolbar-divider"></div>
            <div className="toolbar-group">
              <button
                className="toolbar-btn"
                onClick={() => {
                  const url = prompt('Enter URL:')
                  if (url) execCommand('createLink', url)
                }}
                title="Insert Link"
              >
                📎
              </button>
            </div>
            <div className="toolbar-divider"></div>
            <div className="toolbar-group">
              <button
                className="toolbar-btn"
                onClick={() => {
                  const searchTerm = prompt('Search:')
                  if (searchTerm && ownerCommentRef.current) {
                    const text = ownerCommentRef.current.innerText
                    const index = text.indexOf(searchTerm)
                    if (index !== -1) {
                      const range = document.createRange()
                      const selection = window.getSelection()
                      range.setStart(ownerCommentRef.current.firstChild || ownerCommentRef.current, index)
                      range.setEnd(ownerCommentRef.current.firstChild || ownerCommentRef.current, index + searchTerm.length)
                      selection.removeAllRanges()
                      selection.addRange(range)
                    }
                  }
                }}
                title="Search"
              >
                🔍
              </button>
            </div>
          </div>
          <div
            ref={ownerCommentRef}
            className="rich-text-editor"
            contentEditable
            data-placeholder="Enter your explanation here..."
            onInput={(e) => {
              isUserInputRef.current = true
              const html = e.target.innerHTML
              setOwnerComment(html)
            }}
            suppressContentEditableWarning
          />
          <div className="action-buttons">
            <div className="export-buttons">
              <button className="export-btn" onClick={exportToPNG} title="Export as PNG">
                Save as PNG
              </button>
              <button className="export-btn" onClick={exportToPDF} title="Export as PDF">
                Save as PDF
              </button>
              <button className="export-btn" onClick={exportToMarkdown} title="Export as Markdown">
                Save as Markdown
              </button>
              <button className="export-btn" onClick={exportToJSON} title="Export as JSON">
                Save as JSON
              </button>
            </div>
            <button className="post-btn" onClick={handlePost}>
              Post
            </button>
          </div>
        </div>

        <div className="comment-block">
          <h3 className="section-subtitle">Your comment</h3>
          <textarea
            className="comment-textarea"
            placeholder="Enter your comment here..."
            value={userComment}
            onChange={(e) => setUserComment(e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}

export default TierList

