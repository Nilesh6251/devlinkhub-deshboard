import { createServer } from 'vite';

export default async function startTestServer() {
  process.env.DLH_DB = ':memory:';
  const server = await createServer({
    server: { port: 5186, strictPort: true, hmr: false, watch: null },
    logLevel: 'error',
  });
  await server.listen();
  return async () => {
    await server.close();
  };
}
