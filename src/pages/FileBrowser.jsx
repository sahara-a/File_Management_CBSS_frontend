import { useEffect, useMemo, useRef, useState } from 'react'
import { createFolder, listItems, uploadFile, getOpenFileUrl, downloadFile} from '../services/fileBrowser.service'
// ADD
import { useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext' // use your actual path (in App.jsx it's ./contexts/AuthContext)



const formatSize = (bytes) => {
  if (bytes === null || bytes === undefined) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

export default function FileBrowser() {
  const [currentFolder, setCurrentFolder] = useState(null) // null = root
  const [path, setPath] = useState([{ id: null, name: 'Root' }])
  const [search, setSearch] = useState('')
  const [view, setView] = useState('list') // list | grid
  const [isClientView, setIsClientView] = useState(false) // false = My Files, true = Client Files
  
  // ADD
  const location = useLocation()
  const { isAdmin } = useAuth()


  const [loading, setLoading] = useState(false)
  const [folders, setFolders] = useState([])
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  // ADD: track download progress per file id
  const [downloadingById, setDownloadingById] = useState({})

  const fileInputRef = useRef(null)

  // ADD
  // useEffect(() => {
  //   const params = new URLSearchParams(window.location.search)
  //   const mode = (params.get('mode') || '').toLowerCase()

  //   if (mode === 'client') {
  //     setIsClientView(true)
  //   } else if (mode === 'my') {
  //     setIsClientView(false)
  //   }
  // }, [])

  // ADD: keep view mode in sync with URL (?mode=client|my)
useEffect(() => {
  const params = new URLSearchParams(location.search)
  const mode = (params.get('mode') || '').toLowerCase()

  const nextIsClient = mode === 'client'

  // if non-admin, force client mode always
  if (!isAdmin()) {
    setIsClientView(true)
  } else {
    setIsClientView(nextIsClient)
  }
}, [location.search, isAdmin])



  const refresh = async (folderId = currentFolder) => {
    setLoading(true)
    setError('')
    try {
      const data = await listItems(folderId)
      if (!data?.success) {
        setError(data?.message || 'Failed to load items')
        setFolders([])
        setFiles([])
        return
      }

      const folderList = data.data?.folders || []
      const fileList = data.data?.files || []

      setFolders(folderList)
      setFiles(fileList)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load items')
      setFolders([])
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh(currentFolder)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFolder])

  const items = useMemo(() => {
    const merged = [
      ...(folders || []).map((f) => ({ ...f, type: 'folder' })),
      ...(files || []).map((fi) => ({ ...fi, type: 'file' })),
    ]

    return merged
      .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name)
        return a.type === 'folder' ? -1 : 1
      })
  }, [folders, files, search])

const handleOpen = async (item) => {
  if (item.type === 'folder') {
    setCurrentFolder(item.id)
    setPath((prev) => [...prev, { id: item.id, name: item.name }])
    return
  }

  // file
  try {
    setLoading(true)
    setError('')
    const data = await getOpenFileUrl(item.id)
    if (!data?.success || !data?.url) {
      setError(data?.message || 'Unable to open file')
      return
    }

    window.open(data.url, '_blank', 'noopener,noreferrer')
  } catch (e) {
    setError(e?.response?.data?.message || 'Unable to open file')
  } finally {
    setLoading(false)
  }
}

// REPLACE handleDownload with this
const handleDownload = async (e, item) => {
  e.stopPropagation()
  if (item.type !== 'file') return

  // prevent double-clicks
  if (downloadingById[item.id]) return

  setDownloadingById((prev) => ({ ...prev, [item.id]: true }))
  try {
    await downloadFile(item.id, item.name || 'download')
  } catch (err) {
    // optional: show error
    setError(err?.response?.data?.message || 'Download failed')
  } finally {
    setDownloadingById((prev) => {
      const next = { ...prev }
      delete next[item.id]
      return next
    })
  }
}




  const handleBreadcrumb = (id) => {
    setCurrentFolder(id)
    setPath((prev) => {
      const idx = prev.findIndex((p) => p.id === id)
      if (idx === -1) return [{ id: null, name: 'Root' }]
      return prev.slice(0, idx + 1)
    })
  }

  const handleNewFolder = async () => {
    const name = window.prompt('Folder name?')
    if (!name || !name.trim()) return

    setLoading(true)
    setError('')
    try {
      const data = await createFolder(name.trim(), currentFolder)
      if (!data?.success) {
        setError(data?.message || 'Failed to create folder')
        return
      }
      await refresh(currentFolder)
    } catch (e) {
      const msg =
        e?.response?.data?.errors?.name?.[0] ||
        e?.response?.data?.message ||
        'Failed to create folder'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
      fileInputRef.current.click()
    }
  }

