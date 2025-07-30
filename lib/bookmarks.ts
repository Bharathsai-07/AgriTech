import toast from 'react-hot-toast'

interface BookmarkData {
  itemType: 'article' | 'news' | 'scheme' | 'video'
  itemId: string
  title: string
  description?: string
  url?: string
  imageUrl?: string
  category?: string
  tags?: string[]
}

export async function toggleBookmark(data: BookmarkData): Promise<boolean> {
  try {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      toast.error('Please log in to bookmark items')
      return false
    }

    const response = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })

    if (response.ok) {
      const result = await response.json()
      toast.success(result.bookmarked ? 'Item bookmarked!' : 'Bookmark removed!')
      return result.bookmarked
    } else if (response.status === 401) {
      toast.error('Your session has expired. Please log in again.')
      // Clear invalid token
      localStorage.removeItem('auth_token')
      document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      return false
    } else {
      const errorData = await response.json()
      toast.error(errorData.error || 'Failed to update bookmark')
      return false
    }
  } catch (error) {
    console.error('Bookmark error:', error)
    toast.error('Network error. Please try again.')
    return false
  }
}

export async function getBookmarks(itemType?: string): Promise<any[]> {
  try {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      return []
    }

    const url = itemType 
      ? `/api/bookmarks?itemType=${itemType}` 
      : '/api/bookmarks'

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      const result = await response.json()
      return result.data || []
    } else if (response.status === 401) {
      // Clear invalid token silently
      localStorage.removeItem('auth_token')
      document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      return []
    } else {
      console.error('Failed to fetch bookmarks:', response.status)
      return []
    }
  } catch (error) {
    console.error('Bookmark fetch error:', error)
    return []
  }
}

export async function removeBookmark(itemType: string, itemId: string): Promise<boolean> {
  try {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      toast.error('Please log in to remove bookmarks')
      return false
    }

    const response = await fetch(`/api/bookmarks?itemType=${itemType}&itemId=${itemId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      toast.success('Bookmark removed!')
      return true
    } else if (response.status === 401) {
      toast.error('Your session has expired. Please log in again.')
      localStorage.removeItem('auth_token')
      document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      return false
    } else {
      const errorData = await response.json()
      toast.error(errorData.error || 'Failed to remove bookmark')
      return false
    }
  } catch (error) {
    console.error('Remove bookmark error:', error)
    toast.error('Network error. Please try again.')
    return false
  }
}