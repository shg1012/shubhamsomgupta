import { renderToReadableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { seoRoutes } from './seo/siteSeo';

export { seoRoutes };

export async function render(pathname: string): Promise<string> {
  const stream = await renderToReadableStream(
    <MemoryRouter initialEntries={[pathname]}>
      <App />
    </MemoryRouter>,
    {
      onError(error) {
        throw error;
      },
    },
  );

  await stream.allReady;
  return new Response(stream).text();
}