// REPLACE handleFilePicked with this (max 10 files)
const handleFilePicked = async (e) => {
  const fileList = e.target.files
  if (!fileList || fileList.length === 0) return

  const filesToUpload = Array.from(fileList)

  // enforce max 10
  if (filesToUpload.length > 10) {
    setError('You can upload up to 10 files at once.')
    // clear input so user can re-select
    e.target.value = ''
    return
  }

  setLoading(true)
  setError('')
  try {
    // sequential upload (safe & simple)
    for (const file of filesToUpload) {
      const data = await uploadFile(file, currentFolder)
      if (!data?.success) {
        setError(data?.message || `Upload failed for ${file.name}`)
        break
      }
    }

    await refresh(currentFolder)
  } catch (err) {
    setError(err?.response?.data?.message || 'Upload failed')
  } finally {
    setLoading(false)
    // clear input so selecting same files again triggers onChange
    e.target.value = ''
  }
}


  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Files</h1>
            <div className="flex items-center gap-2">
              {/* ADD: My Files / Client Files toggle
              <div className="flex items-center gap-2 mr-3">
                <button
                  onClick={() => setIsClientView(false)}
                  className={`px-3 py-1 rounded border ${
                    !isClientView ? 'bg-gray-900 text-white' : 'bg-white text-gray-700'
                  }`}
                >
                  My Files
                </button>

                <button
                  onClick={() => setIsClientView(true)}
                  className={`px-3 py-1 rounded border ${
                    isClientView ? 'bg-gray-900 text-white' : 'bg-white text-gray-700'
                  }`}
                >
                  Client Files
                </button>
              </div> */}

              {/* Existing: List / Grid */}
              <button
                onClick={() => setView('list')}
                className={`px-3 py-1 rounded border ${
                  view === 'list' ? 'bg-gray-900 text-white' : 'bg-white text-gray-700'
                }`}
              >
                List
              </button>
              <button
                onClick={() => setView('grid')}
                className={`px-3 py-1 rounded border ${
                  view === 'grid' ? 'bg-gray-900 text-white' : 'bg-white text-gray-700'
                }`}
              >
                Grid
              </button>
            </div>

        </div>

        <div className="bg-white rounded-lg shadow p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center flex-wrap gap-2 text-sm text-gray-700">
            {path.map((crumb, idx) => (
              <div key={crumb.id ?? 'root'} className="flex items-center gap-2">
                <button className="text-primary-600 hover:underline" onClick={() => handleBreadcrumb(crumb.id)}>
                  {crumb.name}
                </button>
                {idx < path.length - 1 && <span className="text-gray-400">/</span>}
              </div>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files"
              className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />

            {/* ONLY show upload + new folder in My Files */}
            {!isClientView ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFilePicked}
                />

                <button
                  onClick={handleUploadClick}
                  disabled={loading}
                  className="px-3 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-60"
                >
                  Upload
                </button>

                <button
                  onClick={handleNewFolder}
                  disabled={loading}
                  className="px-3 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 disabled:opacity-60"
                >
                  New Folder
                </button>
              </>
            ) : null}

          </div>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded p-3 text-sm">
            {error}
          </div>
        ) : null}

        <div className="bg-white rounded-lg shadow p-4">
          {loading ? (
            <p className="text-gray-600">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-gray-600">No items found.</p>
          ) : view === 'list' ? (
            <div className="divide-y">
              {items.map((item) => {
                const isDownloading = !!downloadingById[item.id]

                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex items-center justify-between py-3 hover:bg-gray-50"
                  >
                    {/* Left side: clickable name/details */}
                    <div
                      className="flex items-center gap-3 cursor-pointer min-w-0"
                      onClick={() => handleOpen(item)}
                    >
                      <span className="text-gray-500">{item.type === 'folder' ? '📁' : '📄'}</span>

                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 truncate">{item.name}</div>
                        <div className="text-xs text-gray-500">
                          Updated {item.updated_at ? new Date(item.updated_at).toLocaleString() : '—'}
                        </div>
                      </div>
                    </div>

                    {/* Right side: size + download button at the corner */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm text-gray-600">
                        {item.type === 'file' ? formatSize(item.size) : '—'}
                      </span>

                      {item.type === 'file' ? (
                        <button
                          onClick={(e) => handleDownload(e, item)}
                          disabled={isDownloading}
                          className="px-2 py-1 text-xs border rounded hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
                          title="Download"
                        >
                          {isDownloading ? (
                            <>
                              <span className="inline-block animate-spin">⟳</span>
                              Downloading
                            </>
                          ) : (
                            <>
                              <span>⬇</span>
                              Download
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                )
              })}

            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {items.map((item) => {
                const isDownloading = !!downloadingById[item.id]

                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="relative p-4 border rounded-lg hover:border-primary-500 hover:shadow-sm text-left"
                  >
                    {/* Top-right download */}
                    {item.type === 'file' ? (
                      <button
                        onClick={(e) => handleDownload(e, item)}
                        disabled={isDownloading}
                        className="absolute top-2 right-2 px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100 disabled:opacity-60 inline-flex items-center gap-2"
                        title="Download"
                      >
                        {isDownloading ? <span className="inline-block animate-spin">⟳</span> : '⬇'}
                      </button>
                    ) : null}

                    {/* Card click area */}
                    <button
                      onClick={() => handleOpen(item)}
                      className="w-full text-left"
                    >
                      <div className="text-2xl mb-2">{item.type === 'folder' ? '📁' : '📄'}</div>
                      <div className="font-medium text-gray-900 truncate pr-10">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {item.type === 'file' ? formatSize(item.size) : 'Folder'}
                      </div>
                    </button>
                  </div>
                )
              })}

            </div>
          )}
        </div>
      </div>
    </div>
  )
}
