import { StartServer } from '@tanstack/react-start'
import { createRouter } from './router'

export default function Server() {
  const router = createRouter()
  return <StartServer router={router} />
}
