import api from './api'

/**
 * Drive Service
 * 
 * Handles all file and folder operations with the API.
 */

const driveService = {
  /**
   * Get list of files and folders
   * @param {Object} params - Query parameters (parent_id, search, type, sort_by, sort_order)
   * @returns {Promise} List of drive items
   */
  getItems: async (params = {}) => {
    const response = await api.get('/drive/items', { params })
    return response.data
  },

  /**
   * Get single item by ID
   * @param {number} id - Drive item ID
   * @returns {Promise} Drive item data
   */
  getItem: async (id) => {
    const response = await api.get(`/drive/items/${id}`)
    return response.data
  },

  /**
   * Upload file
   * @param {File} file - File object
   * @param {number|null} parentId - Parent folder ID
   * @param {Function} onProgress - Progress callback
   * @returns {Promise} Uploaded file data
   */
  uploadFile: async (file, parentId = null, onProgress) => {
    const formData = new FormData()
    formData.append('file', file)
    if (parentId) {
      formData.append('parent_id', parentId)
    }

    const response = await api.post('/drive/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          onProgress(percentCompleted)
        }
      },
    })
    return response.data
  },

  /**
   * Create new folder
   * @param {Object} data - { name, parent_id? }
   * @returns {Promise} Created folder data
   */
  createFolder: async (data) => {
    const response = await api.post('/drive/folder', data)
    return response.data
  },

  /**
   * Rename file or folder
   * @param {number} id - Drive item ID
   * @param {string} newName - New name
   * @returns {Promise} Updated item data
   */
  rename: async (id, newName) => {
    const response = await api.put(`/drive/items/${id}/rename`, {
      name: newName,
    })
    return response.data
  },

  /**
   * Move file or folder
   * @param {number} id - Drive item ID
   * @param {number} newParentId - New parent folder ID
   * @returns {Promise} Updated item data
   */
  move: async (id, newParentId) => {
    const response = await api.put(`/drive/items/${id}/move`, {
      parent_id: newParentId,
    })
    return response.data
  },

  /**
   * Delete file or folder
   * @param {number} id - Drive item ID
   * @returns {Promise}
   */
  delete: async (id) => {
    const response = await api.delete(`/drive/items/${id}`)
    return response.data
  },

  /**
   * Download file
   * @param {number} id - Drive item ID
   * @returns {Promise} File blob
   */
  downloadFile: async (id) => {
    const response = await api.get(`/drive/download/${id}`, {
      responseType: 'blob',
    })
    return response.data
  },

  /**
   * Trigger manual sync (admin only)
   * @returns {Promise}
   */
  sync: async () => {
    const response = await api.post('/drive/sync')
    return response.data
  },

  /**
   * Get sync status
   * @returns {Promise} Sync status data
   */
  getSyncStatus: async () => {
    const response = await api.get('/drive/sync/status')
    return response.data
  },
}

export default driveService
