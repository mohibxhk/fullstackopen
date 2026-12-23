import { Link } from '@mui/material'

const BlogUrl = ({ url }) => {
  // anyone can save any text as the url, so only web addresses become links
  if (!/^https?:\/\//i.test(url)) {
    return <span>{url}</span>
  }

  return (
    <Link href={url} target="_blank" rel="noopener noreferrer">
      {url}
    </Link>
  )
}

export default BlogUrl
