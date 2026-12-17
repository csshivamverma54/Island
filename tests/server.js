import { preview } from 'vite'
export default async function setup() {
  const server = await preview({
    preview: {
      host: '127.0.0.1',
      port: Number(process.env.ISLAND_PORT || 4291),
      strictPort: true,
    },
  })
  return async () => {
    server.httpServer.closeAllConnections()
    await server.close()
  }
}
