import api from './api'

export async function listItems(folderId) {
  const res = await api.get('/items', {
    params: { folder_id: folderId ?? null },
  })
  return res.data
}

export async function createFolder(name, parentId) {
  const res = await api.post('/folders', {
    name,
    parent_id: parentId ?? null,
  })
  return res.data
}

export async function uploadFile(file, folderId) {
  const form = new FormData()
  form.append('file', file)
  if (folderId !== null && folderId !== undefined) {
    form.append('folder_id', folderId)
  }

  const res = await api.post('/files/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return res.data
}

export async function getOpenFileUrl(fileId) {
  const res = await api.get(`/files/${fileId}/open`)
  return res.data
}

// REPLACE downloadFile with this
export async function downloadFile(id, fallbackName = 'download') {
  // must use axios instance so it attaches Authorization header
  const res = await api.get(`/files/${id}/download`, {
    responseType: 'blob',
  })

  // try to infer filename from Content-Disposition
  const cd = res.headers?.['content-disposition'] || ''
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd)
  const fileName = match ? decodeURIComponent(match[1]) : fallbackName

  const blobUrl = window.URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(blobUrl)
}




